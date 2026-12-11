import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  checkRateLimitAsync,
  enforceRateLimitAsync,
  resetRateLimitBuckets,
} from "@/lib/security/rate-limit";
import {
  AI_DAILY_QUOTA_LIMITS,
  enforceAiDailyQuota,
  getInMemoryAiUsageLogs,
  getUserAiQuotaSummary,
  recordAiUsageEvent,
  resetInMemoryAiQuota,
  resolveAiQuotaTier,
} from "@/lib/ai/ai-quota";
import {
  aiPersonalTutorService,
  clearPublishedTutorCorpusCache,
  setPublishedCorpusLoaderForTesting,
} from "@/services/ai/ai-personal-tutor";
import {
  buildQuickStartOnboardingSubmission,
  ZERO_BEGINNER_LEVEL_LABEL,
} from "@/lib/onboarding/quick-start";
import type { Profile } from "@/types";

function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: "user-test-1",
    email: "learner@example.com",
    fullName: "Học viên Kiểm thử",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["student"],
    subscriptionTier: "free",
    isPremium: false,
    createdAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("11/12 Audit Hardening — CM-03 Rate-Limit Fail-Closed", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    resetRateLimitBuckets();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    resetRateLimitBuckets();
  });

  it("fails closed with HTTP 503 RATE_LIMIT_UNAVAILABLE in production when distributed backend fails on failClosed route", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CHMANY_TEST_RATE_LIMIT", "true");
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test_key_for_unit_test_only");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "upstream unavailable" }), { status: 503 })
    );

    const req = new NextRequest("https://chmany.vercel.app/api/auth/login", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.10" },
    });

    const response = await enforceRateLimitAsync(req, {
      namespace: "auth:login:ip",
      limit: 20,
      windowMs: 60_000,
      failClosed: true,
    });

    expect(response).not.toBeNull();
    expect(response?.status).toBe(503);
    const body = await response!.json();
    expect(body.code).toBe("RATE_LIMIT_UNAVAILABLE");
    expect(errorSpy).toHaveBeenCalled();
  });

  it("fails closed on Vercel Production when distributed backend env vars are missing on failClosed route", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("CHMANY_TEST_RATE_LIMIT", "true");
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");

    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await checkRateLimitAsync("203.0.113.11", {
      namespace: "payment:create-order",
      limit: 10,
      windowMs: 60_000,
      failClosed: true,
    });

    expect(result.allowed).toBe(false);
    expect(result.backend).toBe("unavailable");
    expect(result.degraded).toBe(true);
  });

  it("logs warning and falls back to memory for non-failClosed routes when distributed backend fails", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test_key_for_unit_test_only");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    global.fetch = vi.fn().mockRejectedValue(new Error("network timeout"));

    const result = await checkRateLimitAsync("203.0.113.12", {
      namespace: "ai:tutor",
      limit: 30,
      windowMs: 60_000,
      failClosed: false,
    });

    expect(result.allowed).toBe(true);
    expect(result.backend).toBe("memory");
    expect(result.degraded).toBe(true);
    expect(warnSpy).toHaveBeenCalled();
  });

  it("allows isolated local/CI production build server without Vercel/distributed keys to use memory fallback", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("CHMANY_RATE_LIMIT_STRICT", "");
    vi.stubEnv("SUPABASE_URL", "http://127.0.0.1:3999");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");

    const result = await checkRateLimitAsync("127.0.0.1", {
      namespace: "auth:login:ip",
      limit: 5,
      windowMs: 60_000,
      failClosed: true,
    });

    expect(result.allowed).toBe(true);
    expect(result.backend).toBe("memory");
  });
});

