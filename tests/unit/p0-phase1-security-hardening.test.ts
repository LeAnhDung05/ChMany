import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";
import { CommercialPaymentService } from "@/services/payment/payment-service";
import { repository } from "@/lib/db/repository";
import { getProfileForAuthUser } from "@/lib/auth/server-auth";
import type { Profile } from "@/types";

function signPayOsData(data: Record<string, unknown>, secret: string): string {
  const sortedKeys = Object.keys(data).sort();
  const dataString = sortedKeys.map((k) => `${k}=${String(data[k] ?? "")}`).join("&");
  return crypto.createHmac("sha256", secret).update(dataString).digest("hex");
}

describe("Phase 1 P0 Security, Monetization & Bundle Hardening Regressions", () => {
  const previousChecksum = process.env.PAYOS_CHECKSUM_KEY;

  afterEach(() => {
    vi.restoreAllMocks();
    if (previousChecksum === undefined) {
      delete process.env.PAYOS_CHECKSUM_KEY;
    } else {
      process.env.PAYOS_CHECKSUM_KEY = previousChecksum;
    }
  });

  it("P0.1: getProfileForAuthUser selects and returns subscription fields (is_premium, subscription_tier, billing_cycle)", async () => {
    const fullDbRow: Record<string, unknown> = {
      full_name: "Pro Learner",
      avatar_url: null,
      preferred_locale: "vi-VN",
      preferred_chinese_script: "simplified",
      timezone: "Asia/Ho_Chi_Minh",
      is_premium: true,
      subscription_tier: "pro",
      subscription_expires_at: null,
      billing_cycle: "lifetime",
      created_at: "2026-12-01T00:00:00.000Z",
    };

    let capturedSelect = "";
    const fakeSupabase = {
      from: (table: string) => ({
        select: (cols: string) => {
          if (table === "profiles") capturedSelect = cols;
          return {
            eq: () => ({
              maybeSingle: async () => {
                if (table !== "profiles") return { data: null, error: null };
                // Strictly return ONLY columns requested in .select(...)
                const requested = cols.split(",").map((c) => c.trim());
                const projected: Record<string, unknown> = {};
                for (const col of requested) {
                  if (col in fullDbRow) projected[col] = fullDbRow[col];
                }
                return { data: projected, error: null };
              },
              then: (resolve: (val: unknown) => void) =>
                resolve({ data: [{ role: "student" }], error: null }),
            }),
          };
        },
      }),
    };

    const profile = await getProfileForAuthUser(
      fakeSupabase as unknown as Parameters<typeof getProfileForAuthUser>[0],
      {
        id: "user_pro_001",
        email: "pro@example.com",
        email_confirmed_at: "2026-12-01T00:00:00.000Z",
      }
    );

    expect(capturedSelect).toContain("is_premium");
    expect(capturedSelect).toContain("subscription_tier");
    expect(capturedSelect).toContain("subscription_expires_at");
    expect(capturedSelect).toContain("billing_cycle");
    expect(profile).not.toBeNull();
    expect(profile?.isPremium).toBe(true);
    expect(profile?.subscriptionTier).toBe("pro");
    expect(profile?.billingCycle).toBe("lifetime");
  });

  describe("P0.3: Payment Webhook pre-HMAC verification & PII protection", () => {
    const secret = "p0_test_webhook_secret_key_987654";
    let service: CommercialPaymentService;

    beforeEach(() => {
      process.env.PAYOS_CHECKSUM_KEY = secret;
      service = new CommercialPaymentService(secret);
    });

    it("rejects invalid HMAC BEFORE looking up order, mutating expired state, or leaking completed order", async () => {
      const created = await service.createSubscriptionOrder("user_webhook_sec_1", {
        tier: "pro",
        billingCycle: "lifetime",
      });

      const validData = {
        orderCode: created.order.orderCode,
        amount: created.order.amountVnd,
        description: created.order.paymentMemo,
        reference: "TX_SEC_VALID_1",
      };
      const validSig = signPayOsData(validData, secret);

      // 1. Complete the order legitimately
      const ok = await service.processPaymentWebhook(
        { code: "00", data: validData, signature: validSig },
        validSig
      );
      expect(ok.success).toBe(true);
      expect(ok.order?.status).toBe("completed");

      // 2. Unauthenticated attacker tries to enumerate completed order with bad signature
      const badCompleted = await service.processPaymentWebhook(
        { code: "00", data: validData },
        "0".repeat(64)
      );
      expect(badCompleted.success).toBe(false);
      expect(badCompleted.error).toBe("INVALID_SIGNATURE");
      expect(badCompleted.order).toBeUndefined();

      // 3. Unauthenticated attacker tries non-existent 6-digit code -> same INVALID_SIGNATURE (no enumeration)
      const badMissing = await service.processPaymentWebhook(
        { code: "00", data: { orderCode: 999991, amount: 259000, description: "probe" } },
        "f".repeat(64)
      );
      expect(badMissing.success).toBe(false);
      expect(badMissing.error).toBe("INVALID_SIGNATURE");
    });

    it("does not mutate an expired pending order when webhook signature is invalid", async () => {
      const created = await service.createSubscriptionOrder("user_webhook_sec_2", {
        tier: "pro",
        billingCycle: "lifetime",
      });
      // Force expiration in repository
      const stored = await repository.getSubscriptionOrderByCode(created.order.orderCode);
      expect(stored).not.toBeNull();
      stored!.expiresAt = new Date(Date.now() - 60_000).toISOString();

      const forgedRes = await service.processPaymentWebhook(
        {
          code: "00",
          data: {
            orderCode: created.order.orderCode,
            amount: created.order.amountVnd,
            description: created.order.paymentMemo,
          },
        },
        "a".repeat(64)
      );
      expect(forgedRes.success).toBe(false);
      expect(forgedRes.error).toBe("INVALID_SIGNATURE");

      // Must still be pending (NOT mutated to cancelled before signature verification)
      const after = await repository.getSubscriptionOrderByCode(created.order.orderCode);
      expect(after?.status).toBe("pending");
    });

    it("HTTP POST /api/payment/webhook returns 401 on invalid HMAC and never leaks userId/ipAddress on success", async () => {
      const settingsMod = await import("@/lib/settings/platform-settings");
      vi.spyOn(settingsMod, "getEffectivePaymentConfig").mockResolvedValue({
        bankId: "MB",
        bankName: "MB Bank",
        accountNo: "0123456789",
        accountName: "CHMANY TEST",
        manualTransferEnabled: true,
        paymentsLocked: false,
        paymentLockReason: "",
        payosChecksumKey: secret,
        lifetimePriceVnd: 259000,
        activationMode: "payos_webhook",
        status: "available",
        message: "OK",
        source: "env",
      });

      const { POST } = await import("@/app/api/payment/webhook/route");
      const created = await service.createSubscriptionOrder(
        "user_webhook_http_pii_check",
        { tier: "pro", billingCycle: "lifetime" },
        "203.0.113.55"
      );

      // Invalid signature -> 401
      const badReq = new NextRequest("http://localhost:3000/api/payment/webhook", {
        method: "POST",
        headers: { "content-type": "application/json", "x-signature": "b".repeat(64) },
        body: JSON.stringify({
          code: "00",
          data: {
            orderCode: created.order.orderCode,
            amount: created.order.amountVnd,
            description: created.order.paymentMemo,
          },
        }),
      });
      const badRes = await POST(badReq);
      expect(badRes.status).toBe(401);

      // Valid signature -> 200 with minimal non-PII ACK
      const dataPayload = {
        orderCode: created.order.orderCode,
        amount: created.order.amountVnd,
        description: created.order.paymentMemo,
        reference: "TX_HTTP_ACK_OK",
      };
      const goodSig = signPayOsData(dataPayload, secret);
      const goodReq = new NextRequest("http://localhost:3000/api/payment/webhook", {
        method: "POST",
        headers: { "content-type": "application/json", "x-signature": goodSig },
        body: JSON.stringify({ code: "00", data: dataPayload, signature: goodSig }),
      });
      const goodRes = await POST(goodReq);
      expect(goodRes.status).toBe(200);
      const body = (await goodRes.json()) as {
        code: string;
        data: Record<string, unknown>;
      };
      expect(body.code).toBe("00");
      expect(body.data.orderCode).toBe(created.order.orderCode);
      expect(body.data.status).toBe("completed");
      expect(body.data).not.toHaveProperty("userId");
      expect(body.data).not.toHaveProperty("ipAddress");
      expect(body.data).not.toHaveProperty("bankAccount");
      expect(body.data).not.toHaveProperty("metadata");
    });
  });

  it("P0.5: POST /api/tts requires authentication (401 for anonymous callers)", async () => {
    const authMod = await import("@/lib/auth/server-auth");
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValue(null);

    const { POST } = await import("@/app/api/tts/route");
    const req = new NextRequest("http://localhost:3000/api/tts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "Guten Tag", language: "de" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("P0.6: PATCH /api/admin/users blocks regular admin from demoting an existing super_admin", async () => {
    const authMod = await import("@/lib/auth/server-auth");
    const regularAdmin: Profile = {
      id: "user_regular_admin_test",
      email: "admin@example.com",
      fullName: "Regular Admin",
      preferredLocale: "vi-VN",
      preferredChineseScript: "simplified",
      timezone: "Asia/Ho_Chi_Minh",
      roles: ["admin"],
      createdAt: new Date().toISOString(),
    };
    vi.spyOn(authMod, "authorizeRoute").mockResolvedValue({
      user: regularAdmin,
      response: null,
    });

    const superTarget: Profile = {
      id: `super_target_${Date.now()}`,
      fullName: "Super Target",
      email: `super_target_${Date.now()}@example.com`,
      preferredLocale: "vi-VN",
      preferredChineseScript: "simplified",
      timezone: "Asia/Ho_Chi_Minh",
      roles: ["super_admin"],
      createdAt: new Date().toISOString(),
    };
    await repository.createUser(superTarget);

    const { PATCH } = await import("@/app/api/admin/users/route");
    const req = new NextRequest("http://localhost:3000/api/admin/users", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId: superTarget.id, roles: ["student"] }),
    });
    const res = await PATCH(req);
    expect(res.status).toBe(403);

    const unchanged = await repository.getProfile(superTarget.id);
    expect(unchanged?.roles).toContain("super_admin");
  });

  it("P0.2: /api/skills/bank requires auth, strips solutions on GET, and checks answers server-side on POST", async () => {
    const authMod = await import("@/lib/auth/server-auth");
    const { GET, POST } = await import("@/app/api/skills/bank/route");

    // Unauthenticated -> 401
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValueOnce(null);
    const unauthRes = await GET(new NextRequest("http://localhost:3000/api/skills/bank?lang=de&skill=reading"));
    expect(unauthRes.status).toBe(401);

    // Authenticated GET -> returns tasks WITHOUT correctAnswer or explanationVi
    const student: Profile = {
      id: "user_student_skill_bank",
      email: "student@example.com",
      fullName: "Student",
      preferredLocale: "vi-VN",
      preferredChineseScript: "simplified",
      timezone: "Asia/Ho_Chi_Minh",
      roles: ["student"],
      createdAt: new Date().toISOString(),
    };
    vi.spyOn(authMod, "getAuthenticatedUser").mockResolvedValue(student);

    const getRes = await GET(
      new NextRequest("http://localhost:3000/api/skills/bank?lang=de&skill=reading&limit=5")
    );
    expect(getRes.status).toBe(200);
    const getBody = (await getRes.json()) as { tasks: Array<Record<string, unknown>>; total: number };
    expect(getBody.tasks.length).toBeGreaterThan(0);
    for (const task of getBody.tasks) {
      expect(task).not.toHaveProperty("correctAnswer");
      expect(task).not.toHaveProperty("explanationVi");
    }

    // Authenticated POST -> checks answer and reveals solution for that taskId
    const firstTaskId = String(getBody.tasks[0].id);
    const checkRes = await POST(
      new NextRequest("http://localhost:3000/api/skills/bank", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          language: "de",
          skill: "reading",
          taskId: firstTaskId,
          answer: "dummy_submission_answer",
        }),
      })
    );
    expect(checkRes.status).toBe(200);
    const checkBody = (await checkRes.json()) as {
      taskId: string;
      isCorrect: boolean;
      correctAnswer: string;
      explanationVi: string;
    };
    expect(checkBody.taskId).toBe(firstTaskId);
    expect(typeof checkBody.isCorrect).toBe("boolean");
    expect(checkBody.correctAnswer.length).toBeGreaterThan(0);
    expect(checkBody.explanationVi.length).toBeGreaterThan(0);
  });

  it("P0.2 & P0.7: Client pages/hooks/widgets must never import heavy server seed/repository modules", () => {
    const clientFiles = [
      "src/app/(student)/dashboard/page.tsx",
      "src/hooks/use-guided-learning-session.ts",
      "src/components/tools/SemanticDictionaryPanel.tsx",
      "src/components/skills/SkillBankPracticeWidget.tsx",
      "src/app/(student)/practice/page.tsx",
    ];
    const forbiddenImports = [
      "@/lib/db/repository",
      "@/lib/db/seed-data",
      "@/lib/db/phase2-curriculum-data",
      "@/lib/db/phase3-exams-data",
      "@/lib/db/central-vocabulary-data",
      "@/lib/skills/four-skills-bank",
      "@/services/practice/practice-generator",
    ];

    for (const relPath of clientFiles) {
      const content = fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8");
      for (const forbidden of forbiddenImports) {
        expect(content, `${relPath} must not import ${forbidden}`).not.toContain(forbidden);
      }
    }
  });
});
