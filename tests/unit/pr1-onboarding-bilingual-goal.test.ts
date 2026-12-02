import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import {
  DEFAULT_DAILY_GOAL_MINUTES,
  ProfilePatchSchema,
  resolveEnrollmentsToUpsert,
  resolveSharedDailyGoalMinutes,
} from "@/lib/learning-loop/profile-enrollments";

const mockUpserts: Array<{ table: string; payload: unknown; options: unknown }> = [];
const mockUpdates: Array<{ table: string; payload: unknown }> = [];

let mockUserSettingsRow: { daily_goal_minutes: number; show_on_leaderboard: boolean } | null = null;
let mockStudyPlanRow: Record<string, unknown> | null = null;

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@/lib/auth/server-auth", () => ({
  getAuthenticatedUser: vi.fn(async () => ({
    id: "user_bilingual_01",
    email: "learner@chmany.edu.vn",
    fullName: "Học viên Song Ngữ",
  })),
  getProfileForAuthUser: vi.fn(async () => ({
    id: "user_bilingual_01",
    email: "learner@chmany.edu.vn",
    fullName: "Học viên Song Ngữ",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
  })),
  getUserEnrollments: vi.fn(async () => [
    {
      id: "enr_de",
      userId: "user_bilingual_01",
      languageCode: "de",
      targetFramework: "cefr",
      targetLevel: "A1",
      learningGoal: "study_abroad",
      isActive: true,
    },
    {
      id: "enr_zh",
      userId: "user_bilingual_01",
      languageCode: "zh",
      targetFramework: "hsk_legacy",
      targetLevel: "HSK 1",
      learningGoal: "study_abroad",
      isActive: true,
    },
  ]),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({
        data: { user: { id: "user_bilingual_01", email: "learner@chmany.edu.vn" } },
        error: null,
      }),
    },
    from: (table: string) => ({
      update: (payload: unknown) => {
        mockUpdates.push({ table, payload });
        return {
          eq: async () => ({ error: null }),
        };
      },
      upsert: async (payload: unknown, options: unknown) => {
        mockUpserts.push({ table, payload, options });
        return { error: null };
      },
      select: () => ({
        eq: () => ({
          eq: () => ({
            maybeSingle: async () => {
              if (table === "study_plans") return { data: mockStudyPlanRow, error: null };
              return { data: null, error: null };
            },
          }),
          maybeSingle: async () => {
            if (table === "user_settings") return { data: mockUserSettingsRow, error: null };
            return { data: null, error: null };
          },
        }),
      }),
    }),
  }),
}));

