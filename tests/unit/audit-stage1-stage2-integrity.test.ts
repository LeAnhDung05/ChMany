import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as getHealth } from "@/app/api/health/route";
import { POST as postRegister } from "@/app/api/auth/register/route";
import { POST as postCreateOrder } from "@/app/api/payment/create-order/route";
import { GET as getExportData } from "@/app/api/user/export-data/route";
import {
  GET as getRequestDeletion,
  POST as postRequestDeletion,
} from "@/app/api/user/request-deletion/route";
import {
  GET as getAdminDeletionRequests,
  POST as postAdminExecuteDeletion,
} from "@/app/api/admin/privacy/deletion-requests/route";
import { repository } from "@/lib/db/repository";
import { resetRateLimitBuckets } from "@/lib/security/rate-limit";
import {
  resetInMemoryPlatformSettings,
  savePaymentSettings,
} from "@/lib/settings/platform-settings";
import {
  calculateSyncRetryDelayMs,
  clearQueuedLessonProgress,
  getQueuedLessonProgress,
  mergePendingLessonProgress,
  saveQueuedLessonProgress,
} from "@/lib/lessons/lesson-progress-queue";
import { DATA_PROTECTION_LEGAL_BASIS } from "@/lib/legal/versions";
import * as serverAuth from "@/lib/auth/server-auth";
import type { Profile } from "@/types";

