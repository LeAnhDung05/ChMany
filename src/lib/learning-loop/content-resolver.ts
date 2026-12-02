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
  const normalized = levelCode.toLowerCase();
  return (
    normalized.includes("số 0") ||
    normalized.includes("so 0") ||
    normalized === "beginner" ||
    normalized === "a0" ||
    normalized === "hsk 0"
  );
}

/**
 * Resolves today's primary learning unit for Guided Mode (PRD §4):
 * 1. If learner is at zero-level (Số 0 / beginner) and has remaining Beginner Path steps -> next BeginnerStep
 * 2. Else if learner has an in-progress lesson (completionPercent > 0, not completed) -> resume that lesson
 * 3. Else if learner has 0 completed lessons AND remaining Beginner Path steps -> start with next BeginnerStep
 * 4. Else -> first uncompleted lesson in the active language catalog (or first lesson fallback)
 */
export function resolveTodayLearningContent(params: {
  languageCode: LanguageCode;
  currentLevel?: string | null;
  completedBeginnerStepIds: string[];
  completedLessonIds: Set<string>;
  lessonProgressDetails: LessonProgressDetailLite[];
  courses: Course[];
  courseLessons: Lesson[];
}): ResolvedGuidedContentSummary {
  const {
    languageCode,
    currentLevel,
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

  const shouldUseBeginnerPath =
    Boolean(nextBeginnerStep) &&
    (isZeroLevelIndicator(currentLevel) || !hasAnyLessonProgress);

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

  const primaryCourse = courses[0];
  const resumedLesson = inProgressDetail
    ? courseLessons.find(
        (l) => l.id === inProgressDetail.lessonId || l.id === inProgressDetail.lessonSlug
      )
    : undefined;

  const nextUncompletedLesson = courseLessons.find((l) => !completedLessonIds.has(l.id));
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
    levelLabel: primaryCourse?.levelCode ?? (languageCode === "de" ? "A1" : "HSK 1"),
    courseTitle:
      primaryCourse?.titleVi ??
      (languageCode === "de" ? "Tiếng Đức A1.1" : "Tiếng Trung HSK 1"),
    freeLearningHref: `/lessons/${targetLesson?.id ?? fallbackRef}`,
    isResumed: Boolean(resumedLesson),
  };
}
