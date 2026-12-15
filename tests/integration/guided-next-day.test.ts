import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";
import { buildTodayLearningPlan } from "@/lib/learning-loop/server-today";
import { createDefaultStepsMap } from "@/lib/learning-loop/session-schema";
import { GUIDED_STEP_ORDER } from "@/lib/learning-loop/types";
import type { LanguageCode } from "@/types";

const userId = "11111111-1111-4111-8111-111111111111";
const midnightInVietnam = new Date("2026-12-14T17:00:00Z");

function previousSession(language: LanguageCode, skipped: boolean) {
  const steps = createDefaultStepsMap();
  const completedAt = "2026-12-14T16:55:00Z";
  for (const key of GUIDED_STEP_ORDER) {
    steps[key] = { status: "completed", completedAt, durationSeconds: 120 };
  }
  if (skipped) {
    steps.practice = { status: "skipped", completedAt: null, durationSeconds: 0 };
  }
  return {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: userId,
    local_date: "2026-12-14",
    language_code: language,
    content_type: "beginner_step",
    content_ref: getBeginnerSteps(language)[0].id,
    status: "completed",
    steps_json: steps,
    completed_at: completedAt,
    xp_reward_status: "awarded",
    xp_awarded: skipped ? 15 : 25,
  };
}

function nextPlan(language: LanguageCode, skipped = false) {
  // The learner used only the guided player. No separate beginner page was opened.
  const tables: Record<string, Record<string, unknown>[]> = {
    profiles: [{ id: userId, timezone: "Asia/Ho_Chi_Minh" }],
    user_language_enrollments: [{ user_id: userId, language_code: language, is_active: true }],
    study_plans: [{ user_id: userId, language_code: language, current_level: "zero" }],
    beginner_step_progress: [],
    guided_learning_sessions: [previousSession(language, skipped)],
  };
  const supabase = createClient("http://localhost:54321", "test-only", {
    auth: {
      storageKey: `next-day-${language}-${skipped}`,
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: async (input) => {
        const url = new URL(input instanceof Request ? input.url : String(input));
        const table = url.pathname.split("/").pop() ?? "";
        let rows = tables[table] ?? [];
        url.searchParams.forEach((value, field) => {
          if (value.startsWith("eq.")) {
            rows = rows.filter((row) => String(row[field]) === value.slice(3));
          }
          if (value.startsWith("lt.")) {
            rows = rows.filter((row) => String(row[field]) < value.slice(3));
          }
        });
        return Response.json(rows);
      },
    },
  });
  return buildTodayLearningPlan({ supabase, userId, now: midnightInVietnam });
}

describe.each(["de", "zh"] as const)("next-day guided learning in %s", (language) => {
  it("advances after a fully completed guided beginner session", async () => {
    const plan = await nextPlan(language);
    expect(plan.localDate).toBe("2026-12-15");
    expect(plan.session).toBeNull();
    expect(plan.selectedLanguage).toBe(language);
    expect(plan.content.contentRef).toBe(getBeginnerSteps(language)[1].id);
  });

  it("keeps the first beginner step if practice was skipped", async () => {
    const plan = await nextPlan(language, true);
    expect(plan.selectedLanguage).toBe(language);
    expect(plan.content.contentRef).toBe(getBeginnerSteps(language)[0].id);
  });
});
