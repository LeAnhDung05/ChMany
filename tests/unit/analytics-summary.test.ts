import { describe, expect, it } from "vitest";
import { summarizeExamSkills } from "@/lib/analytics-summary";
import type { ExamResult } from "@/types";

function result(overrides: Partial<ExamResult> = {}): ExamResult {
  return {
    id: "result-1",
    attemptId: "attempt-1",
    userId: "student-1",
    examinationId: "exam-1",
    totalScore: 70,
    maxScore: 100,
    percentage: 70,
    isPassed: true,
    sectionScores: {
      listening: { titleVi: "Nghe", skill: "listening", score: 8, maxScore: 10, percentage: 80 },
      reading: { titleVi: "Đọc", skill: "reading", score: 5, maxScore: 10, percentage: 50 },
    },
    correctCount: 7,
    incorrectCount: 3,
    unansweredCount: 0,
    gradedAt: "2026-11-09T00:00:00.000Z",
    languageCode: "de",
    ...overrides,
  };
}

describe("summarizeExamSkills", () => {
  it("derives skill percentages from completed exam section scores", () => {
    const summary = summarizeExamSkills([result()]);

    expect(summary).toEqual([
      { skill: "listening", score: 8, maxScore: 10, percentage: 80 },
      { skill: "reading", score: 5, maxScore: 10, percentage: 50 },
    ]);
  });

  it("excludes results awaiting subjective review", () => {
    const pending = result({ gradingStatus: "pending_review", pendingReviewCount: 1 });

    expect(summarizeExamSkills([pending])).toEqual([]);
  });

  it("combines attempts by earned points instead of averaging percentages", () => {
    const older = result({
      id: "result-2",
      sectionScores: {
        listening: { titleVi: "Nghe", skill: "listening", score: 1, maxScore: 2, percentage: 50 },
      },
    });
    const newer = result({
      sectionScores: {
        listening: { titleVi: "Nghe", skill: "listening", score: 9, maxScore: 10, percentage: 90 },
      },
    });

    expect(summarizeExamSkills([older, newer])).toEqual([
      { skill: "listening", score: 10, maxScore: 12, percentage: 83 },
    ]);
  });
});
