import type { Course, CourseUnit, LanguageCode, Lesson } from "@/types";
import type { LessonProgressDetail } from "@/lib/db/persistence-errors";

export type CourseProgressState = "not_started" | "in_progress" | "completed";
export type CourseStatusFilter = "all" | "published" | "preview";
export type CourseProgressFilter = "all" | "in_progress" | "not_started" | "completed";
export type CourseLanguageFilter = "all" | LanguageCode;

export interface CourseExplorerItem {
  course: Course;
  units: CourseUnit[];
  lessons: Lesson[];
  modulesCount: number;
  totalLessonsCount: number;
  publishedLessonsCount: number;
  previewLessonsCount: number;
  accessibleLessonsCount: number;
  estimatedTotalMinutes: number;
  frameworkLabel: string;
  completedLessonsCount: number;
  inProgressLessonsCount: number;
  progressPercent: number;
  progressState: CourseProgressState;
  nextLesson: {
    id: string;
    titleVi: string;
    isResumed: boolean;
    completionPercent: number;
  } | null;
  lastActivityAtMs: number;
}

export interface CourseDetailLessonView {
  lesson: Lesson;
  orderNumber: number;
  isCompleted: boolean;
  isInProgress: boolean;
  completionPercent: number;
  isRecommendedNext: boolean;
  lastAccessedAt: string | null;
}

export interface CourseDetailUnitView {
  unit: CourseUnit;
  lessons: CourseDetailLessonView[];
  completedCount: number;
  inProgressCount: number;
  totalCount: number;
  estimatedMinutes: number;
}

export interface CourseDetailSummary {
  units: CourseDetailUnitView[];
  totalLessons: number;
  completedCount: number;
  inProgressCount: number;
  remainingCount: number;
  coursePercent: number;
  estimatedTotalMinutes: number;
  frameworkLabel: string;
  primaryAction: {
    kind: "resume" | "next" | "start" | "review";
    lessonId: string;
    lessonTitle: string;
    href: string;
    completionPercent: number;
  } | null;
}

export function getFrameworkLabelVi(frameworkId?: string): string {
  switch (frameworkId) {
    case "cefr":
      return "Khung chuẩn CEFR";
    case "hsk_3_0":
      return "HSK 3.0 (Đề cương mới)";
    case "tocfl":
      return "TOCFL (Đài Loan)";
    case "hsk_legacy":
      return "HSK 2.0 (Truyền thống)";
    default:
      return "Chương trình tiêu chuẩn";
  }
}

