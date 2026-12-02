import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { handlePersistenceRouteError } from "@/lib/db/server-learning-adapter";
import {
  DEFAULT_DAILY_GOAL_MINUTES,
  isValidDailyGoalMinutes,
  resolveSharedDailyGoalMinutes,
} from "@/lib/learning-loop/profile-enrollments";

const StudyPlanPostSchema = z.object({
  languageCode: z.enum(["de", "zh"]),
  targetFramework: z.string().trim().min(1).max(40).default("cefr"),
  currentLevel: z.string().trim().min(1).max(30).default("A1"),
  targetLevel: z.string().trim().min(1).max(30).default("A2"),
  dailyMinutes: z
    .number()
    .int()
    .refine((v) => isValidDailyGoalMinutes(v), {
      message: "Thời lượng học phải là 10, 15, 20, 30, 45 hoặc 60 phút.",
    }),
  targetDate: z.string().trim().max(20).optional().nullable(),
  learningPurpose: z
    .enum(["communication", "study_abroad", "exam_prep", "work", "travel"])
    .default("communication"),
  showOnLeaderboard: z.boolean().optional(),
});

export interface StudyPlanRecord {
  languageCode: "de" | "zh";
  targetFramework: string;
  currentLevel: string;
  targetLevel: string;
  dailyMinutes: number;
  targetDate: string | null;
  learningPurpose: "communication" | "study_abroad" | "exam_prep" | "work" | "travel";
  showOnLeaderboard: boolean;
  updatedAt: string;
}

const DEFAULT_DE_PLAN: StudyPlanRecord = {
  languageCode: "de",
  targetFramework: "cefr",
  currentLevel: "A1",
  targetLevel: "A2",
  dailyMinutes: DEFAULT_DAILY_GOAL_MINUTES,
  targetDate: null,
  learningPurpose: "communication",
  showOnLeaderboard: true,
  updatedAt: new Date().toISOString(),
};

const DEFAULT_ZH_PLAN: StudyPlanRecord = {
  languageCode: "zh",
  targetFramework: "hsk_legacy",
  currentLevel: "HSK 1",
  targetLevel: "HSK 2",
  dailyMinutes: DEFAULT_DAILY_GOAL_MINUTES,
  targetDate: null,
  learningPurpose: "communication",
  showOnLeaderboard: true,
  updatedAt: new Date().toISOString(),
};

