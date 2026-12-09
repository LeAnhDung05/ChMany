import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { Course, CourseUnit, Lesson } from "@/types";
import type { LessonProgressDetail } from "@/lib/db/persistence-errors";
import {
  buildCourseDetailSummary,
  buildCourseExplorerItems,
  computeScopedCatalogCounts,
  extractAvailableLevels,
  filterCourseExplorerItems,
  findActiveInProgressCourses,
  findMostRecentActiveCourse,
  findRecommendedCourseForLanguage,
} from "@/lib/courses/course-explorer-selectors";

const sampleCourses: Course[] = [
  {
    id: "course_de_a1",
    levelId: "lvl_de_a1",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Tiếng Đức A1.1",
    descriptionVi: "Giao tiếp nền tảng",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 2,
  },
  {
    id: "course_de_b1_pro",
    levelId: "lvl_de_b1",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B1",
    titleVi: "Tiếng Đức B1 Chuyên sâu",
    descriptionVi: "Luyện thi Goethe B1",
    orderIndex: 2,
    isPublished: true,
    isPro: true,
    totalLessons: 1,
  },
  {
    id: "course_zh_hsk1",
    levelId: "lvl_zh_hsk1",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 1",
    titleVi: "Tiếng Trung HSK 1",
    descriptionVi: "Khởi đầu Hán ngữ",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 2,
  },
  {
    id: "course_zh_draft",
    levelId: "lvl_zh_hsk3",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "3",
    titleVi: "Bản nháp ẩn",
    descriptionVi: "Không được hiển thị cho học viên",
    orderIndex: 3,
    isPublished: false,
    editorialStatus: "draft",
  },
];

const sampleUnits: CourseUnit[] = [
  { id: "u_de_1", courseId: "course_de_a1", titleVi: "Chương 1", orderIndex: 1 },
  { id: "u_de_b1", courseId: "course_de_b1_pro", titleVi: "Chương B1", orderIndex: 1 },
  { id: "u_zh_1", courseId: "course_zh_hsk1", titleVi: "Chương 1 HSK", orderIndex: 1 },
];

const sampleLessons: Lesson[] = [
  {
    id: "l_de_1",
    unitId: "u_de_1",
    languageCode: "de",
    titleVi: "Bài 1: Hallo",
    estimatedMinutes: 10,
    orderIndex: 1,
    isPublished: true,
  },
  {
    id: "l_de_2",
    unitId: "u_de_1",
    languageCode: "de",
    titleVi: "Bài 2: Quán từ",
    estimatedMinutes: 15,
    orderIndex: 2,
    isPublished: true,
  },
  {
    id: "l_de_b1_1",
    unitId: "u_de_b1",
    languageCode: "de",
    titleVi: "Bài 1 B1: Thảo luận",
    estimatedMinutes: 20,
    orderIndex: 1,
    isPublished: true,
  },
  {
    id: "l_zh_1",
    unitId: "u_zh_1",
    languageCode: "zh",
    titleVi: "Bài 1: Pinyin",
    estimatedMinutes: 12,
    orderIndex: 1,
    isPublished: true,
  },
  {
    id: "l_zh_2",
    unitId: "u_zh_1",
    languageCode: "zh",
    titleVi: "Bài 2: Thanh điệu",
    estimatedMinutes: 14,
    orderIndex: 2,
    isPublished: true,
  },
];

function makeProgress(overrides: Partial<LessonProgressDetail>): LessonProgressDetail {
  return {
    lessonId: "l_de_1",
    lessonSlug: "l_de_1",
    courseId: "course_de_a1",
    isCompleted: false,
    status: "in_progress",
    completionPercent: 50,
    lastBlockIndex: 1,
    notesText: null,
    completedAt: null,
    lastAccessedAt: "2026-12-07T10:00:00Z",
    updatedAt: "2026-12-07T10:00:00Z",
    ...overrides,
  };
}