function getDetailTimestampMs(detail?: LessonProgressDetail | null): number {
  if (!detail) return 0;
  const raw = detail.lastAccessedAt ?? detail.updatedAt ?? detail.completedAt;
  if (!raw) return 0;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function indexLessonProgressDetails(
  details: LessonProgressDetail[]
): Map<string, LessonProgressDetail> {
  const map = new Map<string, LessonProgressDetail>();
  for (const d of details) {
    map.set(d.lessonId, d);
    if (d.lessonSlug) {
      map.set(d.lessonSlug, d);
    }
  }
  return map;
}

/**
 * Combines real catalog structure (courses, units, lessons) with real persisted learner progress.
 * - Filters out `draft` and `rejected` courses (never shown to learners).
 * - Never fabricates progress when `progressDetails` is empty (guest or brand-new learner).
 */
export function buildCourseExplorerItems(params: {
  courses: Course[];
  units: CourseUnit[];
  lessons: Lesson[];
  progressDetails: LessonProgressDetail[];
}): CourseExplorerItem[] {
  const { courses, units, lessons, progressDetails } = params;
  const progressMap = indexLessonProgressDetails(progressDetails);

  return courses
    .filter((c) => c.editorialStatus !== "draft" && c.editorialStatus !== "rejected")
    .map((course) => {
      const courseUnits = units
        .filter((u) => u.courseId === course.id)
        .sort((a, b) => a.orderIndex - b.orderIndex);
      const unitOrderById = new Map(courseUnits.map((u, idx) => [u.id, idx]));

      const courseLessons = lessons
        .filter((l) => unitOrderById.has(l.unitId))
        .sort((a, b) => {
          const ua = unitOrderById.get(a.unitId) ?? 0;
          const ub = unitOrderById.get(b.unitId) ?? 0;
          if (ua !== ub) return ua - ub;
          return a.orderIndex - b.orderIndex;
        });

      const publishedLessons = courseLessons.filter((l) => l.isPublished);
      const previewLessons = courseLessons.filter(
        (l) => !l.isPublished && (l.editorialStatus === "needs_human_review" || !l.editorialStatus)
      );
      const accessibleLessons = course.isPublished ? publishedLessons : previewLessons;
      const estimatedTotalMinutes = accessibleLessons.reduce(
        (sum, l) => sum + (Number.isFinite(l.estimatedMinutes) ? l.estimatedMinutes : 0),
        0
      );

      let completedLessonsCount = 0;
      let inProgressLessonsCount = 0;
      let mostRecentInProgress: { lesson: Lesson; detail: LessonProgressDetail; ts: number } | null =
        null;
      let lastActivityAtMs = 0;

      for (const lesson of accessibleLessons) {
        const detail = progressMap.get(lesson.id);
        if (!detail) continue;
        const ts = getDetailTimestampMs(detail);
        if (ts > lastActivityAtMs) lastActivityAtMs = ts;

        if (detail.isCompleted) {
          completedLessonsCount += 1;
        } else if (detail.completionPercent > 0 || detail.status === "in_progress") {
          inProgressLessonsCount += 1;
          if (!mostRecentInProgress || ts > mostRecentInProgress.ts) {
            mostRecentInProgress = { lesson, detail, ts };
          }
        }
      }

      const denominator = accessibleLessons.length || course.totalLessons || 0;
      const progressPercent =
        denominator > 0
          ? Math.min(100, Math.round((completedLessonsCount / denominator) * 100))
          : 0;

      let progressState: CourseProgressState = "not_started";
      if (denominator > 0 && completedLessonsCount >= denominator) {
        progressState = "completed";
      } else if (completedLessonsCount > 0 || inProgressLessonsCount > 0) {
        progressState = "in_progress";
      }

      let nextLesson: CourseExplorerItem["nextLesson"] = null;
      if (mostRecentInProgress) {
        nextLesson = {
          id: mostRecentInProgress.lesson.id,
          titleVi: mostRecentInProgress.lesson.titleVi,
          isResumed: true,
          completionPercent: Math.min(
            100,
            Math.max(0, Math.round(mostRecentInProgress.detail.completionPercent))
          ),
        };
      } else {
        const firstUncompleted = accessibleLessons.find((l) => !progressMap.get(l.id)?.isCompleted);
        const fallbackFirst = firstUncompleted ?? accessibleLessons[0] ?? null;
        if (fallbackFirst) {
          nextLesson = {
            id: fallbackFirst.id,
            titleVi: fallbackFirst.titleVi,
            isResumed: false,
            completionPercent: progressMap.get(fallbackFirst.id)?.isCompleted ? 100 : 0,
          };
        }
      }

      return {
        course,
        units: courseUnits,
        lessons: accessibleLessons,
        modulesCount: courseUnits.length,
        totalLessonsCount: courseLessons.length,
        publishedLessonsCount: publishedLessons.length,
        previewLessonsCount: previewLessons.length,
        accessibleLessonsCount: accessibleLessons.length,
        estimatedTotalMinutes,
        frameworkLabel: getFrameworkLabelVi(course.frameworkId),
        completedLessonsCount,
        inProgressLessonsCount,
        progressPercent,
        progressState,
        nextLesson,
        lastActivityAtMs,
      };
    });
}

export interface CourseFilterCriteria {
  language: CourseLanguageFilter;
  framework: string;
  level: string;
  status: CourseStatusFilter;
  progress: CourseProgressFilter;
  searchTerm: string;
}

export function extractAvailableLevels(
  items: CourseExplorerItem[],
  language: CourseLanguageFilter,
  framework: string
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const item of items) {
    if (language !== "all" && item.course.languageCode !== language) continue;
    if (framework !== "all" && item.course.frameworkId !== framework) continue;
    const code = item.course.levelCode?.trim();
    if (code && !seen.has(code)) {
      seen.add(code);
      ordered.push(code);
    }
  }

  return ordered;
}

export function filterCourseExplorerItems(
  items: CourseExplorerItem[],
  criteria: CourseFilterCriteria
): CourseExplorerItem[] {
  const q = criteria.searchTerm.toLowerCase().trim();

  return items.filter((item) => {
    const { course } = item;

    if (criteria.language !== "all" && course.languageCode !== criteria.language) return false;
    if (criteria.framework !== "all" && course.frameworkId !== criteria.framework) return false;

    if (criteria.level !== "all") {
      const target = criteria.level.toLowerCase();
      const code = (course.levelCode || "").toLowerCase();
      const lid = (course.levelId || "").toLowerCase();
      if (code !== target && !code.includes(target) && !lid.includes(target)) return false;
    }

    if (criteria.status === "published" && !course.isPublished) return false;
    if (criteria.status === "preview" && course.isPublished) return false;

    if (criteria.progress !== "all" && item.progressState !== criteria.progress) return false;

    if (q) {
      const matchesTitle = course.titleVi.toLowerCase().includes(q);
      const matchesDesc = course.descriptionVi.toLowerCase().includes(q);
      const matchesLvl = (course.levelCode || "").toLowerCase().includes(q);
      const matchesFw = item.frameworkLabel.toLowerCase().includes(q);
      if (!matchesTitle && !matchesDesc && !matchesLvl && !matchesFw) return false;
    }

    return true;
  });
}

