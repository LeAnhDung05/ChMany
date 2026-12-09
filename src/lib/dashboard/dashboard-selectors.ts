import type {
  Course,
  GuidedStepKey,
  LanguageCode,
  Lesson,
  TodayLearningPlanResponse,
  VocabularyItem,
  VocabularyReview,
} from "@/types";
import type { CourseDetail } from "@/lib/db/browser-catalog-client";
import type { LearningSummaryResponse } from "@/lib/db/browser-learning-client";
import type { LessonProgressDetail } from "@/lib/db/persistence-errors";
import { GUIDED_STEP_ORDER } from "@/lib/learning-loop/types";

export const GOAL_MINUTES_OPTIONS = [10, 15, 20, 30] as const;

export const PURPOSE_LABELS: Record<string, string> = {
  communication: "Giao tiếp thực tế",
  study_abroad: "Du học & Hội nhập",
  exam_prep: "Luyện thi chứng chỉ",
  work: "Công việc & Sự nghiệp",
  travel: "Du lịch & Khám phá",
};

export interface StudyPlanState {
  currentLevel: string;
  targetLevel: string;
  dailyMinutes: number;
  learningPurpose: string;
}

export interface DailyChallengeItem {
  id: string;
  titleVi: string;
  descriptionVi: string;
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
  isClaimed: boolean;
  rewardXp: number;
  href: string;
}

export interface TimeGreeting {
  greetingVi: string;
  promptVi: string;
}