describe("PR-1: Bilingual Onboarding Enrollments & Shared 20-Minute Daily Goal", () => {
  beforeEach(() => {
    mockUpserts.length = 0;
    mockUpdates.length = 0;
    mockUserSettingsRow = null;
    mockStudyPlanRow = null;
  });

  it("defaults daily goal to 20 minutes and prioritizes shared user_settings over per-language plan", () => {
    expect(DEFAULT_DAILY_GOAL_MINUTES).toBe(20);
    expect(resolveSharedDailyGoalMinutes({})).toBe(20);
    expect(
      resolveSharedDailyGoalMinutes({
        settingsDailyGoalMinutes: 30,
        planDailyMinutes: 15,
      })
    ).toBe(30);
    expect(
      resolveSharedDailyGoalMinutes({
        settingsDailyGoalMinutes: null,
        planDailyMinutes: 20,
      })
    ).toBe(20);
    expect(
      resolveSharedDailyGoalMinutes({
        settingsDailyGoalMinutes: 999,
        planDailyMinutes: -5,
      })
    ).toBe(20);
  });

  it("validates bilingual enrollments[] while keeping legacy activeEnrollment compatible", () => {
    const bilingual = ProfilePatchSchema.safeParse({
      fullName: "Minh Anh",
      preferredChineseScript: "simplified",
      activeEnrollment: {
        languageCode: "de",
        targetFramework: "cefr",
        targetLevel: "A1",
        learningGoal: "study_abroad",
      },
      enrollments: [
        {
          languageCode: "de",
          targetFramework: "cefr",
          targetLevel: "A2",
          learningGoal: "study_abroad",
        },
        {
          languageCode: "zh",
          targetFramework: "hsk_legacy",
          targetLevel: "HSK 1",
          learningGoal: "study_abroad",
        },
      ],
      dailyGoalMinutes: 20,
    });
    expect(bilingual.success).toBe(true);
    if (bilingual.success) {
      const merged = resolveEnrollmentsToUpsert(bilingual.data);
      expect(merged).toHaveLength(2);
      expect(merged.map((e) => e.languageCode).sort()).toEqual(["de", "zh"]);
      // Explicit enrollments[] entry overrides activeEnrollment for same language
      expect(merged.find((e) => e.languageCode === "de")?.targetLevel).toBe("A2");
    }

    const legacy = ProfilePatchSchema.safeParse({
      fullName: "Minh Anh",
      preferredChineseScript: "traditional",
      activeEnrollment: {
        languageCode: "zh",
        targetFramework: "tocfl",
        targetLevel: "Band A",
      },
    });
    expect(legacy.success).toBe(true);
    if (legacy.success) {
      const merged = resolveEnrollmentsToUpsert(legacy.data);
      expect(merged).toHaveLength(1);
      expect(merged[0].languageCode).toBe("zh");
    }

    const invalidMinutes = ProfilePatchSchema.safeParse({
      fullName: "Minh Anh",
      preferredChineseScript: "simplified",
      dailyGoalMinutes: 25,
    });
    expect(invalidMinutes.success).toBe(false);
  });

  it("PATCH /api/user/profile upserts both DE and ZH enrollments and daily_goal_minutes=20 in one request", async () => {
    const { PATCH } = await import("@/app/api/user/profile/route");
    const req = new NextRequest("http://localhost:3000/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Học viên Song Ngữ",
        preferredChineseScript: "simplified",
        timezone: "Asia/Ho_Chi_Minh",
        activeEnrollment: {
          languageCode: "de",
          targetFramework: "cefr",
          targetLevel: "A1",
          learningGoal: "study_abroad",
        },
        enrollments: [
          {
            languageCode: "de",
            targetFramework: "cefr",
            targetLevel: "A1",
            learningGoal: "study_abroad",
          },
          {
            languageCode: "zh",
            targetFramework: "hsk_legacy",
            targetLevel: "HSK 1",
            learningGoal: "study_abroad",
          },
        ],
        dailyGoalMinutes: 20,
      }),
    });

    const res = await PATCH(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.enrollments).toHaveLength(2);

    const enrUpsert = mockUpserts.find((u) => u.table === "user_language_enrollments");
    expect(enrUpsert).toBeDefined();
    expect(Array.isArray(enrUpsert?.payload)).toBe(true);
    expect((enrUpsert?.payload as Array<{ language_code: string }>).map((r) => r.language_code)).toEqual([
      "de",
      "zh",
    ]);

    const settingsUpsert = mockUpserts.find((u) => u.table === "user_settings");
    expect(settingsUpsert).toBeDefined();
    expect((settingsUpsert?.payload as { daily_goal_minutes: number }).daily_goal_minutes).toBe(20);
  });

  it("GET /api/study-plan returns 20 minutes by default and preserves shared user_settings across DE/ZH", async () => {
    const { GET } = await import("@/app/api/study-plan/route");

    // Case 1: Fresh user with no settings or study_plans -> default 20
    const resFresh = await GET(new NextRequest("http://localhost:3000/api/study-plan?language=de"));
    expect(resFresh.status).toBe(200);
    const jsonFresh = await resFresh.json();
    expect(jsonFresh.settings.dailyGoalMinutes).toBe(20);
    expect(jsonFresh.plan.dailyMinutes).toBe(20);

    // Case 2: Shared user_settings is 30 min, while ZH plan row still has old 15 min -> shared 30 wins
    mockUserSettingsRow = { daily_goal_minutes: 30, show_on_leaderboard: true };
    mockStudyPlanRow = {
      language_code: "zh",
      target_framework: "hsk_legacy",
      current_level: "HSK 1",
      target_level: "HSK 2",
      daily_minutes: 15,
      target_date: null,
      learning_purpose: "communication",
      updated_at: "2026-12-02T03:00:00.000Z",
    };

    const resZh = await GET(new NextRequest("http://localhost:3000/api/study-plan?language=zh"));
    expect(resZh.status).toBe(200);
    const jsonZh = await resZh.json();
    expect(jsonZh.settings.dailyGoalMinutes).toBe(30);
    expect(jsonZh.plan.dailyMinutes).toBe(30);
  });
});