function parseGoalMetadata(rawGoal: string | null | undefined, lang: "de" | "zh"): StudyPlanRecord {
  const base = lang === "de" ? { ...DEFAULT_DE_PLAN } : { ...DEFAULT_ZH_PLAN };
  if (!rawGoal) return base;
  try {
    if (rawGoal.startsWith("{")) {
      const parsed = JSON.parse(rawGoal) as Partial<StudyPlanRecord>;
      return {
        ...base,
        ...parsed,
        languageCode: lang,
        dailyMinutes: isValidDailyGoalMinutes(parsed.dailyMinutes)
          ? parsed.dailyMinutes
          : DEFAULT_DAILY_GOAL_MINUTES,
      };
    }
    if (["communication", "study_abroad", "exam_prep", "work", "travel"].includes(rawGoal)) {
      return { ...base, learningPurpose: rawGoal as StudyPlanRecord["learningPurpose"] };
    }
  } catch {
    // Ignore malformed legacy string
  }
  return base;
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để xem kế hoạch học tập.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const langParam = searchParams.get("language") === "zh" ? "zh" : "de";

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        plan: langParam === "de" ? DEFAULT_DE_PLAN : DEFAULT_ZH_PLAN,
        settings: { dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES, showOnLeaderboard: true },
      });
    }

    const supabase = createClient();

    // 1. Try dedicated study_plans & user_settings tables (Migration 016)
    const [planRes, settingsRes] = await Promise.all([
      supabase
        .from("study_plans")
        .select("*")
        .eq("user_id", authUser.id)
        .eq("language_code", langParam)
        .maybeSingle(),
      supabase
        .from("user_settings")
        .select("daily_goal_minutes, show_on_leaderboard")
        .eq("user_id", authUser.id)
        .maybeSingle(),
    ]);

    const settingsDailyGoal =
      !settingsRes.error && settingsRes.data?.daily_goal_minutes != null
        ? Number(settingsRes.data.daily_goal_minutes)
        : null;
    const showOnLeaderboard =
      !settingsRes.error && typeof settingsRes.data?.show_on_leaderboard === "boolean"
        ? settingsRes.data.show_on_leaderboard
        : true;

    if (!planRes.error && planRes.data) {
      const row = planRes.data;
      const sharedDailyGoal = resolveSharedDailyGoalMinutes({
        settingsDailyGoalMinutes: settingsDailyGoal,
        planDailyMinutes: row.daily_minutes != null ? Number(row.daily_minutes) : null,
      });
      const plan: StudyPlanRecord = {
        languageCode: row.language_code === "zh" ? "zh" : "de",
        targetFramework: row.target_framework || (langParam === "de" ? "cefr" : "hsk_legacy"),
        currentLevel: row.current_level || (langParam === "de" ? "A1" : "HSK 1"),
        targetLevel: row.target_level || (langParam === "de" ? "A2" : "HSK 2"),
        dailyMinutes: sharedDailyGoal,
        targetDate: row.target_date || null,
        learningPurpose: row.learning_purpose || "communication",
        showOnLeaderboard,
        updatedAt: row.updated_at || new Date().toISOString(),
      };
      return NextResponse.json({
        plan,
        settings: {
          dailyGoalMinutes: sharedDailyGoal,
          showOnLeaderboard,
        },
      });
    }

    // 2. Fallback seamlessly to user_language_enrollments (Migration 001)
    const { data: enrollment } = await supabase
      .from("user_language_enrollments")
      .select("target_framework, target_level, learning_goal, updated_at")
      .eq("user_id", authUser.id)
      .eq("language_code", langParam)
      .maybeSingle();

    const parsedPlan = parseGoalMetadata(enrollment?.learning_goal, langParam);
    if (enrollment?.target_framework) parsedPlan.targetFramework = enrollment.target_framework;
    if (enrollment?.target_level) parsedPlan.targetLevel = enrollment.target_level;
    if (enrollment?.updated_at) parsedPlan.updatedAt = enrollment.updated_at;

    const sharedDailyGoal = resolveSharedDailyGoalMinutes({
      settingsDailyGoalMinutes: settingsDailyGoal,
      planDailyMinutes: parsedPlan.dailyMinutes,
    });
    parsedPlan.dailyMinutes = sharedDailyGoal;
    parsedPlan.showOnLeaderboard = showOnLeaderboard;

    return NextResponse.json({
      plan: parsedPlan,
      settings: {
        dailyGoalMinutes: sharedDailyGoal,
        showOnLeaderboard,
      },
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải kế hoạch học tập.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để lưu kế hoạch học tập.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = StudyPlanPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu kế hoạch học tập không hợp lệ.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const nowIso = new Date().toISOString();
    const record: StudyPlanRecord = {
      languageCode: input.languageCode,
      targetFramework: input.targetFramework,
      currentLevel: input.currentLevel,
      targetLevel: input.targetLevel,
      dailyMinutes: input.dailyMinutes,
      targetDate: input.targetDate || null,
      learningPurpose: input.learningPurpose,
      showOnLeaderboard: input.showOnLeaderboard ?? true,
      updatedAt: nowIso,
    };

    if (isSupabaseConfigured()) {
      const supabase = createClient();

      // Upsert into study_plans (Migration 016) if available
      await supabase
        .from("study_plans")
        .upsert(
          {
            user_id: authUser.id,
            language_code: record.languageCode,
            target_framework: record.targetFramework,
            current_level: record.currentLevel,
            target_level: record.targetLevel,
            daily_minutes: record.dailyMinutes,
            target_date: record.targetDate,
            learning_purpose: record.learningPurpose,
            is_active: true,
            updated_at: nowIso,
          },
          { onConflict: "user_id,language_code" }
        );

      // Upsert user_settings (Migration 016 + P2-01 daily_goal_customized flag in Migration 020)
      const { error: settingsCustomErr } = await supabase
        .from("user_settings")
        .upsert(
          {
            user_id: authUser.id,
            daily_goal_minutes: record.dailyMinutes,
            daily_goal_customized: true,
            show_on_leaderboard: record.showOnLeaderboard,
            updated_at: nowIso,
          },
          { onConflict: "user_id" }
        );

      if (settingsCustomErr) {
        // Graceful compatibility before Migration 020 adds daily_goal_customized
        await supabase
          .from("user_settings")
          .upsert(
            {
              user_id: authUser.id,
              daily_goal_minutes: record.dailyMinutes,
              show_on_leaderboard: record.showOnLeaderboard,
              updated_at: nowIso,
            },
            { onConflict: "user_id" }
          );
      }

      // Also persist into user_language_enrollments so existing dashboards & legacy migrations stay 100% synced
      await supabase
        .from("user_language_enrollments")
        .upsert(
          {
            user_id: authUser.id,
            language_code: record.languageCode,
            target_framework: record.targetFramework,
            target_level: record.targetLevel,
            learning_goal: JSON.stringify(record),
            is_active: true,
            updated_at: nowIso,
          },
          { onConflict: "user_id,language_code" }
        );
    }

    return NextResponse.json({
      success: true,
      plan: record,
      settings: {
        dailyGoalMinutes: record.dailyMinutes,
        showOnLeaderboard: record.showOnLeaderboard,
      },
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể lưu kế hoạch học tập.");
  }
}
