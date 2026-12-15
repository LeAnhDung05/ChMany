import type { Course, LanguageCode, Lesson } from "@/types";
import { getBeginnerSteps } from "@/lib/curriculum/beginner-path";
import type { ResolvedGuidedContentSummary } from "./types";

export interface LessonProgressDetailLite {
  lessonId: string;
  lessonSlug: string | null;
  isCompleted: boolean;
  completionPercent: number;
}

export function isZeroLevelIndicator(levelCode?: string | null): boolean {
  if (!levelCode) return false;
  const normalized = levelCode.trim().toLowerCase();
  return (
    normalized.includes("số 0") ||
    normalized.includes("so 0") ||
    normalized === "beginner" ||
    normalized === "zero" ||
    normalized === "a0" ||
    normalized === "hsk 0"
  );
}

/**
 * Returns true when the learner has a confirmed non-zero level (e.g. A1, A2, B1, HSK 1-4, TOCFL Band A/B).
 * Existing learners with an explicit level must NOT be forced back to the Beginner Path.
 */
export function isExplicitNonZeroLevel(levelCode?: string | null): boolean {
  if (!levelCode) return false;
  const normalized = levelCode.trim().toLowerCase();
  if (!normalized || normalized === "unsure") return false;
  return !isZeroLevelIndicator(normalized);
}

function normalizeLevelToken(raw?: string | null): string {
  if (!raw) return "";
  const lower = raw.trim().toLowerCase();
  const cefrMatch = lower.match(/\b(a1|a2|b1|b2|c1|c2)\b/);
  if (cefrMatch) return cefrMatch[1];
  const hskMatch = lower.match(/hsk\s*([1-9])/);
  if (hskMatch) return `hsk ${hskMatch[1]}`;
  const bandMatch = lower.match(/band\s*([abc])/);
  if (bandMatch) return `band ${bandMatch[1]}`;
  return lower;
}

function normalizeFrameworkToken(raw?: string | null): string {
  if (!raw) return "";
  return raw.trim().toLowerCase();
}

/**
 * Selects the best published course matching the learner's confirmed language, framework, and level.
 */
export function selectCourseForLearnerLevel(
  courses: Course[],
  params: {
    languageCode: LanguageCode;
    targetFramework?: string | null;
    currentLevel?: string | null;
  }
): Course | undefined {
  const scoped = courses.filter(
    (c) => c.languageCode === params.languageCode && c.isPublished !== false
  );
  const pool = scoped.length > 0 ? scoped : courses;
  if (pool.length === 0) return undefined;

  const targetFw = normalizeFrameworkToken(params.targetFramework);
  const targetLv = normalizeLevelToken(params.currentLevel);

  const matchesFramework = (course: Course) =>
    Boolean(targetFw) && normalizeFrameworkToken(course.frameworkId) === targetFw;

  const matchesLevel = (course: Course) => {
    if (!targetLv) return false;
    const courseLv = normalizeLevelToken(course.levelCode ?? course.levelId);
    if (courseLv === targetLv) return true;
    // Also check titleVi for cases like "A1.1" / "Band A"
    return normalizeLevelToken(course.titleVi) === targetLv;
  };

  // 1. Exact framework + level match (published, non-preview preferred)
  if (targetFw && targetLv) {
    const exact = pool.find((c) => matchesFramework(c) && matchesLevel(c));
    if (exact) return exact;
  }

  // 2. Exact level match within the language (e.g. HSK 2 when hsk_3_0 course is preview-only)
  if (targetLv) {
    const byLevel = pool.find((c) => matchesLevel(c));
    if (byLevel) return byLevel;
  }

  // 3. Framework match within the language
  if (targetFw) {
    const byFramework = pool.find((c) => matchesFramework(c));
    if (byFramework) return byFramework;
  }

  return pool[0];
}

/**
 * Resolves today's primary learning unit for Guided Mode (ChMany 2.0 PRD §4 & P0):
 * 1. If learner is explicitly at zero-level (Số 0 / beginner) and has remaining Beginner Path steps -> next BeginnerStep
 * 2. Else if learner has an in-progress lesson (completionPercent > 0, not completed) -> resume that lesson
 * 3. Else if learner has NO confirmed level AND 0 completed lessons AND remaining Beginner Path steps -> next BeginnerStep
 * 4. Else (Existing Learner with confirmed level A1/A2/B1/HSK1+/Band A+ or completed lessons) ->
 *    first uncompleted lesson in the published course matching their confirmed level (never forced to Beginner Path!)
 */
