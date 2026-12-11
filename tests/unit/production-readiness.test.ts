import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as getHealth } from "@/app/api/health/route";
import { GET as getLearningResources } from "@/app/api/learning-resources/route";
import { POST as postResourceBookmark } from "@/app/api/learning-resources/bookmarks/route";
import { POST as postSupportReport } from "@/app/api/support/report-error/route";
import { POST as postRequestDeletion } from "@/app/api/user/request-deletion/route";
import { POST as postDeleteVoice } from "@/app/api/user/delete-voice-recordings/route";
import { POST as postUpload } from "@/app/api/upload/route";
import { CURATED_LEARNING_RESOURCES } from "@/lib/content/curated-resources";
import { gameZoneReadiness } from "@/config/gamezone-readiness";
import {
  checkRateLimitAsync,
  isDistributedRateLimitConfigured,
  resetRateLimitBuckets,
} from "@/lib/security/rate-limit";
import { logger } from "@/lib/observability/logger";
import {
  getEffectiveAIConfig,
  getEffectivePaymentConfig,
  maskSecret,
  resetInMemoryPlatformSettings,
  saveAISettings,
  savePaymentSettings,
} from "@/lib/settings/platform-settings";
import { GET as getAdminSettings } from "@/app/api/admin/settings/route";

describe("Production Readiness Suite (Groups A, C, D)", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
    resetInMemoryPlatformSettings();
  });

  it("exposes /api/health with subsystem status and 259k lifetime price without secrets", async () => {
    const res = await getHealth(new NextRequest("http://localhost:3000/api/health"));
    const json = await res.json();
    expect(json.timestamp).toBeDefined();
    expect(json.subsystems.payment.lifetimePriceVnd).toBe(259000);
    expect(["memory", "supabase_postgres", "upstash_redis"]).toContain(
      json.subsystems.rateLimitBackend
    );
    expect(JSON.stringify(json)).not.toContain("eyJ");
  });

  it("unlocks GameZone readiness in test/configured mode", () => {
    expect(gameZoneReadiness.status).toBe("available");
  });

  it("maintains strict German/Chinese separation in curated learning resources", async () => {
    const deRes = await getLearningResources(
      new NextRequest("http://localhost:3000/api/learning-resources?language=de")
    );
    expect(deRes.status).toBe(200);
    const deJson = await deRes.json();
    expect(deJson.success).toBe(true);
    expect(deJson.resources.length).toBeGreaterThanOrEqual(3);
    deJson.resources.forEach((r: { resourceLanguage: string; contentLicense: string }) => {
      expect(r.resourceLanguage).toBe("de");
      expect(r.contentLicense).toBe("link_only");
    });

    const zhRes = await getLearningResources(
      new NextRequest("http://localhost:3000/api/learning-resources?language=zh")
    );
    const zhJson = await zhRes.json();
    expect(zhJson.resources.length).toBeGreaterThanOrEqual(3);
    zhJson.resources.forEach((r: { resourceLanguage: string }) => {
      expect(r.resourceLanguage).toBe("zh");
    });
    expect(CURATED_LEARNING_RESOURCES.length).toBe(
      deJson.resources.length + zhJson.resources.length
    );
  });

  it("enforces HTTP 401 on newly unlocked authenticated endpoints when unauthenticated", async () => {
    const mkPost = (url: string, body: unknown = {}) =>
      new NextRequest(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

    expect((await postSupportReport(mkPost("http://localhost/api/support/report-error"))).status).toBe(401);
    expect((await postRequestDeletion(mkPost("http://localhost/api/user/request-deletion"))).status).toBe(401);
    expect((await postDeleteVoice(mkPost("http://localhost/api/user/delete-voice-recordings"))).status).toBe(401);
    expect((await postResourceBookmark(mkPost("http://localhost/api/learning-resources/bookmarks"))).status).toBe(401);
    expect((await postUpload(mkPost("http://localhost/api/upload"))).status).toBe(401);
  });

  it("supports async rate limiting with clean memory fallback when distributed backends are not configured", async () => {
    const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
    const prevTok = process.env.UPSTASH_REDIS_REST_TOKEN;
    const prevKvUrl = process.env.KV_REST_API_URL;
    const prevKvTok = process.env.KV_REST_API_TOKEN;
    const prevSupaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevSupaKey = process.env.SUPABASE_SECRET_KEY;
    const prevSupaRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    try {
      expect(isDistributedRateLimitConfigured()).toBe(false);
      const first = await checkRateLimitAsync("127.0.0.1", {
        namespace: "test:async",
        limit: 2,
        windowMs: 60_000,
      });
      const second = await checkRateLimitAsync("127.0.0.1", {
        namespace: "test:async",
        limit: 2,
        windowMs: 60_000,
      });
      const third = await checkRateLimitAsync("127.0.0.1", {
        namespace: "test:async",
        limit: 2,
        windowMs: 60_000,
      });

      expect(first.allowed).toBe(true);
      expect(first.backend).toBe("memory");
      expect(second.allowed).toBe(true);
      expect(third.allowed).toBe(false);
    } finally {
      if (prevUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
      if (prevTok !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = prevTok;
      if (prevKvUrl !== undefined) process.env.KV_REST_API_URL = prevKvUrl;
      if (prevKvTok !== undefined) process.env.KV_REST_API_TOKEN = prevKvTok;
      if (prevSupaUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevSupaUrl;
      if (prevSupaKey !== undefined) process.env.SUPABASE_SECRET_KEY = prevSupaKey;
      if (prevSupaRole !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevSupaRole;
    }
  });

  it("redacts emails and sensitive keys in structured production logs", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    try {
      logger.info("test.audit", {
        email: "learner@chmany.vn",
        apiKey: "super-secret-value",
        note: "Contact user@example.com for help",
      });
      expect(spy).toHaveBeenCalledTimes(1);
      const logged = String(spy.mock.calls[0]?.[0] ?? "");
      expect(logged).not.toContain("learner@chmany.vn");
      expect(logged).not.toContain("user@example.com");
      expect(logged).not.toContain("super-secret-value");
      expect(logged).toContain("[redacted]");
      expect(logged).toContain("[redacted-email]");
    } finally {
      spy.mockRestore();
    }
  });

  it("saves and resolves Admin Payment (VietQR 259k) & AI (Gemini) runtime settings with secret masking", async () => {
    const unauthRes = await getAdminSettings(new NextRequest("http://localhost/api/admin/settings"));
    expect(unauthRes.status).toBe(401);

    const savedPayment = await savePaymentSettings({
      bankId: "mb",
      bankName: "MB Bank",
      accountNo: "0987 654 321",
      accountName: "le anh dung",
      manualTransferEnabled: true,
      lifetimePriceVnd: 259000,
    });

    expect(savedPayment.bankId).toBe("MB");
    expect(savedPayment.accountNo).toBe("0987654321");
    expect(savedPayment.accountName).toBe("LE ANH DUNG");
    expect(savedPayment.activationMode).toBe("manual_vietqr");
    expect(savedPayment.status).toBe("available");
    expect(savedPayment.source).toBe("database");

    const reloadedPayment = await getEffectivePaymentConfig();
    expect(reloadedPayment.accountNo).toBe("0987654321");
    expect(reloadedPayment.lifetimePriceVnd).toBe(259000);

    const savedAi = await saveAISettings({
      provider: "gemini",
      geminiApiKey: "AIzaSyTestExampleKey9988",
      geminiModel: "gemini-4-hydrogen",
    });

    expect(savedAi.writingAvailable).toBe(true);
    expect(savedAi.speakingAvailable).toBe(true);
    expect(savedAi.tutorAiAvailable).toBe(true);
    expect(savedAi.source).toBe("database");
    expect(maskSecret(savedAi.geminiApiKey)).toBe("AIza••••9988");

    const reloadedAi = await getEffectiveAIConfig();
    expect(reloadedAi.geminiModel).toBe("gemini-4-hydrogen");
  });
});
