import type { ExamResult, LanguageCode } from "@/types";

export interface ExamSkillSummary {
  skill: string;
  score: number;
  maxScore: number;
  percentage: number;
}

export function summarizeExamSkills(
  results: ExamResult[],
  language?: LanguageCode
): ExamSkillSummary[] {
  const totals = new Map<string, { score: number; maxScore: number }>();

  for (const result of results) {
    if (language && result.languageCode !== language) continue;
    if (result.gradingStatus === "pending_review" || result.isPassed === null) continue;

    for (const section of Object.values(result.sectionScores)) {
      if (!section.skill || section.maxScore <= 0) continue;
      const current = totals.get(section.skill) ?? { score: 0, maxScore: 0 };
      current.score += section.score;
      current.maxScore += section.maxScore;
      totals.set(section.skill, current);
    }
  }

  return [...totals.entries()]
    .map(([skill, total]) => ({
      skill,
      ...total,
      percentage: Math.round((total.score / total.maxScore) * 100),
    }))
    .sort((left, right) => left.skill.localeCompare(right.skill));
}