export function computeScopedCatalogCounts(
  items: CourseExplorerItem[],
  language: CourseLanguageFilter
): {
  totalCount: number;
  publishedCount: number;
  previewCount: number;
  inProgressCount: number;
  completedCount: number;
} {
  const scoped =
    language === "all" ? items : items.filter((i) => i.course.languageCode === language);

  return {
    totalCount: scoped.length,
    publishedCount: scoped.filter((i) => i.course.isPublished).length,
    previewCount: scoped.filter((i) => !i.course.isPublished).length,
    inProgressCount: scoped.filter((i) => i.progressState === "in_progress").length,
    completedCount: scoped.filter((i) => i.progressState === "completed").length,
  };
}

export function findMostRecentActiveCourse(
  items: CourseExplorerItem[],
  language: CourseLanguageFilter
): CourseExplorerItem | null {
  return findActiveInProgressCourses(items, language, 1)[0] ?? null;
}

/**
 * Returns real in-progress courses sorted by most recent activity (supports up to 2 bilingual tracks).
 */
export function findActiveInProgressCourses(
  items: CourseExplorerItem[],
  language: CourseLanguageFilter,
  maxCount = 2
): CourseExplorerItem[] {
  const candidates = items.filter(
    (item) =>
      item.progressState === "in_progress" &&
      item.nextLesson !== null &&
      (language === "all" || item.course.languageCode === language)
  );
  if (candidates.length === 0) return [];
  const sorted = [...candidates].sort((a, b) => b.lastActivityAtMs - a.lastActivityAtMs);

  // When viewing all languages, prefer representing both German and Chinese if both have active progress
  if (language === "all" && maxCount >= 2) {
    const picked: CourseExplorerItem[] = [];
    const seenLangs = new Set<LanguageCode>();
    for (const item of sorted) {
      if (!seenLangs.has(item.course.languageCode)) {
        picked.push(item);
        seenLangs.add(item.course.languageCode);
        if (picked.length >= maxCount) return picked;
      }
    }
    for (const item of sorted) {
      if (!picked.includes(item)) {
        picked.push(item);
        if (picked.length >= maxCount) break;
      }
    }
    return picked;
  }

  return sorted.slice(0, maxCount);
}

/**
 * Deterministically recommends the best next published course for a language based on
 * the learner's active enrollment (framework + level) and current progress.
 */
export function findRecommendedCourseForLanguage(
  items: CourseExplorerItem[],
  params: {
    languageCode: LanguageCode;
    targetFramework?: string | null;
    levelHint?: string | null;
  }
): CourseExplorerItem | null {
  const published = items.filter(
    (item) =>
      item.course.languageCode === params.languageCode &&
      item.course.isPublished &&
      item.nextLesson !== null
  );
  if (published.length === 0) return null;

  // 1. Active in-progress course takes highest priority
  const active = findMostRecentActiveCourse(published, params.languageCode);
  if (active) return active;

  const fw = params.targetFramework?.trim().toLowerCase() ?? "";
  const lv = params.levelHint?.trim().toLowerCase() ?? "";

  const matchesFw = (item: CourseExplorerItem) =>
    Boolean(fw) && (item.course.frameworkId ?? "").toLowerCase() === fw;
  const matchesLv = (item: CourseExplorerItem) =>
    Boolean(lv) &&
    ((item.course.levelCode ?? "").toLowerCase().includes(lv) ||
      lv.includes((item.course.levelCode ?? "").toLowerCase()));

  const notCompleted = published.filter((i) => i.progressState !== "completed");
  const pool = notCompleted.length > 0 ? notCompleted : published;

  if (fw && lv) {
    const exact = pool.find((i) => matchesFw(i) && matchesLv(i));
    if (exact) return exact;
  }
  if (lv) {
    const byLv = pool.find((i) => matchesLv(i));
    if (byLv) return byLv;
  }
  if (fw) {
    const byFw = pool.find((i) => matchesFw(i));
    if (byFw) return byFw;
  }
  return pool[0];
}

/**
 * Computes unit-by-unit and lesson-by-lesson real progress + primary hero CTA for `/courses/[courseId]`.
 */