describe("Stage 1 & Stage 2 Audit Remediation Suite (PS-02, CQ-03, CQ-04, CR-02, CR-03, CR-04)", () => {
  const testStudent: Profile = {
    id: "user_privacy_acceptance_01",
    email: "learner.privacy@chmany.edu.vn",
    fullName: "Học Viên Kiểm Thử Quyền Riêng Tư",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["student"],
    isPremium: false,
    subscriptionTier: "free",
    createdAt: new Date().toISOString(),
  };

  const testAdmin: Profile = {
    id: "user_privacy_admin_01",
    email: "admin.privacy@chmany.edu.vn",
    fullName: "Quản Trị Viên",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["admin"],
    isPremium: true,
    subscriptionTier: "pro",
    createdAt: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    resetRateLimitBuckets();
    resetInMemoryPlatformSettings();
  });

  it("PS-02: /api/health separates fast liveness (?mode=live -> 200) from readiness diagnostics", async () => {
    const liveRes = await getHealth(new NextRequest("http://localhost:3000/api/health?mode=live"));
    expect(liveRes.status).toBe(200);
    const liveJson = await liveRes.json();
    expect(liveJson.status).toBe("ok");
    expect(liveJson.mode).toBe("liveness");
    expect(liveJson.checks.liveness).toBe(true);

    const readyRes = await getHealth(new NextRequest("http://localhost:3000/api/health"));
    const readyJson = await readyRes.json();
    expect(readyJson.mode).toBe("readiness");
    expect(typeof readyJson.checks.databaseReachable).toBe("boolean");
    expect(typeof readyJson.checks.schemaReady).toBe("boolean");
    expect(JSON.stringify(readyJson)).not.toContain("eyJ");
  });

  it("CQ-03: POST /api/payment/create-order rejects unimplemented payment methods (vnpay, momo) with HTTP 400", async () => {
    await savePaymentSettings({
      paymentsLocked: false,
      manualTransferEnabled: true,
      bankId: "970422",
      bankName: "MB Bank",
      accountNo: "0123456789",
      accountName: "CHMANY EDTECH",
    });

    const reqVnpay = new NextRequest("http://localhost:3000/api/payment/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tier: "pro",
        billingCycle: "lifetime",
        paymentMethod: "vnpay",
      }),
    });
    const resVnpay = await postCreateOrder(reqVnpay);
    expect(resVnpay.status).toBe(400);

    const reqMomo = new NextRequest("http://localhost:3000/api/payment/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tier: "pro",
        billingCycle: "lifetime",
        paymentMethod: "momo",
      }),
    });
    const resMomo = await postCreateOrder(reqMomo);
    expect(resMomo.status).toBe(400);
  });

  it("CR-02: POST /api/auth/register requires server-verified termsAccepted=true for student signup", async () => {
    const reqWithoutTerms = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nguyễn Minh Anh",
        email: "minhanh.terms@chmany.test",
        password: "StrongPassword123!",
        language: "de",
      }),
    });
    const resWithoutTerms = await postRegister(reqWithoutTerms);
    expect(resWithoutTerms.status).toBe(400);
    const jsonWithoutTerms = await resWithoutTerms.json();
    expect(jsonWithoutTerms.code).toBe("TERMS_NOT_ACCEPTED");

    const reqFalseTerms = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nguyễn Minh Anh",
        email: "minhanh.terms@chmany.test",
        password: "StrongPassword123!",
        language: "de",
        termsAccepted: false,
      }),
    });
    const resFalseTerms = await postRegister(reqFalseTerms);
    expect(resFalseTerms.status).toBe(400);
    expect((await resFalseTerms.json()).code).toBe("TERMS_NOT_ACCEPTED");
  });

  it("CQ-04: lesson progress offline queue preserves highest progress across network failures and computes exponential backoff", () => {
    const lessonId = "lesson_de_hello";
    clearQueuedLessonProgress(lessonId);

    const first = mergePendingLessonProgress(null, {
      lessonId,
      completionPercent: 40,
      lastBlockIndex: 2,
    });
    saveQueuedLessonProgress(first);

    // Lower stale snapshot must never regress stored progress
    const merged = mergePendingLessonProgress(getQueuedLessonProgress(lessonId), {
      lessonId,
      completionPercent: 25,
      lastBlockIndex: 1,
      attemptCount: 1,
    });
    expect(merged.completionPercent).toBe(40);
    expect(merged.lastBlockIndex).toBe(2);
    expect(merged.attemptCount).toBe(1);

    // Higher snapshot advances progress monotonically
    const advanced = mergePendingLessonProgress(merged, {
      lessonId,
      completionPercent: 75,
      lastBlockIndex: 5,
      attemptCount: 2,
    });
    saveQueuedLessonProgress(advanced);
    expect(getQueuedLessonProgress(lessonId)?.completionPercent).toBe(75);
    expect(getQueuedLessonProgress(lessonId)?.lastBlockIndex).toBe(5);

    // Exponential backoff increases and is capped
    expect(calculateSyncRetryDelayMs(1)).toBe(1_000);
    expect(calculateSyncRetryDelayMs(2)).toBe(2_000);
    expect(calculateSyncRetryDelayMs(3)).toBe(4_000);
    expect(calculateSyncRetryDelayMs(5)).toBe(16_000);
    expect(calculateSyncRetryDelayMs(99)).toBe(16_000);

    clearQueuedLessonProgress(lessonId);
    expect(getQueuedLessonProgress(lessonId)).toBeNull();
  });

  it("CR-04: /api/user/export-data exports >200 SRS reviews and >100 XP transactions without truncation and aligns legal standard", async () => {
    const heavyUser: Profile = {
      ...testStudent,
      id: "user_heavy_export_test",
      email: "heavy.export@chmany.edu.vn",
    };
    await repository.createProfile(heavyUser);

    // Seed 220 SRS review history entries across distinct cards and 120 XP transactions
    const vocabList = await repository.getVocabulary();
    expect(vocabList.length).toBeGreaterThanOrEqual(50);

    for (let i = 0; i < 220; i++) {
      const card = vocabList[i % vocabList.length];
      await repository.recordSrsReview(heavyUser.id, card.id, i % 2 === 0 ? "good" : "again", {
        idempotencyKey: `heavy_srs_${i}`,
      });
    }

    for (let i = 0; i < 120; i++) {
      await repository.awardXp(heavyUser.id, 5, `Ôn tập phiên #${i + 1}`, {
        source: "practice",
      });
    }

    vi.spyOn(serverAuth, "getAuthenticatedUser").mockResolvedValue(heavyUser);

    const res = await getExportData(new NextRequest("http://localhost:3000/api/user/export-data"));
    expect(res.status).toBe(200);
    const bundle = await res.json();

    expect(bundle.complianceStandard).toBe(DATA_PROTECTION_LEGAL_BASIS);
    expect(bundle.paginationGuarantee).toBe("complete_untruncated");
    expect(bundle.vocabularyReviewHistory.length).toBeGreaterThanOrEqual(220);
    expect(bundle.xpLedger.length).toBeGreaterThanOrEqual(120);
    expect(bundle.learningSummary.totalSrsReviewsLogged).toBe(bundle.vocabularyReviewHistory.length);
    expect(bundle.learningSummary.totalXpTransactionsLogged).toBe(bundle.xpLedger.length);
    expect(Array.isArray(bundle.retentionExclusionsVi)).toBe(true);
  });

  it("CR-03: end-to-end account deletion request, admin verification, full data erasure, and redacted compliance proof", async () => {
    await repository.createProfile(testStudent);
    await repository.createProfile(testAdmin);
    await repository.updateLessonProgress(testStudent.id, "lesson_de_hello", {
      isCompleted: true,
      completionPercent: 100,
    });
    await repository.awardXp(testStudent.id, 50, "Hoàn thành bài học kiểm thử", {
      source: "lesson",
    });

    // 1. Student submits deletion request
    vi.spyOn(serverAuth, "getAuthenticatedUser").mockResolvedValue(testStudent);
    const submitRes = await postRequestDeletion(
      new NextRequest("http://localhost:3000/api/user/request-deletion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmEmail: testStudent.email,
          reason: "Không còn nhu cầu sử dụng tài khoản.",
        }),
      })
    );
    expect(submitRes.status).toBe(201);
    const submitJson = await submitRes.json();
    expect(submitJson.status).toBe("pending");
    expect(submitJson.legalBasis).toBe(DATA_PROTECTION_LEGAL_BASIS);
    const requestId = submitJson.requestId as string;
    expect(requestId).toBeTruthy();

    // Student can inspect their own pending deletion status
    const statusRes = await getRequestDeletion(
      new NextRequest("http://localhost:3000/api/user/request-deletion")
    );
    expect(statusRes.status).toBe(200);
    const statusJson = await statusRes.json();
    expect(statusJson.requests.some((r: { id: string }) => r.id === requestId)).toBe(true);

    // 2. Admin inspects deletion queue
    vi.spyOn(serverAuth, "authorizeRoute").mockResolvedValue({
      user: testAdmin,
      response: null,
    });
    const listRes = await getAdminDeletionRequests(
      new NextRequest("http://localhost:3000/api/admin/privacy/deletion-requests?status=pending")
    );
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.requests.some((r: { id: string }) => r.id === requestId)).toBe(true);

    // 3. Wrong target email confirmation must be rejected
    const wrongEmailRes = await postAdminExecuteDeletion(
      new NextRequest("http://localhost:3000/api/admin/privacy/deletion-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          action: "execute",
          confirmTargetEmail: "wrong@chmany.edu.vn",
        }),
      })
    );
    expect(wrongEmailRes.status).toBe(400);

    // 4. Admin executes verified deletion -> wipes profile, lessons, XP and keeps redacted proof
    const execRes = await postAdminExecuteDeletion(
      new NextRequest("http://localhost:3000/api/admin/privacy/deletion-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          action: "execute",
          confirmTargetEmail: testStudent.email,
          adminNote: "Đã đối chiếu chủ tài khoản và xóa hoàn tất theo Luật 91/2025.",
        }),
      })
    );
    expect(execRes.status).toBe(200);
    const execJson = await execRes.json();
    expect(execJson.request.status).toBe("completed");
    expect(execJson.request.authUserDeleted).toBe(true);
    expect(execJson.request.userEmail).toBe("[deleted]");
    expect(execJson.request.userId).toBeNull();
    expect(execJson.request.targetUserIdHash).toMatch(/^[0-9a-f]{64}$/);
    expect(execJson.request.executionSummary.profileVerifiedDeleted).toBe(true);

    // Verify all user data is actually gone
    expect(await repository.getProfile(testStudent.id)).toBeNull();
    expect(await repository.getUserLessonProgressDetails(testStudent.id)).toHaveLength(0);
    expect(await repository.getAllXpTransactions(testStudent.id)).toHaveLength(0);
  });
});