export function resolveTodayLearningContent(params: {
  languageCode: LanguageCode;
  currentLevel?: string | null;
  targetFramework?: string | null;
  completedBeginnerStepIds: string[];
  completedLessonIds: Set<string>;
  practicedLessonIds?: ReadonlySet<string>;
  lessonProgressDetails: LessonProgressDetailLite[];
  courses: Course[];
  courseLessons: Lesson[];
}): ResolvedGuidedContentSummary {
  const {
    languageCode,
    currentLevel,
    targetFramework,
    completedBeginnerStepIds,
    completedLessonIds,
    lessonProgressDetails,
    courses,
    courseLessons,
  } = params;

  const beginnerSteps = getBeginnerSteps(languageCode);
  const completedBeginnerSet = new Set(completedBeginnerStepIds);
  const nextBeginnerStep = beginnerSteps.find((s) => !completedBeginnerSet.has(s.id));

  const langMarker = languageCode === "de" ? "_de_" : "_zh_";
  const inProgressDetail = lessonProgressDetails.find(
    (d) =>
      !d.isCompleted &&
      d.completionPercent > 0 &&
      (d.lessonSlug ?? d.lessonId).includes(langMarker)
  );

  const hasAnyLessonProgress =
    Boolean(inProgressDetail) ||
    courseLessons.some((l) => completedLessonIds.has(l.id));

  const hasExplicitLevel = isExplicitNonZeroLevel(currentLevel);

  const shouldUseBeginnerPath =
    Boolean(nextBeginnerStep) &&
    (isZeroLevelIndicator(currentLevel) || (!hasExplicitLevel && !hasAnyLessonProgress));

  if (shouldUseBeginnerPath && nextBeginnerStep) {
    return {
      contentType: "beginner_step",
      contentRef: nextBeginnerStep.id,
      titleVi: `Bước ${nextBeginnerStep.stepNumber}/12: ${nextBeginnerStep.titleVi}`,
      subtitleVi: nextBeginnerStep.subtitleVi,
      estimatedMinutes: Math.max(nextBeginnerStep.estimatedMinutes, 10),
      levelLabel: languageCode === "de" ? "Nhập môn Đức (Số 0)" : "Nhập môn Trung (Số 0)",
      courseTitle:
        languageCode === "de"
          ? "Lộ trình 12 bước Tiếng Đức từ Số 0"
          : "Lộ trình 12 bước Tiếng Trung từ Số 0",
      freeLearningHref: `/beginner?lang=${languageCode}`,
      isResumed: completedBeginnerStepIds.length > 0,
    };
  }

  const primaryCourse = selectCourseForLearnerLevel(courses, {
    languageCode,
    targetFramework,
    currentLevel,
  });
  const resumedLesson = inProgressDetail
    ? courseLessons.find(
        (l) => l.id === inProgressDetail.lessonId || l.id === inProgressDetail.lessonSlug
      )
    : undefined;

  const remaining = courseLessons.filter(l => !completedLessonIds.has(l.id));
  const nextUncompletedLesson = remaining.find(l => !params.practicedLessonIds?.has(l.id)) ?? remaining[0];
  const targetLesson = resumedLesson ?? nextUncompletedLesson ?? courseLessons[0];

  const fallbackRef = languageCode === "de" ? "lesson_de_hello" : "lesson_zh_pinyin";

  return {
    contentType: "lesson",
    contentRef: targetLesson?.id ?? fallbackRef,
    titleVi: targetLesson?.titleVi ?? "Bài học tiếp theo",
    subtitleVi:
      primaryCourse?.titleVi ??
      (languageCode === "de" ? "Tiếng Đức CEFR A1" : "Tiếng Trung HSK 1"),
    estimatedMinutes: targetLesson?.estimatedMinutes ?? 15,
    levelLabel:
      primaryCourse?.levelCode ??
      (hasExplicitLevel && currentLevel ? currentLevel : languageCode === "de" ? "A1" : "HSK 1"),
    courseTitle:
      primaryCourse?.titleVi ??
      (languageCode === "de" ? "Tiếng Đức A1.1" : "Tiếng Trung HSK 1"),
    freeLearningHref: `/lessons/${targetLesson?.id ?? fallbackRef}`,
    isResumed: Boolean(resumedLesson),
  };
}