export function buildCourseDetailSummary(params: {
  course: Course;
  units: CourseUnit[];
  progressDetails: LessonProgressDetail[];
}): CourseDetailSummary {
  const { course, units, progressDetails } = params;
  const progressMap = indexLessonProgressDetails(progressDetails);
  const sortedUnits = [...units].sort((a, b) => a.orderIndex - b.orderIndex);

  const flatLessons: Array<{ lesson: Lesson; detail?: LessonProgressDetail }> = [];
  for (const unit of sortedUnits) {
    const unitLessons = [...(unit.lessons ?? [])].sort((a, b) => a.orderIndex - b.orderIndex);
    for (const lesson of unitLessons) {
      flatLessons.push({ lesson, detail: progressMap.get(lesson.id) });
    }
  }

  // Pick exact primary action: most recent in-progress -> first uncompleted -> review first if all done -> start first
  const inProgressEntries = flatLessons
    .filter(
      ({ detail }) =>
        detail && !detail.isCompleted && (detail.completionPercent > 0 || detail.status === "in_progress")
    )
    .sort((a, b) => getDetailTimestampMs(b.detail) - getDetailTimestampMs(a.detail));

  const firstUncompleted = flatLessons.find(({ detail }) => !detail?.isCompleted) ?? null;
  const completedTotal = flatLessons.filter(({ detail }) => Boolean(detail?.isCompleted)).length;
  const inProgressTotal = inProgressEntries.length;
  const totalLessons = flatLessons.length || course.totalLessons || 0;

  let primaryAction: CourseDetailSummary["primaryAction"] = null;
  let recommendedLessonId: string | null = null;

  if (inProgressEntries.length > 0) {
    const target = inProgressEntries[0];
    recommendedLessonId = target.lesson.id;
    primaryAction = {
      kind: "resume",
      lessonId: target.lesson.id,
      lessonTitle: target.lesson.titleVi,
      href: `/lessons/${target.lesson.id}`,
      completionPercent: Math.min(100, Math.max(0, Math.round(target.detail?.completionPercent ?? 0))),
    };
  } else if (firstUncompleted) {
    recommendedLessonId = firstUncompleted.lesson.id;
    primaryAction = {
      kind: completedTotal > 0 ? "next" : "start",
      lessonId: firstUncompleted.lesson.id,
      lessonTitle: firstUncompleted.lesson.titleVi,
      href: `/lessons/${firstUncompleted.lesson.id}`,
      completionPercent: 0,
    };
  } else if (flatLessons.length > 0) {
    const first = flatLessons[0];
    primaryAction = {
      kind: "review",
      lessonId: first.lesson.id,
      lessonTitle: first.lesson.titleVi,
      href: `/lessons/${first.lesson.id}`,
      completionPercent: 100,
    };
  }

  let estimatedTotalMinutes = 0;

  const unitViews: CourseDetailUnitView[] = sortedUnits.map((unit) => {
    const unitLessons = [...(unit.lessons ?? [])].sort((a, b) => a.orderIndex - b.orderIndex);
    let unitCompleted = 0;
    let unitInProgress = 0;
    let unitMinutes = 0;

    const lessonViews: CourseDetailLessonView[] = unitLessons.map((lesson, idx) => {
      const detail = progressMap.get(lesson.id);
      const isCompleted = Boolean(detail?.isCompleted);
      const isInProgress = Boolean(
        detail && !isCompleted && (detail.completionPercent > 0 || detail.status === "in_progress")
      );
      const completionPercent = isCompleted
        ? 100
        : isInProgress
          ? Math.min(100, Math.max(0, Math.round(detail?.completionPercent ?? 0)))
          : 0;
      const mins = Number.isFinite(lesson.estimatedMinutes) ? lesson.estimatedMinutes : 0;

      if (isCompleted) unitCompleted += 1;
      if (isInProgress) unitInProgress += 1;
      unitMinutes += mins;

      return {
        lesson,
        orderNumber: idx + 1,
        isCompleted,
        isInProgress,
        completionPercent,
        isRecommendedNext: recommendedLessonId === lesson.id,
        lastAccessedAt: detail?.lastAccessedAt ?? detail?.updatedAt ?? null,
      };
    });

    estimatedTotalMinutes += unitMinutes;

    return {
      unit,
      lessons: lessonViews,
      completedCount: unitCompleted,
      inProgressCount: unitInProgress,
      totalCount: lessonViews.length,
      estimatedMinutes: unitMinutes,
    };
  });

  const coursePercent =
    totalLessons > 0 ? Math.min(100, Math.round((completedTotal / totalLessons) * 100)) : 0;

  return {
    units: unitViews,
    totalLessons,
    completedCount: completedTotal,
    inProgressCount: inProgressTotal,
    remainingCount: Math.max(0, totalLessons - completedTotal - inProgressTotal),
    coursePercent,
    estimatedTotalMinutes,
    frameworkLabel: getFrameworkLabelVi(course.frameworkId),
    primaryAction,
  };
}
