import type { ExamSkillSummary } from "@/lib/analytics-summary";
import type { ExamResult, LanguageCode } from "@/types";

export interface AnalyticsExamOverview {
  gradedCount: number;
  pendingReviewCount: number;
  passedCount: number;
  passRatePercent: number | null;
  averagePercentage: number | null;
  bestPercentage: number | null;
  latestDelta: number | null;
}

export interface ExamScoreTimelinePoint {
  id: string;
  attemptId: string;
  examinationId: string;
  title: string;
  levelCode: string;
  dateLabel: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  passingPercent: number;
  isPassed: boolean;
  isPendingReview: boolean;
  pendingReviewCount: number;
}

export const ANALYTICS_SKILL_LABELS_VI: Record<string, string> = {
  listening: "Nghe hiểu",
  reading: "Đọc hiểu",
  writing: "Viết",
  speaking: "Nói",
  grammar: "Ngữ pháp",
  vocabulary: "Từ vựng",
};

export function getAnalyticsSkillLabelVi(skill: string): string {
  return ANALYTICS_SKILL_LABELS_VI[skill.toLowerCase()] ?? skill;
}

/**
 * Computes graded exam KPIs for a single language.
 * Strictly excludes `pending_review` results from pass rates, averages, and deltas.
 */
export function computeExamOverviewStats(
  results: ExamResult[],
  language: LanguageCode
): AnalyticsExamOverview {
  const scoped = results.filter((r) => r.languageCode === language);
  const pending = scoped.filter((r) => r.gradingStatus === "pending_review");
  const graded = scoped
    .filter((r) => r.gradingStatus !== "pending_review")
    .sort((a, b) => new Date(a.gradedAt).getTime() - new Date(b.gradedAt).getTime());

  if (graded.length === 0) {
    return {
      gradedCount: 0,
      pendingReviewCount: pending.length,
      passedCount: 0,
      passRatePercent: null,
      averagePercentage: null,
      bestPercentage: null,
      latestDelta: null,
    };
  }

  let totalPct = 0;
  let passedCount = 0;
  let bestPercentage = 0;

  for (const res of graded) {
    const pct = Math.round(res.percentage);
    totalPct += pct;
    if (res.isPassed) passedCount += 1;
    if (pct > bestPercentage) bestPercentage = pct;
  }

  const latestDelta =
    graded.length >= 2
      ? Math.round(graded[graded.length - 1].percentage) -
        Math.round(graded[graded.length - 2].percentage)
      : null;

  return {
    gradedCount: graded.length,
    pendingReviewCount: pending.length,
    passedCount,
    passRatePercent: Math.round((passedCount / graded.length) * 100),
    averagePercentage: Math.round(totalPct / graded.length),
    bestPercentage,
    latestDelta,
  };
}

/**
 * Builds chronological exam timeline points (oldest -> newest) for visual progression chart
 * and reverse-chronological review listing.
 */
export function buildExamScoreTimeline(
  results: ExamResult[],
  language: LanguageCode
): ExamScoreTimelinePoint[] {
  return results
    .filter((r) => r.languageCode === language)
    .sort((a, b) => new Date(a.gradedAt).getTime() - new Date(b.gradedAt).getTime())
    .map((r) => {
      const passingPercent =
        r.passingScore && r.maxScore > 0
          ? Math.round((r.passingScore / r.maxScore) * 100)
          : 60;
      const dateRaw = r.gradedAt ? r.gradedAt.split("T")[0] : "";
      const parts = dateRaw.split("-");
      const dateLabel = parts.length === 3 ? `${parts[2]}/${parts[1]}` : dateRaw;

      return {
        id: r.id,
        attemptId: r.attemptId,
        examinationId: r.examinationId,
        title: r.examinationTitle || r.examinationId,
        levelCode: r.levelCode || "",
        dateLabel,
        totalScore: r.totalScore,
        maxScore: r.maxScore,
        percentage: Math.round(r.percentage),
        passingPercent,
        isPassed: r.isPassed,
        isPendingReview: r.gradingStatus === "pending_review",
        pendingReviewCount: r.pendingReviewCount ?? 0,
      };
    });
}

export function getWeakestGradedSkill(
  skillSummaries: ExamSkillSummary[]
): ExamSkillSummary | null {
  if (skillSummaries.length === 0) return null;
  return skillSummaries.reduce<ExamSkillSummary | null>(
    (weakest, current) =>
      !weakest || current.percentage < weakest.percentage ? current : weakest,
    null
  );
}
