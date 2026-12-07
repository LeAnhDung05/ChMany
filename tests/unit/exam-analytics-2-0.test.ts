import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  filterExaminations,
  getExamFrameworkLabel,
  getExamLevelFilterOptions,
  getExamTrackFilterOptions,
  indexLearnerExamStatus,
} from "@/lib/exams/exam-center-selectors";
import {
  buildExamScoreTimeline,
  computeExamOverviewStats,
  getWeakestGradedSkill,
} from "@/lib/analytics/analytics-view-selectors";
import { summarizeExamSkills } from "@/lib/analytics-summary";
import { buildLearnerAnalyticsReport } from "@/lib/analytics/learner-analytics-engine";
import type { ExamAttempt, Examination, ExamResult } from "@/types";

describe("Exam Center 2.0 Selectors", () => {
  const sampleExams: Examination[] = [
    {
      id: "exam_goethe_a1",
      languageCode: "de",
      examFramework: "goethe",
      levelCode: "A1",
      title: "Goethe-Zertifikat A1: Start Deutsch 1",
      descriptionVi: "Đề thi mẫu A1",
      durationMinutes: 65,
      totalScore: 100,
      passingScore: 60,
      isPublished: true,
      sections: [],
    },
    {
      id: "exam_telc_b1",
      languageCode: "de",
      examFramework: "telc",
      levelCode: "B1",
      title: "telc Deutsch B1",
      descriptionVi: "Đề thi mẫu telc B1",
      durationMinutes: 90,
      totalScore: 300,
      passingScore: 180,
      isPublished: true,
      sections: [],
    },
    {
      id: "exam_hsk30_1",
      languageCode: "zh",
      examFramework: "hsk_3_0",
      levelCode: "1",
      title: "HSK 3.0 Cấp 1",
      descriptionVi: "Đề thi HSK 3.0 Cấp 1",
      durationMinutes: 45,
      totalScore: 200,
      passingScore: 120,
      isPublished: true,
      sections: [],
    },
    {
      id: "exam_tocfl_a",
      languageCode: "zh",
      examFramework: "tocfl",
      levelCode: "Band A (Level 1-2)",
      title: "TOCFL Band A",
      descriptionVi: "Đề thi TOCFL Đài Loan",
      durationMinutes: 60,
      totalScore: 100,
      passingScore: 60,
      isPublished: true,
      sections: [],
    },
  ];

  it("strictly separates exam tracks and normalizes HSK level matching", () => {
    const deOnly = sampleExams.filter((e) => e.languageCode === "de");
    const zhOnly = sampleExams.filter((e) => e.languageCode === "zh");

    expect(filterExaminations(deOnly, { track: "telc", level: "all" }).map((e) => e.id)).toEqual([
      "exam_telc_b1",
    ]);
    expect(filterExaminations(zhOnly, { track: "hsk_3_0", level: "HSK 1" }).map((e) => e.id)).toEqual([
      "exam_hsk30_1",
    ]);
    expect(filterExaminations(zhOnly, { track: "tocfl", level: "all" }).map((e) => e.id)).toEqual([
      "exam_tocfl_a",
    ]);
    expect(getExamFrameworkLabel("hsk_3_0")).toBe("HSK 3.0");
    expect(getExamTrackFilterOptions("de").some((o) => o.value === "goethe")).toBe(true);
    expect(getExamLevelFilterOptions("zh", "hsk_3_0").some((o) => o.value === "HSK 7-9")).toBe(true);
  });

  it("indexes active in-progress attempts while ignoring expired attempts and pending_review results", () => {
    const nowMs = Date.parse("2026-12-07T12:00:00Z");
    const attempts: ExamAttempt[] = [
      {
        id: "att_active",
        userId: "u1",
        examinationId: "exam_goethe_a1",
        status: "in_progress",
        startedAt: "2026-12-07T11:30:00Z",
        expiresAt: "2026-12-07T12:25:00Z",
        answers: {
          q1: { studentAnswer: "A", isFlagged: false },
          q2: { studentAnswer: "", isFlagged: false },
        },
      },
      {
        id: "att_expired",
        userId: "u1",
        examinationId: "exam_telc_b1",
        status: "in_progress",
        startedAt: "2026-12-06T08:00:00Z",
        expiresAt: "2026-12-06T09:30:00Z",
      },
    ];

    const results: ExamResult[] = [
      {
        id: "res_passed",
        attemptId: "att_old_1",
        userId: "u1",
        examinationId: "exam_telc_b1",
        languageCode: "de",
        totalScore: 240,
        maxScore: 300,
        percentage: 80,
        isPassed: true,
        gradingStatus: "complete",
        sectionScores: {},
        correctCount: 24,
        incorrectCount: 6,
        unansweredCount: 0,
        gradedAt: "2026-12-05T10:00:00Z",
      },
      {
        id: "res_pending",
        attemptId: "att_old_2",
        userId: "u1",
        examinationId: "exam_goethe_a1",
        languageCode: "de",
        totalScore: 0,
        maxScore: 100,
        percentage: 0,
        isPassed: false,
        gradingStatus: "pending_review",
        pendingReviewCount: 1,
        sectionScores: {},
        correctCount: 0,
        incorrectCount: 0,
        unansweredCount: 0,
        gradedAt: "2026-12-06T10:00:00Z",
      },
      {
        id: "res_zh_other",
        attemptId: "att_zh_1",
        userId: "u1",
        examinationId: "exam_hsk30_1",
        languageCode: "zh",
        totalScore: 190,
        maxScore: 200,
        percentage: 95,
        isPassed: true,
        gradingStatus: "complete",
        sectionScores: {},
        correctCount: 19,
        incorrectCount: 1,
        unansweredCount: 0,
        gradedAt: "2026-12-06T12:00:00Z",
      },
    ];

    const index = indexLearnerExamStatus({
      exams: sampleExams,
      attempts,
      results,
      language: "de",
      nowMs,
    });

    // Active non-expired attempt surfaced; expired attempt excluded
    expect(index.inProgressItems).toHaveLength(1);
    expect(index.inProgressItems[0].attemptId).toBe("att_active");
    expect(index.inProgressItems[0].remainingMinutes).toBe(25);
    expect(index.inProgressItems[0].answeredCount).toBe(1);

    // Pending review & ZH results excluded from DE graded overview
    expect(index.overview.completedGradedCount).toBe(1);
    expect(index.overview.passedCount).toBe(1);
    expect(index.overview.bestScorePercent).toBe(80);
    expect(index.statusByExamId.get("exam_telc_b1")?.hasPassed).toBe(true);
    expect(index.statusByExamId.get("exam_goethe_a1")?.hasInProgress).toBe(true);
    expect(index.statusByExamId.get("exam_goethe_a1")?.hasPendingReview).toBe(true);
  });
});