describe("11/12 Audit Hardening — AI Daily Quota & Usage Observability", () => {
  beforeEach(() => {
    resetInMemoryAiQuota();
  });

  afterEach(() => {
    resetInMemoryAiQuota();
  });

  it("resolves AI quota tiers consistently with subscription expiration and staff roles", () => {
    const freeStudent = makeProfile({ id: "u-free", subscriptionTier: "free", isPremium: false });
    const lifetimePro = makeProfile({
      id: "u-pro",
      subscriptionTier: "pro",
      billingCycle: "lifetime",
      isPremium: true,
    });
    const expiredMonthlyPro = makeProfile({
      id: "u-expired",
      subscriptionTier: "pro",
      billingCycle: "monthly",
      isPremium: true,
      subscriptionExpiresAt: new Date(Date.now() - 3600_000).toISOString(),
    });
    const teacher = makeProfile({
      id: "u-teacher",
      roles: ["teacher"],
      subscriptionTier: "free",
    });

    expect(resolveAiQuotaTier(freeStudent)).toBe("free");
    expect(resolveAiQuotaTier(lifetimePro)).toBe("pro");
    expect(resolveAiQuotaTier(expiredMonthlyPro)).toBe("free");
    expect(resolveAiQuotaTier(teacher)).toBe("staff");
  });

  it("enforces per-account daily limits (429 AI_DAILY_QUOTA_EXCEEDED) and records quota_blocked telemetry", async () => {
    const freeStudent = makeProfile({ id: "u-quota-free" });
    const proStudent = makeProfile({
      id: "u-quota-pro",
      subscriptionTier: "pro",
      billingCycle: "lifetime",
      isPremium: true,
    });

    const freeWritingLimit = AI_DAILY_QUOTA_LIMITS.writing_eval.free;
    expect(AI_DAILY_QUOTA_LIMITS.writing_eval.pro).toBeGreaterThan(freeWritingLimit);

    for (let i = 0; i < freeWritingLimit; i++) {
      const check = await enforceAiDailyQuota(freeStudent, "writing_eval", {
        languageCode: "de",
      });
      expect(check.allowed).toBe(true);
      expect(check.response).toBeNull();
      expect(check.headers["X-AI-Quota-Limit"]).toBe(String(freeWritingLimit));
      expect(check.headers["X-AI-Quota-Tier"]).toBe("free");
    }

    // Next request exceeds Free daily quota
    const blocked = await enforceAiDailyQuota(freeStudent, "writing_eval", {
      languageCode: "de",
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.response?.status).toBe(429);
    const body = await blocked.response!.json();
    expect(body.code).toBe("AI_DAILY_QUOTA_EXCEEDED");
    expect(body.upgradeRecommended).toBe(true);
    expect(body.remaining).toBe(0);

    // Pro account still has plenty of quota remaining
    const proCheck = await enforceAiDailyQuota(proStudent, "writing_eval", {
      languageCode: "zh",
    });
    expect(proCheck.allowed).toBe(true);
    expect(proCheck.quota.tier).toBe("pro");
    expect(proCheck.quota.remaining).toBe(AI_DAILY_QUOTA_LIMITS.writing_eval.pro - 1);

    // Verify usage log recorded quota_blocked event
    const logs = getInMemoryAiUsageLogs();
    expect(
      logs.some(
        (l) =>
          l.userId === freeStudent.id &&
          l.feature === "writing_eval" &&
          l.status === "quota_blocked"
      )
    ).toBe(true);

    // Verify summary endpoint helper reflects usage accurately
    const summary = await getUserAiQuotaSummary(freeStudent);
    expect(summary.tier).toBe("free");
    expect(summary.features.writing_eval.used).toBe(freeWritingLimit);
    expect(summary.features.writing_eval.remaining).toBe(0);
    expect(summary.features.tutor.used).toBe(0);
  });

  it("records successful and provider_error AI usage events without throwing", async () => {
    await recordAiUsageEvent({
      userId: "u-obs-1",
      feature: "tutor",
      languageCode: "de",
      tier: "free",
      provider: "gemini",
      status: "success",
      estimatedInputChars: 120,
      estimatedOutputChars: 420,
      latencyMs: 650,
    });
    await recordAiUsageEvent({
      userId: "u-obs-1",
      feature: "speaking_eval",
      languageCode: "zh",
      tier: "pro",
      provider: "gemini",
      status: "provider_error",
      estimatedInputChars: 80,
      latencyMs: 1200,
    });

    const logs = getInMemoryAiUsageLogs();
    expect(logs).toHaveLength(2);
    expect(logs[0]?.status).toBe("success");
    expect(logs[1]?.status).toBe("provider_error");
  });
});

describe("11/12 Audit Hardening — AI Tutor Live Published Supabase RAG", () => {
  afterEach(() => {
    setPublishedCorpusLoaderForTesting(null);
    clearPublishedTutorCorpusCache();
  });

  it("retrieves live published CMS vocabulary with precedence and enforces strict DE/ZH separation", async () => {
    setPublishedCorpusLoaderForTesting(async (language) => {
      if (language !== "de") return null;
      return {
        grammar: [],
        vocabulary: [
          {
            id: "live-de-pflegedienst",
            languageCode: "de",
            levelCode: "B1",
            word: "Pflegedienst",
            translationVi: "dịch vụ điều dưỡng (bản cập nhật CMS mới nhất)",
            deArticle: "der",
            dePlural: "die Pflegedienste",
            exampleSentence: "Sie arbeitet beim Pflegedienst in Berlin.",
            exampleTranslationVi: "Cô ấy làm việc tại dịch vụ điều dưỡng ở Berlin.",
            topic: "Ausbildung",
            isPublished: true,
          },
          // Deliberately inject wrong-language row to verify isolation guard filters it out
          {
            id: "leaked-zh-item",
            languageCode: "zh",
            levelCode: "HSK 1",
            word: "Pflegedienst_ZH_LEAK",
            translationVi: "không được phép lọt sang tiếng Đức",
            isPublished: true,
          },
        ],
        lessons: [],
      };
    });

    const res = await aiPersonalTutorService.chatWithTutor({
      language: "de",
      currentLevel: "B1",
      userQuery: "Từ Pflegedienst có nghĩa là gì và thuộc giống nào?",
    });

    expect(res.ragSource).toBe("supabase_published");
    expect(res.reply).toContain("Pflegedienst");
    expect(res.reply).toContain("bản cập nhật CMS mới nhất");
    expect(res.reply).toContain("der");
    expect(res.citations.some((c) => c.id === "live-de-pflegedienst")).toBe(true);
    expect(res.citations.some((c) => c.id === "leaked-zh-item")).toBe(false);
  });

  it("falls back cleanly to static published baseline when live corpus loader throws", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    setPublishedCorpusLoaderForTesting(async () => {
      throw new Error("Simulated Supabase timeout");
    });

    const res = await aiPersonalTutorService.chatWithTutor({
      language: "de",
      currentLevel: "A1",
      userQuery: "Từ Tisch nghĩa là gì?",
    });

    expect(res.ragSource).toBe("static_fallback");
    expect(res.reply).toMatch(/Tisch|cái bàn/i);
    expect(res.citations.length).toBeGreaterThan(0);
  });
});

