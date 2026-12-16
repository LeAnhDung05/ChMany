import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { Course, Lesson, TodayLearningPlanResponse, VocabularyReview } from "@/types";
import type { LearningSummaryResponse } from "@/lib/db/browser-learning-client";
import type { LessonProgressDetail } from "@/lib/db/persistence-errors";
import {
  computeBilingualProgressBreakdown,
  computeDashboardStats,
  computeGuidedMissionSummary,
  computeWeeklyActivity,
  getTimeGreeting,
  selectContinueLearningTarget,
  toLocalDateKey,
} from "@/lib/dashboard/dashboard-selectors";

function makeCourse(overrides: Partial<Course> = {}): Course {
  return {
    id: "course_de_a1",
    levelId: "lvl_de_a1",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Tiếng Đức A1.1 - Khởi đầu",
    descriptionVi: "Khóa nền tảng",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 3,
    ...overrides,
  };
}

function makeLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: "lesson_de_01",
    unitId: "unit_de_01",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Bài 1: Chào hỏi cơ bản",
    estimatedMinutes: 12,
    orderIndex: 1,
    isPublished: true,
    blocks: [
      {
        id: "blk_1",
        lessonId: "lesson_de_01",
        blockType: "vocabulary_spotlight",
        orderIndex: 1,
        content: { words: [{ word: "Hallo" }, { word: "Tschüss" }] },
      },
      {
        id: "blk_2",
        lessonId: "lesson_de_01",
        blockType: "grammar_breakdown",
        orderIndex: 2,
        content: {},
      },
    ],
    ...overrides,
  };
}

function makeProgressDetail(overrides: Partial<LessonProgressDetail> = {}): LessonProgressDetail {
  return {
    lessonId: "lesson_de_01",
    lessonSlug: "lesson_de_01",
    courseId: "course_de_a1",
    isCompleted: false,
    status: "in_progress",
    completionPercent: 45,
    lastBlockIndex: 1,
    notesText: null,
    completedAt: null,
    lastAccessedAt: "2026-12-07T10:00:00Z",
    updatedAt: "2026-12-07T10:00:00Z",
    ...overrides,
  };
}

function makeEmptySummary(): LearningSummaryResponse {
  return {
    userId: "user-1",
    totalXp: 0,
    streak: { userId: "user-1", currentStreak: 0, longestStreak: 0, lastActiveDate: "" },
    lessonProgress: {},
    lessonProgressDetails: [],
    srsReviews: [],
    srsHistory: [],
    bookmarks: [],
    examResults: [],
    examAttempts: [],
    recentXpTransactions: [],
    persistenceMode: "supabase",
  };
}