describe("ChMany Course Explorer 2.0 selectors & integrity", () => {
  it("excludes draft/rejected courses and computes real duration & progress accurately", () => {
    const items = buildCourseExplorerItems({
      courses: sampleCourses,
      units: sampleUnits,
      lessons: sampleLessons,
      progressDetails: [
        makeProgress({
          lessonId: "l_de_1",
          lessonSlug: "l_de_1",
          isCompleted: true,
          status: "completed",
          completionPercent: 100,
          completedAt: "2026-12-06T09:00:00Z",
        }),
        makeProgress({
          lessonId: "l_de_2",
          lessonSlug: "l_de_2",
          isCompleted: false,
          status: "in_progress",
          completionPercent: 60,
          lastAccessedAt: "2026-12-07T12:00:00Z",
        }),
      ],
    });

    expect(items.map((i) => i.course.id)).toEqual([
      "course_de_a1",
      "course_de_b1_pro",
      "course_zh_hsk1",
    ]);

    const deA1 = items.find((i) => i.course.id === "course_de_a1")!;
    expect(deA1.estimatedTotalMinutes).toBe(25);
    expect(deA1.completedLessonsCount).toBe(1);
    expect(deA1.inProgressLessonsCount).toBe(1);
    expect(deA1.progressPercent).toBe(50);
    expect(deA1.progressState).toBe("in_progress");
    expect(deA1.nextLesson?.id).toBe("l_de_2");
    expect(deA1.nextLesson?.isResumed).toBe(true);
    expect(deA1.nextLesson?.completionPercent).toBe(60);

    const zhHsk1 = items.find((i) => i.course.id === "course_zh_hsk1")!;
    expect(zhHsk1.progressState).toBe("not_started");
    expect(zhHsk1.completedLessonsCount).toBe(0);
    expect(zhHsk1.estimatedTotalMinutes).toBe(26);
  });

  it("extracts dynamic levels and scopes counts strictly by active language", () => {
    const items = buildCourseExplorerItems({
      courses: sampleCourses,
      units: sampleUnits,
      lessons: sampleLessons,
      progressDetails: [],
    });

    expect(extractAvailableLevels(items, "de", "all")).toEqual(["A1", "B1"]);
    expect(extractAvailableLevels(items, "zh", "all")).toEqual(["HSK 1"]);

    const deCounts = computeScopedCatalogCounts(items, "de");
    expect(deCounts.totalCount).toBe(2);
    expect(deCounts.publishedCount).toBe(2);

    const zhCounts = computeScopedCatalogCounts(items, "zh");
    expect(zhCounts.totalCount).toBe(1);
  });

  it("filters by language, level, progress state, and search keyword without mixing DE/ZH", () => {
    const items = buildCourseExplorerItems({
      courses: sampleCourses,
      units: sampleUnits,
      lessons: sampleLessons,
      progressDetails: [
        makeProgress({
          lessonId: "l_de_1",
          isCompleted: true,
          status: "completed",
          completionPercent: 100,
        }),
      ],
    });

    const filteredDeA1 = filterCourseExplorerItems(items, {
      language: "de",
      framework: "all",
      level: "A1",
      status: "all",
      progress: "in_progress",
      searchTerm: "giao tiếp",
    });
    expect(filteredDeA1).toHaveLength(1);
    expect(filteredDeA1[0].course.id).toBe("course_de_a1");

    const activeDe = findMostRecentActiveCourse(items, "de");
    expect(activeDe?.course.id).toBe("course_de_a1");
    expect(findMostRecentActiveCourse(items, "zh")).toBeNull();
  });

  it("computes Course Detail summary with in-progress resume action and unit metrics", () => {
    const summary = buildCourseDetailSummary({
      course: sampleCourses[0],
      units: [{ ...sampleUnits[0], lessons: sampleLessons.slice(0, 2) }],
      progressDetails: [
        makeProgress({
          lessonId: "l_de_1",
          lessonSlug: "l_de_1",
          isCompleted: true,
          status: "completed",
          completionPercent: 100,
        }),
        makeProgress({
          lessonId: "l_de_2",
          lessonSlug: "l_de_2",
          isCompleted: false,
          status: "in_progress",
          completionPercent: 75,
        }),
      ],
    });

    expect(summary.totalLessons).toBe(2);
    expect(summary.completedCount).toBe(1);
    expect(summary.inProgressCount).toBe(1);
    expect(summary.coursePercent).toBe(50);
    expect(summary.estimatedTotalMinutes).toBe(25);
    expect(summary.primaryAction?.kind).toBe("resume");
    expect(summary.primaryAction?.lessonId).toBe("l_de_2");
    expect(summary.primaryAction?.completionPercent).toBe(75);
    expect(summary.units[0].lessons[1].isRecommendedNext).toBe(true);
    expect(summary.units[0].lessons[1].isInProgress).toBe(true);
  });

  it("enforces zero server-only repository imports and zero placeholder href='#' in Course Explorer 2.0", () => {
    const courseComponentsDir = path.resolve(process.cwd(), "src/components/courses");
    const files = fs
      .readdirSync(courseComponentsDir)
      .filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"))
      .map((f) => path.join(courseComponentsDir, f));
    files.push(
      path.resolve(process.cwd(), "src/app/(student)/courses/page.tsx"),
      path.resolve(process.cwd(), "src/app/(student)/courses/[courseId]/page.tsx"),
      path.resolve(process.cwd(), "src/hooks/use-course-explorer.ts"),
      path.resolve(process.cwd(), "src/hooks/use-course-detail.ts"),
      path.resolve(process.cwd(), "src/lib/courses/course-explorer-selectors.ts")
    );

    const forbidden = ["@/lib/db/repository", "@/lib/db/seed-data", 'href="#"'];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      for (const bad of forbidden) {
        expect(content, `${file} must not contain ${bad}`).not.toContain(bad);
      }
    }
  });

  it("returns up to 2 active bilingual in-progress courses and recommends course matching enrollment level", () => {
    const items = buildCourseExplorerItems({
      courses: sampleCourses,
      units: sampleUnits,
      lessons: sampleLessons,
      progressDetails: [
        makeProgress({
          lessonId: "l_de_1",
          lessonSlug: "l_de_1",
          isCompleted: false,
          status: "in_progress",
          completionPercent: 40,
          lastAccessedAt: "2026-12-09T10:00:00Z",
        }),
        makeProgress({
          lessonId: "l_zh_1",
          lessonSlug: "l_zh_1",
          isCompleted: false,
          status: "in_progress",
          completionPercent: 30,
          lastAccessedAt: "2026-12-08T10:00:00Z",
        }),
      ],
    });

    const bothActive = findActiveInProgressCourses(items, "all", 2);
    expect(bothActive.map((i) => i.course.languageCode)).toEqual(["de", "zh"]);

    const recB1 = findRecommendedCourseForLanguage(
      buildCourseExplorerItems({
        courses: sampleCourses,
        units: sampleUnits,
        lessons: sampleLessons,
        progressDetails: [],
      }),
      { languageCode: "de", targetFramework: "cefr", levelHint: "B1" }
    );
    expect(recB1?.course.id).toBe("course_de_b1_pro");
  });
});