export function getTimeGreeting(hour: number): TimeGreeting {
  if (hour >= 5 && hour < 12) {
    return {
      greetingVi: "Chào buổi sáng",
      promptVi: "Sẵn sàng cho buổi học hiệu quả hôm nay?",
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      greetingVi: "Chào buổi chiều",
      promptVi: "Duy trì nhịp học đều đặn mỗi ngày để tiến bộ bền vững.",
    };
  }
  return {
    greetingVi: "Chào buổi tối",
    promptVi: "Dành ít phút ôn tập để kiến thức hôm nay ghi nhớ lâu hơn.",
  };
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function inferRecordLanguage(idOrSlug: string | null | undefined): LanguageCode | null {
  if (!idOrSlug) return null;
  const lower = idOrSlug.toLowerCase();
  if (
    /(^|[_-])de([_-]|$)/.test(lower) ||
    lower.includes("goethe") ||
    lower.includes("telc") ||
    lower.includes("cefr") ||
    lower.includes("osd") ||
    lower.includes("testdaf")
  ) {
    return "de";
  }
  if (
    /(^|[_-])zh([_-]|$)/.test(lower) ||
    lower.includes("hsk") ||
    lower.includes("tocfl") ||
    lower.includes("pinyin")
  ) {
    return "zh";
  }
  return null;
}

export function matchesLanguageProgress(
  detail: LessonProgressDetail,
  language: LanguageCode,
  languageCourseIds: ReadonlySet<string>
): boolean {
  if (detail.courseId && languageCourseIds.has(detail.courseId)) {
    return true;
  }
  const inferred = inferRecordLanguage(detail.lessonSlug) ?? inferRecordLanguage(detail.lessonId);
  return inferred === language;
}

export function countLessonBlocksMeta(lesson: Lesson | null | undefined): {
  vocabCount: number;
  grammarCount: number;
} {
  if (!lesson?.blocks?.length) {
    return { vocabCount: 0, grammarCount: 0 };
  }
  const vocabBlocks = lesson.blocks.filter((b) => b.blockType === "vocabulary_spotlight");
  const vocabCount = vocabBlocks.reduce((acc, b) => {
    const words = Array.isArray(b.content?.words) ? (b.content.words as unknown[]) : [];
    return acc + words.length;
  }, 0);
  const grammarCount = lesson.blocks.filter((b) => b.blockType === "grammar_breakdown").length;
  return { vocabCount, grammarCount };
}

export interface ContinueLearningActiveTarget {
  kind: "resume" | "next" | "course_completed";
  lessonId: string;
  href: string;
  title: string;
  courseId: string | null;
  courseTitle: string;
  levelLabel: string;
  estimatedMinutes: number;
  vocabCount: number;
  grammarCount: number;
  lessonPercent: number | null;
  completedInCourse: number;
  totalInCourse: number;
  coursePercent: number;
  lastAccessedAt: string | null;
}

export interface ContinueLearningStarterPreview {
  lessonId: string;
  href: string;
  title: string;
  courseTitle: string;
  levelLabel: string;
  estimatedMinutes: number;
}

export interface ContinueLearningEmptyTarget {
  kind: "empty";
  coursesCount: number;
  recommendedStarter: ContinueLearningStarterPreview | null;
}

export type ContinueLearningTarget = ContinueLearningActiveTarget | ContinueLearningEmptyTarget;

export interface DirectLessonLookup {
  lesson: Lesson;
  course: Course | null;
  siblingLessons: Array<{ id: string; titleVi: string; orderIndex: number }>;
}

function getProgressRecencyMs(detail: LessonProgressDetail): number {
  const raw = detail.lastAccessedAt ?? detail.updatedAt ?? detail.completedAt;
  if (!raw) return 0;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Selects the most relevant lesson progress record for the active language so we know
 * which course or lesson detail needs to be hydrated from the catalog API.
 */
export function findMostRecentLanguageProgress(
  details: LessonProgressDetail[],
  language: LanguageCode,
  languageCourseIds: ReadonlySet<string>
): {
  inProgress: LessonProgressDetail | null;
  latestCompleted: LessonProgressDetail | null;
} {
  const scoped = details
    .filter((d) => matchesLanguageProgress(d, language, languageCourseIds))
    .sort((a, b) => getProgressRecencyMs(b) - getProgressRecencyMs(a));

  const inProgress =
    scoped.find((d) => !d.isCompleted && (d.completionPercent > 0 || d.status === "in_progress")) ??
    null;
  const latestCompleted = scoped.find((d) => d.isCompleted) ?? null;

  return { inProgress, latestCompleted };
}

/**
 * Computes the honest Continue Learning target strictly from persisted progress + real catalog.
 * - Never fabricates a fallback lesson ID when catalog or progress is missing.
 * - Distinguishes active in-progress/next lessons from empty state (no personal progress yet).
 */
export function selectContinueLearningTarget(params: {
  activeLanguage: LanguageCode;
  courses: Course[];
  activeCourseDetail: CourseDetail | null;
  lessonProgressDetails: LessonProgressDetail[];
  lessonProgressMap: Record<string, boolean>;
  directLesson?: DirectLessonLookup | null;
}): ContinueLearningTarget {
  const {
    activeLanguage,
    courses,
    activeCourseDetail,
    lessonProgressDetails,
    lessonProgressMap,
    directLesson = null,
  } = params;

  const languageCourseIds = new Set(courses.map((c) => c.id));
  const { inProgress, latestCompleted } = findMostRecentLanguageProgress(
    lessonProgressDetails,
    activeLanguage,
    languageCourseIds
  );

  const courseLessons = activeCourseDetail?.units.flatMap((u) => u.lessons ?? []) ?? [];
  const activeCourse = activeCourseDetail?.course ?? courses[0] ?? null;

  const isLessonCompleted = (lessonId: string): boolean => {
    if (lessonProgressMap[lessonId]) return true;
    return lessonProgressDetails.some(
      (d) => d.isCompleted && (d.lessonId === lessonId || d.lessonSlug === lessonId)
    );
  };

  // 1. Learner has a genuinely in-progress lesson in this language
  if (inProgress) {
    const matchedFromCourse = courseLessons.find(
      (l) => l.id === inProgress.lessonId || l.id === inProgress.lessonSlug
    );
    const resolvedLesson = matchedFromCourse ?? directLesson?.lesson ?? null;

    if (resolvedLesson) {
      const resolvedCourse = matchedFromCourse
        ? activeCourse
        : (directLesson?.course ??
          courses.find((c) => c.id === inProgress.courseId) ??
          activeCourse);
      const siblingIds = matchedFromCourse
        ? courseLessons.map((l) => l.id)
        : (directLesson?.siblingLessons?.map((s) => s.id) ?? courseLessons.map((l) => l.id));
      const completedInCourse = siblingIds.filter((id) => isLessonCompleted(id)).length;
      const totalInCourse = Math.max(
        siblingIds.length,
        resolvedCourse?.totalLessons ?? 0,
        completedInCourse
      );
      const { vocabCount, grammarCount } = countLessonBlocksMeta(resolvedLesson);

      return {
        kind: "resume",
        lessonId: resolvedLesson.id,
        href: `/lessons/${resolvedLesson.id}`,
        title: resolvedLesson.titleVi,
        courseId: resolvedCourse?.id ?? inProgress.courseId ?? null,
        courseTitle:
          resolvedCourse?.titleVi ??
          (activeLanguage === "de" ? "Khóa học Tiếng Đức" : "Khóa học Tiếng Trung"),
        levelLabel:
          resolvedLesson.levelCode ??
          resolvedCourse?.levelCode ??
          (activeLanguage === "de" ? "A1" : "HSK 1"),
        estimatedMinutes: resolvedLesson.estimatedMinutes ?? 10,
        vocabCount,
        grammarCount,
        lessonPercent: Math.min(100, Math.max(0, Math.round(inProgress.completionPercent))),
        completedInCourse,
        totalInCourse,
        coursePercent:
          totalInCourse > 0
            ? Math.min(100, Math.round((completedInCourse / totalInCourse) * 100))
            : 0,
        lastAccessedAt: inProgress.lastAccessedAt ?? inProgress.updatedAt,
      };
    }
  }

  // 2. Learner has completed at least 1 lesson in this language -> find next uncompleted lesson
  if (latestCompleted && courseLessons.length > 0 && activeCourse) {
    const completedInCourse = courseLessons.filter((l) => isLessonCompleted(l.id)).length;
    const totalInCourse = Math.max(courseLessons.length, activeCourse.totalLessons ?? 0);
    const nextUncompleted = courseLessons.find((l) => !isLessonCompleted(l.id));

    if (nextUncompleted) {
      const { vocabCount, grammarCount } = countLessonBlocksMeta(nextUncompleted);
      return {
        kind: "next",
        lessonId: nextUncompleted.id,
        href: `/lessons/${nextUncompleted.id}`,
        title: nextUncompleted.titleVi,
        courseId: activeCourse.id,
        courseTitle: activeCourse.titleVi,
        levelLabel:
          nextUncompleted.levelCode ??
          activeCourse.levelCode ??
          (activeLanguage === "de" ? "A1" : "HSK 1"),
        estimatedMinutes: nextUncompleted.estimatedMinutes ?? 10,
        vocabCount,
        grammarCount,
        lessonPercent: null,
        completedInCourse,
        totalInCourse,
        coursePercent:
          totalInCourse > 0
            ? Math.min(100, Math.round((completedInCourse / totalInCourse) * 100))
            : 0,
        lastAccessedAt: latestCompleted.completedAt ?? latestCompleted.updatedAt,
      };
    }

    // All lessons in this active course are completed
    const lastLesson = courseLessons[courseLessons.length - 1];
    const { vocabCount, grammarCount } = countLessonBlocksMeta(lastLesson);
    return {
      kind: "course_completed",
      lessonId: lastLesson.id,
      href: `/lessons/${lastLesson.id}`,
      title: lastLesson.titleVi,
      courseId: activeCourse.id,
      courseTitle: activeCourse.titleVi,
      levelLabel:
        lastLesson.levelCode ??
        activeCourse.levelCode ??
        (activeLanguage === "de" ? "A1" : "HSK 1"),
      estimatedMinutes: lastLesson.estimatedMinutes ?? 10,
      vocabCount,
      grammarCount,
      lessonPercent: 100,
      completedInCourse: totalInCourse,
      totalInCourse,
      coursePercent: 100,
      lastAccessedAt: latestCompleted.completedAt ?? latestCompleted.updatedAt,
    };
  }

  // 3. No personal lesson progress in this language yet -> honest empty state
  const firstLesson = courseLessons[0] ?? null;
  const recommendedStarter: ContinueLearningStarterPreview | null =
    firstLesson && activeCourse
      ? {
          lessonId: firstLesson.id,
          href: `/lessons/${firstLesson.id}`,
          title: firstLesson.titleVi,
          courseTitle: activeCourse.titleVi,
          levelLabel:
            firstLesson.levelCode ??
            activeCourse.levelCode ??
            (activeLanguage === "de" ? "A1" : "HSK 1"),
          estimatedMinutes: firstLesson.estimatedMinutes ?? 10,
        }
      : null;

  return {
    kind: "empty",
    coursesCount: courses.length,
    recommendedStarter,
  };
}

export interface DashboardOverviewStats {
  completedLessons: number;
  studiedWords: number;
  masteredWords: number;
  inProgressWords: number;
  dueWords: number;
  reviewedTodayCount: number;
  totalXp: number;
  streakDays: number;
  longestStreak: number;
  avgExamScore: number | null;
  examCount: number;
  activeCoursePercent: number | null;
  activeCourseLabel: string | null;
  hasAnyActivity: boolean;
}

export function computeDashboardStats(params: {
  activeLanguage: LanguageCode;
  summary: LearningSummaryResponse | null;
  srsQueue: VocabularyReview[];
  courses: Course[];
  continueTarget: ContinueLearningTarget | null;
  now?: Date;
}): DashboardOverviewStats {
  const { activeLanguage, summary, srsQueue, courses, continueTarget, now = new Date() } = params;
  const languageCourseIds = new Set(courses.map((c) => c.id));
  const todayKey = toLocalDateKey(now);

  const completedLessons = (summary?.lessonProgressDetails ?? []).filter(
    (d) => d.isCompleted && matchesLanguageProgress(d, activeLanguage, languageCourseIds)
  ).length;

  const langSrs = (summary?.srsReviews ?? []).filter((r) => {
    if (r.vocabulary?.languageCode) {
      return r.vocabulary.languageCode === activeLanguage;
    }
    return inferRecordLanguage(r.vocabularyId) === activeLanguage;
  });
  const langVocabIds = new Set(langSrs.map((r) => r.vocabularyId));

  const masteredWords = langSrs.filter((r) => r.status === "mastered").length;
  const inProgressWords = langSrs.filter(
    (r) => r.status === "learning" || r.status === "reviewing"
  ).length;

  const reviewedTodayCount = (summary?.srsHistory ?? []).filter((entry) => {
    const parsed = new Date(entry.reviewedAt);
    if (Number.isNaN(parsed.getTime())) return false;
    if (toLocalDateKey(parsed) !== todayKey) return false;
    if (entry.languageCode === "de" || entry.languageCode === "zh") {
      return entry.languageCode === activeLanguage;
    }
    const inferred =
      inferRecordLanguage(entry.vocabularySlug) ?? inferRecordLanguage(entry.vocabularyId);
    if (inferred) return inferred === activeLanguage;
    return langVocabIds.has(entry.vocabularyId);
  }).length;

  const gradedExams = (summary?.examResults ?? []).filter(
    (r) => r.languageCode === activeLanguage && r.gradingStatus !== "pending_review"
  );
  const avgExamScore =
    gradedExams.length > 0
      ? Math.round(gradedExams.reduce((sum, r) => sum + r.percentage, 0) / gradedExams.length)
      : null;

  const totalXp = summary?.totalXp ?? 0;
  const streakDays = summary?.streak?.currentStreak ?? 0;
  const longestStreak = summary?.streak?.longestStreak ?? 0;
  const dueWords = srsQueue.length;

  const activeCoursePercent =
    continueTarget && continueTarget.kind !== "empty" ? continueTarget.coursePercent : null;
  const activeCourseLabel =
    continueTarget && continueTarget.kind !== "empty"
      ? `${continueTarget.completedInCourse}/${continueTarget.totalInCourse} bài`
      : null;

  const hasAnyActivity =
    completedLessons > 0 ||
    langSrs.length > 0 ||
    dueWords > 0 ||
    totalXp > 0 ||
    streakDays > 0 ||
    gradedExams.length > 0;

  return {
    completedLessons,
    studiedWords: langSrs.length,
    masteredWords,
    inProgressWords,
    dueWords,
    reviewedTodayCount,
    totalXp,
    streakDays,
    longestStreak,
    avgExamScore,
    examCount: gradedExams.length,
    activeCoursePercent,
    activeCourseLabel,
    hasAnyActivity,
  };
}

export interface WeeklyActivityDay {
  dateKey: string;
  shortLabel: string;
  compactLabel: string;
  fullDateLabel: string;
  xp: number;
  activities: number;
  srsCount: number;
  isToday: boolean;
}

export interface WeeklyActivitySummary {
  days: WeeklyActivityDay[];
  totalXpWeek: number;
  totalActivitiesWeek: number;
  totalSrsWeek: number;
  activeDaysCount: number;
  maxDayXp: number;
  hasAnyActivity: boolean;
}

export function computeWeeklyActivity(
  summary: LearningSummaryResponse | null,
  now: Date = new Date()
): WeeklyActivitySummary {
  const txs = summary?.recentXpTransactions ?? [];
  const srsHistory = summary?.srsHistory ?? [];

  const days: WeeklyActivityDay[] = [];
  let totalXpWeek = 0;
  let totalActivitiesWeek = 0;
  let totalSrsWeek = 0;
  let activeDaysCount = 0;
  let maxDayXp = 0;

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const dateKey = toLocalDateKey(d);
    const shortLabel =
      i === 0
        ? "Hôm nay"
        : new Intl.DateTimeFormat("vi-VN", { weekday: "short" }).format(d);
    const weekdayIdx = d.getDay();
    const compactLabel =
      i === 0 ? "Nay" : weekdayIdx === 0 ? "CN" : `T${weekdayIdx + 1}`;
    const fullDateLabel = new Intl.DateTimeFormat("vi-VN", {
      weekday: "long",
      day: "numeric",
      month: "numeric",
    }).format(d);

    const dayTxs = txs.filter((tx) => {
      const parsed = new Date(tx.createdAt);
      return !Number.isNaN(parsed.getTime()) && toLocalDateKey(parsed) === dateKey;
    });
    const xp = dayTxs.reduce((sum, tx) => sum + tx.amount, 0);

    const daySrs = srsHistory.filter((entry) => {
      const parsed = new Date(entry.reviewedAt);
      return !Number.isNaN(parsed.getTime()) && toLocalDateKey(parsed) === dateKey;
    });

    const activities = dayTxs.length;
    const srsCount = daySrs.length;

    if (xp > 0 || activities > 0 || srsCount > 0) {
      activeDaysCount += 1;
    }
    totalXpWeek += xp;
    totalActivitiesWeek += activities;
    totalSrsWeek += srsCount;
    if (xp > maxDayXp) maxDayXp = xp;

    days.push({
      dateKey,
      shortLabel,
      compactLabel,
      fullDateLabel,
      xp,
      activities,
      srsCount,
      isToday: i === 0,
    });
  }

  return {
    days,
    totalXpWeek,
    totalActivitiesWeek,
    totalSrsWeek,
    activeDaysCount,
    maxDayXp,
    hasAnyActivity: activeDaysCount > 0,
  };
}

export function selectDailyVocabulary(
  vocabPool: VocabularyItem[],
  now: Date = new Date()
): VocabularyItem[] {
  if (vocabPool.length === 0) return [];
  const daySeed = Math.floor(now.getTime() / 86_400_000);
  const offset =
    vocabPool.length > 4 ? (daySeed * 3) % Math.max(1, vocabPool.length - 4) : 0;
  return vocabPool.slice(offset, offset + 4);
}

export interface GuidedMissionSummary {
  completedCount: number;
  skippedCount: number;
  resolvedCount: number;
  progressPercent: number;
  currentStep: GuidedStepKey | null;
  nextStep: GuidedStepKey | null;
  sessionState: "completed" | "in_progress" | "not_started";
}

export function computeGuidedMissionSummary(
  plan: TodayLearningPlanResponse | null
): GuidedMissionSummary {
  const session = plan?.session ?? null;
  if (!session) {
    return {
      completedCount: 0,
      skippedCount: 0,
      resolvedCount: 0,
      progressPercent: 0,
      currentStep: GUIDED_STEP_ORDER[0],
      nextStep: GUIDED_STEP_ORDER[1],
      sessionState: "not_started",
    };
  }

  const completedCount = GUIDED_STEP_ORDER.filter(
    (k) => session.steps[k]?.status === "completed"
  ).length;
  const skippedCount = GUIDED_STEP_ORDER.filter(
    (k) => session.steps[k]?.status === "skipped"
  ).length;
  const resolvedCount = completedCount + skippedCount;
  const progressPercent = Math.round((resolvedCount / GUIDED_STEP_ORDER.length) * 100);

  if (session.status === "completed") {
    return {
      completedCount,
      skippedCount,
      resolvedCount,
      progressPercent: 100,
      currentStep: null,
      nextStep: null,
      sessionState: "completed",
    };
  }

  const inProgressStep =
    GUIDED_STEP_ORDER.find((k) => session.steps[k]?.status === "in_progress") ?? null;
  const firstPendingStep =
    GUIDED_STEP_ORDER.find((k) => {
      const st = session.steps[k]?.status ?? "pending";
      return st === "pending";
    }) ?? null;

  const currentStep = inProgressStep ?? firstPendingStep;
  const currentIdx = currentStep ? GUIDED_STEP_ORDER.indexOf(currentStep) : -1;
  const nextStep =
    currentIdx >= 0
      ? (GUIDED_STEP_ORDER.slice(currentIdx + 1).find(
          (k) => (session.steps[k]?.status ?? "pending") === "pending"
        ) ?? null)
      : null;

  return {
    completedCount,
    skippedCount,
    resolvedCount,
    progressPercent,
    currentStep,
    nextStep,
    sessionState: resolvedCount > 0 || inProgressStep !== null ? "in_progress" : "not_started",
  };
}

export interface LanguageProgressBreakdown {
  languageCode: LanguageCode;
  completedLessons: number;
  inProgressLessons: number;
  studiedWords: number;
  masteredWords: number;
  hasAnyActivity: boolean;
}

/**
 * Computes strictly isolated per-language (DE vs ZH) progress stats from real persisted summary data.
 * German progress never increments Chinese progress and vice versa (ChMany 2.0 PRD §9 & §12).
 */
export function computeBilingualProgressBreakdown(
  summary: LearningSummaryResponse | null,
  courseIdsByLang?: Partial<Record<LanguageCode, ReadonlySet<string>>>
): Record<LanguageCode, LanguageProgressBreakdown> {
  const details = summary?.lessonProgressDetails ?? [];
  const reviews = summary?.srsReviews ?? [];

  const computeForLang = (lang: LanguageCode): LanguageProgressBreakdown => {
    const courseIds = courseIdsByLang?.[lang] ?? new Set<string>();
    const scopedDetails = details.filter((d) => matchesLanguageProgress(d, lang, courseIds));
    const completedLessons = scopedDetails.filter((d) => d.isCompleted).length;
    const inProgressLessons = scopedDetails.filter(
      (d) => !d.isCompleted && (d.completionPercent > 0 || d.status === "in_progress")
    ).length;

    const scopedReviews = reviews.filter((r) => {
      const reviewLang =
        r.vocabulary?.languageCode ?? inferRecordLanguage(r.vocabularyId);
      return reviewLang === lang;
    });
    const studiedWords = scopedReviews.length;
    const masteredWords = scopedReviews.filter((r) => r.status === "mastered").length;

    return {
      languageCode: lang,
      completedLessons,
      inProgressLessons,
      studiedWords,
      masteredWords,
      hasAnyActivity: completedLessons > 0 || inProgressLessons > 0 || studiedWords > 0,
    };
  };

  return {
    de: computeForLang("de"),
    zh: computeForLang("zh"),
  };
}
