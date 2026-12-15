import type { SupabaseClient } from "@supabase/supabase-js";
import type { LanguageCode } from "@/types";
import { completedActivities } from "./completed-content";
import { repository } from "@/lib/db/repository";
import {
  DEFAULT_DAILY_GOAL_MINUTES,
  resolveSharedDailyGoalMinutes,
} from "./profile-enrollments";
import { recommendDailyLanguage, resolveLocalDateAndWeekday } from "./language-rotation";
import {
  resolveTodayLearningContent,
  selectCourseForLearnerLevel,
  type LessonProgressDetailLite,
} from "./content-resolver";
import { mapGuidedSessionRow } from "./session-schema";
import {
  GUIDED_SESSIONS_SCHEMA_WARNING_VI,
  isGuidedSessionsSchemaMissingError,
} from "./supabase-errors";
import type {
  GuidedLearningSession,
  TodayLearningPlanResponse,
} from "./types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

/**
 * Loads the authenticated user's unified "Today" learning context directly
 * from Supabase tables (profiles, enrollments, user_settings, study_plans,
 * beginner_step_progress, lesson_progress, vocabulary_reviews, guided_learning_sessions)
 * combined with the published course/lesson catalog.
 *
 * P1-01 & P1-02 guarantees:
 * - Enforces ONE shared 20-minute Guided Session per (user_id, local_date).
 * - If a session already exists today, `selectedLanguage` is locked to that session's
 *   language (`languageLockedForToday: true`) regardless of query override.
 * - If no session exists yet today and no explicit `requestedLanguage` is passed,
 *   uses `recommendDailyLanguage()` based on the user's profile timezone.
 */
