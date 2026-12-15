import type { SupabaseClient } from "@supabase/supabase-js";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";
import { evaluateSessionCompletion, normalizeStepsJson } from "./session-schema";
import type { LanguageCode } from "@/types";

interface CompletedActivity {
  ref: string;
  kind: "beginner_step" | "lesson";
  completedAt: string | null;
  score: number | null;
}

/** A guided activity is credit for the daily path only, not a full course grade. */
export async function completedActivities(
  supabase: SupabaseClient,
  userId: string,
  before?: string
) {
  const result: Record<LanguageCode, Map<string, CompletedActivity>> = {
    de: new Map(), zh: new Map(),
  };
  let query = supabase.from("guided_learning_sessions")
    .select("language_code, content_type, content_ref, steps_json, completed_at")
    .eq("user_id", userId).eq("status", "completed");
  if (before) query = query.lt("local_date", before);
  const { data, error } = await query.order("local_date", { ascending: false }).limit(500);
  if (error) return result;
  for (const row of data ?? []) {
    const lang: unknown = row.language_code;
    if (lang !== "de" && lang !== "zh") continue;
    const ref = String(row.content_ref);
    const kind = row.content_type;
    if (kind !== "beginner_step" && kind !== "lesson") continue;
    if (kind === "beginner_step" && !getBeginnerSteps(lang).some(s => s.id === ref)) continue;
    const steps = normalizeStepsJson(row.steps_json);
    if (!evaluateSessionCompletion(steps).isFullCompletion || result[lang].has(ref)) continue;
    const stats = steps.practice.result;
    result[lang].set(ref, {
      ref, kind, completedAt: row.completed_at ?? null,
      score: stats?.total ? Math.round(100 * stats.correct / stats.total) : null,
    });
  }
  return result;
}