describe("Analytics 2.0 Selectors", () => {
  const sampleResults: ExamResult[] = [
    {
      id: "r1",
      attemptId: "a1",
      userId: "u1",
      examinationId: "e1",
      examinationTitle: "Goethe A1 Mock 1",
      languageCode: "de",
      levelCode: "A1",
      totalScore: 68,
      maxScore: 100,
      passingScore: 60,
      percentage: 68,
      isPassed: true,
      gradingStatus: "complete",
      sectionScores: {
        s1: { titleVi: "Đọc", skill: "reading", score: 40, maxScore: 50, percentage: 80 },
        s2: { titleVi: "Nghe", skill: "listening", score: 28, maxScore: 50, percentage: 56 },
      },
      correctCount: 14,
      incorrectCount: 6,
      unansweredCount: 0,
      gradedAt: "2026-12-01T08:00:00Z",
    },
    {
      id: "r2",
      attemptId: "a2",
      userId: "u1",
      examinationId: "e2",
      examinationTitle: "Goethe A1 Mock 2",
      languageCode: "de",
      levelCode: "A1",
      totalScore: 84,
      maxScore: 100,
      passingScore: 60,
      percentage: 84,
      isPassed: true,
      gradingStatus: "complete",
      sectionScores: {
        s1: { titleVi: "Đọc", skill: "reading", score: 44, maxScore: 50, percentage: 88 },
        s2: { titleVi: "Nghe", skill: "listening", score: 40, maxScore: 50, percentage: 80 },
      },
      correctCount: 17,
      incorrectCount: 3,
      unansweredCount: 0,
      gradedAt: "2026-12-05T08:00:00Z",
    },
    {
      id: "r_pending",
      attemptId: "a3",
      userId: "u1",
      examinationId: "e3",
      examinationTitle: "Goethe B1 Writing",
      languageCode: "de",
      levelCode: "B1",
      totalScore: 0,
      maxScore: 100,
      percentage: 0,
      isPassed: false,
      gradingStatus: "pending_review",
      pendingReviewCount: 1,
      sectionScores: {},
      correctCount: 0,
      incorrectCount: 0,
      unansweredCount: 0,
      gradedAt: "2026-12-06T08:00:00Z",
    },
  ];

  it("excludes pending_review from pass rate, average, and delta while preserving chronological timeline", () => {
    const overview = computeExamOverviewStats(sampleResults, "de");
    expect(overview.gradedCount).toBe(2);
    expect(overview.pendingReviewCount).toBe(1);
    expect(overview.passedCount).toBe(2);
    expect(overview.passRatePercent).toBe(100);
    expect(overview.averagePercentage).toBe(76);
    expect(overview.bestPercentage).toBe(84);
    expect(overview.latestDelta).toBe(16);

    const timeline = buildExamScoreTimeline(sampleResults, "de");
    expect(timeline.map((p) => p.id)).toEqual(["r1", "r2", "r_pending"]);
    expect(timeline[0].dateLabel).toBe("01/12");
    expect(timeline[2].isPendingReview).toBe(true);

    const skills = summarizeExamSkills(sampleResults, "de");
    const weakest = getWeakestGradedSkill(skills);
    expect(weakest?.skill).toBe("listening");
    expect(weakest?.percentage).toBe(68);

    // Ensure LearnerAnalyticsEngine also excludes pending_review from examTrend & latestExamDelta
    const report = buildLearnerAnalyticsReport({
      language: "de",
      summary: {
        userId: "u1",
        totalXp: 500,
        streak: {
          userId: "u1",
          currentStreak: 3,
          longestStreak: 5,
          lastActiveDate: "2026-12-07",
        },
        lessonProgress: {},
        lessonProgressDetails: [],
        srsReviews: [],
        srsHistory: [],
        bookmarks: [],
        examResults: sampleResults,
        examAttempts: [],
        recentXpTransactions: [],
        persistenceMode: "supabase",
      },
      skillLogs: [],
      dueSrsCount: 0,
    });
    expect(report.examTrend).toHaveLength(2);
    expect(report.latestExamDelta).toBe(16);
  });

  it("returns honest null metrics when no graded exams exist for a language", () => {
    const zhOverview = computeExamOverviewStats(sampleResults, "zh");
    expect(zhOverview.gradedCount).toBe(0);
    expect(zhOverview.averagePercentage).toBeNull();
    expect(zhOverview.passRatePercent).toBeNull();
    expect(zhOverview.bestPercentage).toBeNull();
    expect(zhOverview.latestDelta).toBeNull();
  });
});

describe("Exam & Analytics 2.0 Structural & Branding Guards", () => {
  it("has no duplicate <h1>, no nested <Link><Button>, and no hardcoded ChMany brand strings", () => {
    const files = [
      "src/app/(student)/exams/page.tsx",
      "src/app/(student)/analytics/page.tsx",
      "src/components/exams/ExamCenterHeader.tsx",
      "src/components/exams/ExamResumeBanner.tsx",
      "src/components/exams/ExamGuideAccordion.tsx",
      "src/components/exams/ExamCatalogCard.tsx",
      "src/components/analytics/AnalyticsHeaderBanner.tsx",
      "src/components/analytics/GradedExamSkillsCard.tsx",
      "src/components/analytics/ExamScoreTrendCard.tsx",
    ];

    for (const rel of files) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
      expect(content, `${rel} must not render duplicate <h1>`).not.toMatch(/<h1[\s>]/);
      expect(content, `${rel} must not nest <Button> inside <Link>`).not.toMatch(
        /<Link[^>]*>\s*<Button/
      );
      expect(content, `${rel} must use siteConfig.name instead of hardcoded ChMany`).not.toMatch(
        /\bChMany\b/
      );
    }
  });
});