export async function buildTodayLearningPlan(params: {
  supabase: SupabaseClient;
  userId: string;
  requestedLanguage?: LanguageCode | null;
  now?: Date;
}): Promise<TodayLearningPlanResponse> {
  const { supabase, userId, requestedLanguage } = params;
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  const [profileRes, enrollmentsRes, settingsRes, studyPlansRes, beginnerRes, lessonProgRes, srsDueRes] =
    await Promise.all([
      supabase.from("profiles").select("timezone").eq("id", userId).maybeSingle(),
      supabase
        .from("user_language_enrollments")
        .select("language_code, target_framework, target_level, is_active")
        .eq("user_id", userId)
        .eq("is_active", true),
      supabase
        .from("user_settings")
        .select("daily_goal_minutes")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("study_plans")
        .select("language_code, target_framework, current_level, target_level, daily_minutes")
        .eq("user_id", userId),
      supabase
        .from("beginner_step_progress")
        .select("language_code, step_id, status")
        .eq("user_id", userId)
        .eq("status", "completed"),
      supabase
        .from("lesson_progress")
        .select("lesson_id, lesson_slug, is_completed, completion_percent")
        .eq("user_id", userId),
      supabase
        .from("vocabulary_reviews")
        .select("language_code")
        .eq("user_id", userId)
        .lte("next_review_at", nowIso),
    ]);

  const rawTimezone =
    !profileRes.error && typeof profileRes.data?.timezone === "string"
      ? profileRes.data.timezone
      : "Asia/Ho_Chi_Minh";

  const { localDate, timezone } = resolveLocalDateAndWeekday(now, rawTimezone);

  // P1-02: Fetch today's single shared Guided Session by (user_id, local_date)
  let session: GuidedLearningSession | null = null;
  let schemaReady = true;
  let schemaWarningVi: string | null = null;
  const [sessionRes, history] = await Promise.all([supabase
    .from("guided_learning_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("local_date", localDate)
    .maybeSingle(), completedActivities(supabase, userId, localDate)]);

  if (sessionRes.error && isGuidedSessionsSchemaMissingError(sessionRes.error)) {
    schemaReady = false;
    schemaWarningVi = GUIDED_SESSIONS_SCHEMA_WARNING_VI;
  } else if (!sessionRes.error && sessionRes.data) {
    session = mapGuidedSessionRow(sessionRes.data as Record<string, unknown>);
  }

  let sessionReviewedIds: string[] | undefined;
  if (session) {
    const prefix = `guided:${session.id}:srs:`;
    const reviews = await supabase.from("vocabulary_review_history")
      .select("idempotency_key")
      .eq("user_id", userId)
      .eq("language_code", session.languageCode)
      .like("idempotency_key", prefix + "%");
    if (!reviews.error && Array.isArray(reviews.data)) {
      const ids = new Set<string>();
      for (const row of reviews.data) {
        const key = row.idempotency_key;
        if (typeof key === "string" && key.startsWith(prefix) && key.length > prefix.length) {
          ids.add(key.slice(prefix.length));
        }
      }
      sessionReviewedIds = [...ids];
    }
  }

  const enrolledLanguages: LanguageCode[] = [];
  if (!enrollmentsRes.error && Array.isArray(enrollmentsRes.data)) {
    for (const row of enrollmentsRes.data) {
      if (row.language_code === "de" || row.language_code === "zh") {
        if (!enrolledLanguages.includes(row.language_code)) {
          enrolledLanguages.push(row.language_code);
        }
      }
    }
  }
  if (enrolledLanguages.length === 0) {
    enrolledLanguages.push("de", "zh");
  }

  const srsDueByLanguage: Record<LanguageCode, number> = { de: 0, zh: 0 };
  if (!srsDueRes.error && Array.isArray(srsDueRes.data)) {
    for (const row of srsDueRes.data) {
      if (row.language_code === "de") srsDueByLanguage.de += 1;
      else if (row.language_code === "zh") srsDueByLanguage.zh += 1;
    }
  }

  const completedBeginnerByLang: Record<LanguageCode, string[]> = { de: [], zh: [] };
  if (!beginnerRes.error && Array.isArray(beginnerRes.data)) {
    for (const row of beginnerRes.data) {
      if (row.language_code === "de" && typeof row.step_id === "string") {
        completedBeginnerByLang.de.push(row.step_id);
      } else if (row.language_code === "zh" && typeof row.step_id === "string") {
        completedBeginnerByLang.zh.push(row.step_id);
      }
    }
  }

  for (const lang of ["de", "zh"] as const) {
    const prior = [...history[lang].values()].filter(entry => entry.kind === "beginner_step");
    completedBeginnerByLang[lang] = [...new Set([...completedBeginnerByLang[lang], ...prior.map(entry => entry.ref)])];
  }
  const rotation = recommendDailyLanguage({
    enrolledLanguages,
    now,
    timezone,
    srsDueByLanguage,
    completedBeginnerByLanguage: {
      de: completedBeginnerByLang.de.length,
      zh: completedBeginnerByLang.zh.length,
    },
  });

  // P1-02: Once today's session starts, lock today's Guided Session language
  const languageLockedForToday = Boolean(session);
  const selectedLanguage: LanguageCode = session
    ? session.languageCode
    : (requestedLanguage ?? rotation.recommendedLanguage);

  const lockedLanguageReasonVi = session
    ? `Hôm nay bạn đang học ${session.languageCode === "de" ? "tiếng Đức" : "tiếng Trung"}. Bạn vẫn có thể tự học ngôn ngữ khác.`
    : null;

  const studyPlans = !studyPlansRes.error && Array.isArray(studyPlansRes.data) ? studyPlansRes.data : [];
  const selectedPlanRow = studyPlans.find((p) => p.language_code === selectedLanguage);

  const targetMinutes = session?.targetMinutes ?? resolveSharedDailyGoalMinutes({
    settingsDailyGoalMinutes:
      !settingsRes.error && settingsRes.data?.daily_goal_minutes != null
        ? Number(settingsRes.data.daily_goal_minutes)
        : null,
    planDailyMinutes:
      selectedPlanRow?.daily_minutes != null
        ? Number(selectedPlanRow.daily_minutes)
        : DEFAULT_DAILY_GOAL_MINUTES,
  });

  const completedLessonIds = new Set<string>();
  const lessonProgressDetails: LessonProgressDetailLite[] = [];
  if (!lessonProgRes.error && Array.isArray(lessonProgRes.data)) {
    for (const row of lessonProgRes.data) {
      const lessonId = String(row.lesson_id);
      const lessonSlug = row.lesson_slug ? String(row.lesson_slug) : null;
      const isCompleted = Boolean(row.is_completed);
      if (isCompleted) {
        completedLessonIds.add(lessonId);
        if (lessonSlug) completedLessonIds.add(lessonSlug);
      }
      lessonProgressDetails.push({
        lessonId,
        lessonSlug,
        isCompleted,
        completionPercent: Number(row.completion_percent) || 0,
      });
    }
  }

  const selectedEnrollmentRow =
    !enrollmentsRes.error && Array.isArray(enrollmentsRes.data)
      ? enrollmentsRes.data.find((e) => e.language_code === selectedLanguage)
      : undefined;
  const effectiveCurrentLevel =
    typeof selectedPlanRow?.current_level === "string"
      ? selectedPlanRow.current_level
      : null;
  const effectiveFramework =
    typeof selectedPlanRow?.target_framework === "string"
      ? selectedPlanRow.target_framework
      : typeof selectedEnrollmentRow?.target_framework === "string"
        ? selectedEnrollmentRow.target_framework
        : null;

  const courses = await repository.getCourses(selectedLanguage);
  const primaryCourse = selectCourseForLearnerLevel(courses, {
    languageCode: selectedLanguage,
    targetFramework: effectiveFramework,
    currentLevel: effectiveCurrentLevel,
  });
  const courseDetail = primaryCourse ? await repository.getCourseById(primaryCourse.id) : null;
  const courseLessons = courseDetail?.units.flatMap((u) => u.lessons ?? []) ?? [];

  // If the learner has an in-progress lesson in another course of the same language, include it so resume works accurately
  const langMarker = selectedLanguage === "de" ? "_de_" : "_zh_";
  const inProgressDetail = lessonProgressDetails.find(
    (d) =>
      !d.isCompleted &&
      d.completionPercent > 0 &&
      (d.lessonSlug ?? d.lessonId).includes(langMarker)
  );
  if (
    inProgressDetail &&
    !courseLessons.some(
      (l) => l.id === inProgressDetail.lessonId || l.id === inProgressDetail.lessonSlug
    )
  ) {
    const resumed = await repository.getLessonById(
      inProgressDetail.lessonSlug ?? inProgressDetail.lessonId
    );
    if (resumed) {
      courseLessons.unshift(resumed);
    }
  }

  // Do not count a short guided practice as completion of the full lesson.
  const practiced = history[selectedLanguage];

  const content = resolveTodayLearningContent({
    languageCode: selectedLanguage,
    currentLevel: effectiveCurrentLevel,
    targetFramework: effectiveFramework,
    completedBeginnerStepIds: completedBeginnerByLang[selectedLanguage],
    completedLessonIds,
    lessonProgressDetails,
    courses,
    courseLessons,
    practicedLessonIds: new Set(practiced.keys()),
  });

  return {
    localDate,
    timezone,
    targetMinutes,
    selectedLanguage,
    enrolledLanguages,
    languageLockedForToday,
    lockedLanguageReasonVi,
    rotation,
    content,
    srsDueCount: srsDueByLanguage[selectedLanguage],
    sessionReviewedIds,
    session,
    schemaReady,
    schemaWarningVi,
  };
}