describe("11/12 Audit Hardening — Onboarding 1-Click Quick-Start", () => {
  it("builds independent starter enrollments for DE, ZH (HSK & TOCFL), and bilingual scopes", () => {
    const deQuick = buildQuickStartOnboardingSubmission({
      userId: "u-qs-1",
      scope: "de",
    });
    expect(deQuick.primaryLanguage).toBe("de");
    expect(deQuick.dailyGoalMinutes).toBe(20);
    expect(deQuick.enrollments).toHaveLength(1);
    expect(deQuick.enrollments[0]?.languageCode).toBe("de");
    expect(deQuick.enrollments[0]?.targetFramework).toBe("cefr");
    expect(deQuick.enrollments[0]?.currentLevel).toBe(ZERO_BEGINNER_LEVEL_LABEL);
    expect(deQuick.enrollments[0]?.targetLevel).toBe("A1");

    const tocflQuick = buildQuickStartOnboardingSubmission({
      userId: "u-qs-2",
      scope: "zh",
      zhFramework: "tocfl",
    });
    expect(tocflQuick.primaryLanguage).toBe("zh");
    expect(tocflQuick.chineseScript).toBe("traditional");
    expect(tocflQuick.enrollments).toHaveLength(1);
    expect(tocflQuick.enrollments[0]?.targetFramework).toBe("tocfl");
    expect(tocflQuick.enrollments[0]?.targetLevel).toBe("Band A (Level 1-2)");

    const bothQuick = buildQuickStartOnboardingSubmission({
      userId: "u-qs-3",
      scope: "both",
      zhFramework: "hsk_3_0",
      chineseScript: "simplified",
    });
    expect(bothQuick.enrollments).toHaveLength(2);
    expect(bothQuick.enrollments.map((e) => e.languageCode)).toEqual(["de", "zh"]);
    expect(bothQuick.enrollments[0]?.targetFramework).toBe("cefr");
    expect(bothQuick.enrollments[1]?.targetFramework).toBe("hsk_3_0");
  });
});