describe("ChMany Dashboard 2.0 domain selectors & integrity", () => {
  describe("Time-of-day greetings", () => {
    it("returns morning, afternoon, and evening greetings in Vietnamese", () => {
      expect(getTimeGreeting(8).greetingVi).toBe("Chào buổi sáng");
      expect(getTimeGreeting(14).greetingVi).toBe("Chào buổi chiều");
      expect(getTimeGreeting(21).greetingVi).toBe("Chào buổi tối");
    });
  });

  describe("Continue Learning honesty & DE/ZH isolation", () => {
    it("returns honest empty state (never a fake hardcoded lesson ID) when user has no progress", () => {
      const course = makeCourse();
      const lesson1 = makeLesson();
      const target = selectContinueLearningTarget({
        activeLanguage: "de",
        courses: [course],
        activeCourseDetail: {
          course,
          units: [{ id: "u1", courseId: course.id, titleVi: "Unit 1", orderIndex: 1, lessons: [lesson1] }],
        },
        lessonProgressDetails: [],
        lessonProgressMap: {},
      });

      expect(target.kind).toBe("empty");
      if (target.kind === "empty") {
        expect(target.coursesCount).toBe(1);
        expect(target.recommendedStarter?.lessonId).toBe("lesson_de_01");
      }
    });

    it("returns empty with null recommendedStarter when catalog is also empty", () => {
      const target = selectContinueLearningTarget({
        activeLanguage: "zh",
        courses: [],
        activeCourseDetail: null,
        lessonProgressDetails: [],
        lessonProgressMap: {},
      });

      expect(target).toEqual({
        kind: "empty",
        coursesCount: 0,
        recommendedStarter: null,
      });
    });

    it("resumes the most recently accessed in-progress lesson and isolates DE from ZH", () => {
      const deCourse = makeCourse();
      const l1 = makeLesson({ id: "lesson_de_01", titleVi: "Bài 1: Chào hỏi" });
      const l2 = makeLesson({ id: "lesson_de_02", titleVi: "Bài 2: Gia đình", orderIndex: 2 });

      const target = selectContinueLearningTarget({
        activeLanguage: "de",
        courses: [deCourse],
        activeCourseDetail: {
          course: deCourse,
          units: [{ id: "u1", courseId: deCourse.id, titleVi: "Unit 1", orderIndex: 1, lessons: [l1, l2] }],
        },
        lessonProgressDetails: [
          makeProgressDetail({
            lessonId: "lesson_zh_01",
            lessonSlug: "lesson_zh_01",
            courseId: "course_zh_hsk1",
            completionPercent: 80,
            lastAccessedAt: "2026-12-07T12:00:00Z",
          }),
          makeProgressDetail({
            lessonId: "lesson_de_01",
            lessonSlug: "lesson_de_01",
            isCompleted: true,
            status: "completed",
            completionPercent: 100,
            completedAt: "2026-12-06T09:00:00Z",
          }),
          makeProgressDetail({
            lessonId: "lesson_de_02",
            lessonSlug: "lesson_de_02",
            completionPercent: 55,
            lastAccessedAt: "2026-12-07T11:00:00Z",
          }),
        ],
        lessonProgressMap: { lesson_de_01: true, lesson_de_02: false },
      });

      expect(target.kind).toBe("resume");
      if (target.kind === "resume") {
        expect(target.lessonId).toBe("lesson_de_02");
        expect(target.href).toBe("/lessons/lesson_de_02");
        expect(target.lessonPercent).toBe(55);
        expect(target.completedInCourse).toBe(1);
        expect(target.totalInCourse).toBe(3);
        expect(target.vocabCount).toBe(2);
        expect(target.grammarCount).toBe(1);
      }
    });

    it("advances to next uncompleted lesson when previous lessons are completed", () => {
      const zhCourse = makeCourse({
        id: "course_zh_hsk1",
        languageCode: "zh",
        levelCode: "HSK 1",
        titleVi: "Tiếng Trung HSK 1",
        totalLessons: 2,
      });
      const l1 = makeLesson({ id: "lesson_zh_01", languageCode: "zh", levelCode: "HSK 1", titleVi: "Pinyin" });
      const l2 = makeLesson({ id: "lesson_zh_02", languageCode: "zh", levelCode: "HSK 1", titleVi: "Thanh điệu", orderIndex: 2 });

      const target = selectContinueLearningTarget({
        activeLanguage: "zh",
        courses: [zhCourse],
        activeCourseDetail: {
          course: zhCourse,
          units: [{ id: "u1", courseId: zhCourse.id, titleVi: "Unit 1", orderIndex: 1, lessons: [l1, l2] }],
        },
        lessonProgressDetails: [
          makeProgressDetail({
            lessonId: "lesson_zh_01",
            lessonSlug: "lesson_zh_01",
            courseId: "course_zh_hsk1",
            isCompleted: true,
            status: "completed",
            completionPercent: 100,
          }),
        ],
        lessonProgressMap: { lesson_zh_01: true },
      });

      expect(target.kind).toBe("next");
      if (target.kind === "next") {
        expect(target.lessonId).toBe("lesson_zh_02");
        expect(target.coursePercent).toBe(50);
      }
    });
  });

  describe("Language-isolated overview & SRS statistics", () => {
    it("counts German and Chinese progress, SRS reviews, and exams strictly separately", () => {
      const now = new Date(2026, 11, 7, 15, 0, 0); // 2026-12-07 local
      const summary: LearningSummaryResponse = {
        ...makeEmptySummary(),
        totalXp: 420,
        streak: { userId: "user-1", currentStreak: 5, longestStreak: 9, lastActiveDate: "2026-12-07" },
        lessonProgressDetails: [
          makeProgressDetail({ lessonId: "lesson_de_01", isCompleted: true, status: "completed" }),
          makeProgressDetail({
            lessonId: "lesson_zh_01",
            lessonSlug: "lesson_zh_01",
            courseId: "course_zh_hsk1",
            isCompleted: true,
            status: "completed",
          }),
          makeProgressDetail({
            lessonId: "lesson_zh_02",
            lessonSlug: "lesson_zh_02",
            courseId: "course_zh_hsk1",
            isCompleted: true,
            status: "completed",
          }),
        ],
        srsReviews: [
          {
            id: "rev_1",
            userId: "user-1",
            vocabularyId: "voc_de_1",
            repetitionCount: 6,
            intervalDays: 25,
            easeFactor: 2.5,
            nextReviewAt: "2026-12-20T00:00:00Z",
            status: "mastered",
          },
          {
            id: "rev_2",
            userId: "user-1",
            vocabularyId: "voc_zh_1",
            repetitionCount: 2,
            intervalDays: 6,
            easeFactor: 2.4,
            nextReviewAt: "2026-12-10T00:00:00Z",
            status: "reviewing",
          },
        ],
        srsHistory: [
          {
            id: "h1",
            vocabularyId: "voc_de_1",
            vocabularySlug: "voc_de_1",
            languageCode: "de",
            rating: 4,
            previousStatus: "reviewing",
            newStatus: "mastered",
            previousIntervalDays: 6,
            newIntervalDays: 25,
            previousEaseFactor: 2.5,
            newEaseFactor: 2.5,
            idempotencyKey: null,
            reviewedAt: now.toISOString(),
          },
          {
            id: "h2",
            vocabularyId: "voc_zh_1",
            vocabularySlug: "voc_zh_1",
            languageCode: "zh",
            rating: 4,
            previousStatus: "learning",
            newStatus: "reviewing",
            previousIntervalDays: 1,
            newIntervalDays: 6,
            previousEaseFactor: 2.5,
            newEaseFactor: 2.4,
            idempotencyKey: null,
            reviewedAt: now.toISOString(),
          },
        ],
        examResults: [
          {
            id: "er_de",
            attemptId: "att_de",
            userId: "user-1",
            examinationId: "exam_goethe_a1",
            languageCode: "de",
            totalScore: 80,
            maxScore: 100,
            percentage: 80,
            isPassed: true,
            correctCount: 16,
            incorrectCount: 4,
            unansweredCount: 0,
            sectionScores: {},
            gradedAt: now.toISOString(),
          },
        ],
      };

      const deDue: VocabularyReview[] = [
        {
          id: "due_de_1",
          userId: "user-1",
          vocabularyId: "voc_de_2",
          repetitionCount: 1,
          intervalDays: 1,
          easeFactor: 2.5,
          nextReviewAt: now.toISOString(),
          status: "learning",
        },
      ];

      const deStats = computeDashboardStats({
        activeLanguage: "de",
        summary,
        srsQueue: deDue,
        courses: [makeCourse()],
        continueTarget: null,
        now,
      });

      const zhStats = computeDashboardStats({
        activeLanguage: "zh",
        summary,
        srsQueue: [],
        courses: [makeCourse({ id: "course_zh_hsk1", languageCode: "zh" })],
        continueTarget: null,
        now,
      });

      expect(deStats.completedLessons).toBe(1);
      expect(deStats.studiedWords).toBe(1);
      expect(deStats.masteredWords).toBe(1);
      expect(deStats.dueWords).toBe(1);
      expect(deStats.reviewedTodayCount).toBe(1);
      expect(deStats.avgExamScore).toBe(80);
      expect(deStats.streakDays).toBe(5);

      expect(zhStats.completedLessons).toBe(2);
      expect(zhStats.studiedWords).toBe(1);
      expect(zhStats.masteredWords).toBe(0);
      expect(zhStats.dueWords).toBe(0);
      expect(zhStats.reviewedTodayCount).toBe(1);
      expect(zhStats.avgExamScore).toBeNull();
    });
  });

  describe("Weekly activity calculation", () => {
    it("reports hasAnyActivity=false with 7 empty days when user has no logged activity", () => {
      const now = new Date(2026, 11, 7, 15, 0, 0);
      const weekly = computeWeeklyActivity(makeEmptySummary(), now);

      expect(weekly.days).toHaveLength(7);
      expect(weekly.hasAnyActivity).toBe(false);
      expect(weekly.totalXpWeek).toBe(0);
      expect(weekly.activeDaysCount).toBe(0);
      expect(weekly.days[6].isToday).toBe(true);
      expect(weekly.days[6].dateKey).toBe(toLocalDateKey(now));
    });

    it("aggregates XP and SRS counts accurately per local day", () => {
      const now = new Date(2026, 11, 7, 15, 0, 0);
      const twoDaysAgo = new Date(2026, 11, 5, 10, 0, 0);
      const summary: LearningSummaryResponse = {
        ...makeEmptySummary(),
        recentXpTransactions: [
          {
            id: "tx1",
            userId: "user-1",
            amount: 30,
            source: "lesson_completed",
            descriptionVi: "Hoàn thành bài 1",
            createdAt: now.toISOString(),
          },
          {
            id: "tx2",
            userId: "user-1",
            amount: 20,
            source: "daily_challenge",
            descriptionVi: "Thưởng ngày",
            createdAt: twoDaysAgo.toISOString(),
          },
        ],
      };

      const weekly = computeWeeklyActivity(summary, now);
      expect(weekly.hasAnyActivity).toBe(true);
      expect(weekly.activeDaysCount).toBe(2);
      expect(weekly.totalXpWeek).toBe(50);
      expect(weekly.maxDayXp).toBe(30);
      expect(weekly.days[6].xp).toBe(30);
      expect(weekly.days[4].xp).toBe(20);
    });
  });

  describe("Guided 5-step mission summary", () => {
    it("identifies completed, current, and next step accurately", () => {
      const plan: TodayLearningPlanResponse = {
        localDate: "2026-12-07",
        timezone: "Asia/Ho_Chi_Minh",
        targetMinutes: 20,
        selectedLanguage: "de",
        enrolledLanguages: ["de", "zh"],
        languageLockedForToday: true,
        lockedLanguageReasonVi: null,
        rotation: {
          recommendedLanguage: "de",
          localDate: "2026-12-07",
          timezone: "Asia/Ho_Chi_Minh",
          weekday: 1,
          isSundayChoice: false,
          reasonVi: "Lịch luân phiên",
        },
        content: {
          contentType: "lesson",
          contentRef: "lesson_de_01",
          titleVi: "Bài 1",
          subtitleVi: "Mô tả",
          estimatedMinutes: 15,
          levelLabel: "A1",
          courseTitle: "Tiếng Đức A1",
          freeLearningHref: "/lessons/lesson_de_01",
          isResumed: true,
        },
        srsDueCount: 4,
        session: {
          id: "sess-1",
          userId: "user-1",
          localDate: "2026-12-07",
          timezone: "Asia/Ho_Chi_Minh",
          languageCode: "de",
          contentType: "lesson",
          contentRef: "lesson_de_01",
          status: "in_progress",
          targetMinutes: 20,
          elapsedSeconds: 320,
          steps: {
            learn: { status: "completed", completedAt: "2026-12-07T08:00:00Z", durationSeconds: 180 },
            listen: { status: "completed", completedAt: "2026-12-07T08:04:00Z", durationSeconds: 140 },
            understand: { status: "in_progress", completedAt: null, durationSeconds: 0 },
            practice: { status: "pending", completedAt: null, durationSeconds: 0 },
            recall: { status: "pending", completedAt: null, durationSeconds: 0 },
          },
          idempotencyKey: "guided:2026-12-07",
          xpAwarded: 0,
          xpRewardStatus: "pending",
          startedAt: "2026-12-07T08:00:00Z",
          lastActiveAt: "2026-12-07T08:05:00Z",
          completedAt: null,
          createdAt: "2026-12-07T08:00:00Z",
          updatedAt: "2026-12-07T08:05:00Z",
        },
      };

      const summary = computeGuidedMissionSummary(plan);
      expect(summary.sessionState).toBe("in_progress");
      expect(summary.completedCount).toBe(2);
      expect(summary.progressPercent).toBe(40);
      expect(summary.currentStep).toBe("understand");
      expect(summary.nextStep).toBe("practice");
    });
  });

  describe("Dashboard static safety & architecture guards", () => {
    it("keeps dashboard/page.tsx modular and preserves P1-01 useTodayLearningPlan() contract", () => {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/dashboard/page.tsx"),
        "utf8"
      );
      expect(src).toContain("useTodayLearningPlan()");
      expect(src).not.toContain("useTodayLearningPlan(activeLanguage)");
      expect(src).not.toContain("lesson_de_hello");
      expect(src).not.toContain('href="#"');
    });

    it("ensures no Dashboard 2.0 client module imports server-only seed/repository bundles", () => {
      const dashboardDir = path.resolve(process.cwd(), "src/components/dashboard");
      const files = fs
        .readdirSync(dashboardDir)
        .filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"))
        .map((f) => path.join(dashboardDir, f));
      files.push(path.resolve(process.cwd(), "src/hooks/use-dashboard-data.ts"));
      files.push(path.resolve(process.cwd(), "src/lib/dashboard/dashboard-selectors.ts"));

      const forbidden = [
        "@/lib/db/repository",
        "@/lib/db/seed-data",
        "@/lib/db/phase2-curriculum-data",
        "@/lib/db/phase3-exams-data",
        "@/lib/db/central-vocabulary-data",
      ];

      for (const file of files) {
        const content = fs.readFileSync(file, "utf8");
        for (const bad of forbidden) {
          expect(content, `${file} must not import ${bad}`).not.toContain(bad);
        }
        expect(content, `${file} must not contain placeholder href="#"`).not.toContain('href="#"');
      }
    });

    it("places the daily lesson before progress and keeps secondary widgets in dedicated pages", () => {
      const dashboardSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/dashboard/page.tsx"),
        "utf8"
      );
      expect(dashboardSrc).not.toContain("DashboardHeader");
      expect(dashboardSrc).toContain("DashboardHeroBanner");
      expect(dashboardSrc).toContain("TodayLessonSpotlightCard");
      expect(dashboardSrc).toContain("SmartReviewCard");
      expect(dashboardSrc).toContain("StudyStatsWidget");
      expect(dashboardSrc).toContain("QuickActionTiles");
      expect(dashboardSrc).toContain("FeaturedModesGrid");
      expect(dashboardSrc).toContain("LearningRoadmapTrack");
      expect(dashboardSrc).toContain("TargetLevelRingCard");
      expect(dashboardSrc).toContain("ActiveVocabListCard");
      expect(dashboardSrc.indexOf("dashboard-zone-mission")).toBeLessThan(
        dashboardSrc.indexOf("<StudyStatsWidget")
      );

      // Relocated widgets and collapsible accordion must NOT remain on Dashboard
      expect(dashboardSrc).not.toContain("QuickLearningModeBar");
      expect(dashboardSrc).not.toContain("SkillTrainingGrid");
      expect(dashboardSrc).not.toContain("WeeklyActivityChart");
      expect(dashboardSrc).not.toContain("DailyChallenges");
      expect(dashboardSrc).not.toContain("DailyVocabularyCard");
      expect(dashboardSrc).not.toContain("<details");

      // Verify widgets live in their target pages
      const practiceSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/practice/page.tsx"),
        "utf8"
      );
      expect(practiceSrc).toContain("QuickLearningModeBar");
      expect(practiceSrc).toContain("SkillTrainingGrid");

      const analyticsSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/analytics/page.tsx"),
        "utf8"
      );
      expect(analyticsSrc).toContain("WeeklyActivityChart");

      const gamezoneSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/gamezone/page.tsx"),
        "utf8"
      );
      expect(gamezoneSrc).toContain("DailyChallenges");

      const vocabSrc = fs.readFileSync(
        path.resolve(process.cwd(), "src/app/(student)/vocabulary/page.tsx"),
        "utf8"
      );
      expect(vocabSrc).toContain("DailyVocabularyCard");
    });

    it("keeps German and Chinese progress strictly isolated in bilingual breakdown", () => {
      const summary = makeEmptySummary();
      summary.lessonProgressDetails = [
        makeProgressDetail({
          lessonId: "lesson_de_01",
          lessonSlug: "lesson_de_01",
          courseId: "course_de_a1",
          isCompleted: true,
          status: "completed",
          completionPercent: 100,
        }),
        makeProgressDetail({
          lessonId: "lesson_de_02",
          lessonSlug: "lesson_de_02",
          courseId: "course_de_a1",
          isCompleted: false,
          status: "in_progress",
          completionPercent: 50,
        }),
      ];

      const breakdown = computeBilingualProgressBreakdown(summary, {
        de: new Set(["course_de_a1"]),
        zh: new Set(["course_zh_hsk1"]),
      });

      expect(breakdown.de.completedLessons).toBe(1);
      expect(breakdown.de.inProgressLessons).toBe(1);
      expect(breakdown.de.hasAnyActivity).toBe(true);

      expect(breakdown.zh.completedLessons).toBe(0);
      expect(breakdown.zh.inProgressLessons).toBe(0);
      expect(breakdown.zh.hasAnyActivity).toBe(false);
    });
  });
});
