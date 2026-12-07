import {
  PRACTICE_MODES,
  type GeneratedPracticeItem,
  type PracticeExerciseMode,
  type PracticeModeMeta,
  type PracticeSkillFilter,
} from "@/lib/practice/practice-types";
import type { LanguageCode } from "@/types";

export interface PracticeHistoryRow {
  id: string;
  languageCode: "de" | "zh";
  levelCode: string;
  skill: string;
  exerciseMode: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  xpAwarded: number;
  weakTopics: string[];
  createdAt: string;
}

export type PracticeStatusFilter = "all" | "unfinished" | "completed" | "review";

export interface PracticeResultEntry {
  item: GeneratedPracticeItem;
  userAnswer: string;
  isCorrect: boolean;
}

export interface PracticeSkillMetric {
  skill: string;
  labelVi: string;
  sessions: number;
  avgScore: number;
}

export interface PracticeAnalyticsSummary {
  totalSessions: number;
  averageScore: number | null;
  totalQuestionsAnswered: number;
  totalXpEarned: number;
  completedModeSet: Set<string>;
  weakModeSet: Set<string>;
  weakTopics: string[];
  skillBreakdown: PracticeSkillMetric[];
  recommendedTopic: string | null;
  recommendedMode: PracticeExerciseMode | null;
}

export interface PracticeSessionSummaryStats {
  correctCount: number;
  totalCount: number;
  scorePercent: number;
  weakTopics: string[];
  missedItems: GeneratedPracticeItem[];
}

export const PRACTICE_SKILL_LABELS_VI: Record<string, string> = {
  all: "Tất cả kỹ năng",
  mixed: "Tổng hợp",
  vocabulary: "Từ vựng",
  grammar: "Ngữ pháp",
  listening: "Nghe hiểu",
  reading: "Đọc hiểu",
  writing: "Viết & Dịch",
};

export function getPracticeSkillLabelVi(skill: string): string {
  return PRACTICE_SKILL_LABELS_VI[skill] ?? skill;
}

export function getPracticeLevelOptions(
  language: LanguageCode
): Array<{ value: string; label: string }> {
  if (language === "de") {
    return [
      { value: "all", label: "Tất cả trình độ (A1–B2)" },
      { value: "A1", label: "CEFR A1" },
      { value: "A2", label: "CEFR A2" },
      { value: "B1", label: "CEFR B1" },
      { value: "B2", label: "CEFR B2" },
    ];
  }

  return [
    { value: "all", label: "Tất cả trình độ (HSK & TOCFL)" },
    { value: "1", label: "HSK 1 / HSK 3.0 Cấp 1" },
    { value: "2", label: "HSK 2 / HSK 3.0 Cấp 2" },
    { value: "3", label: "HSK 3 / HSK 3.0 Cấp 3" },
    { value: "4", label: "HSK 4 / HSK 3.0 Cấp 4" },
    { value: "Band A", label: "TOCFL Band A (Level 1-2)" },
    { value: "Band B", label: "TOCFL Band B (Level 3-4)" },
  ];
}

export function isValidPracticeSkillFilter(value: string | null): value is PracticeSkillFilter {
  return (
    value === "all" ||
    value === "vocabulary" ||
    value === "grammar" ||
    value === "listening" ||
    value === "reading" ||
    value === "writing"
  );
}

export function isValidPracticeMode(value: string | null): value is PracticeExerciseMode {
  if (!value) return false;
  return PRACTICE_MODES.some((mode) => mode.id === value);
}

export function computePracticeAnalytics(
  history: PracticeHistoryRow[]
): PracticeAnalyticsSummary {
  const completedModeSet = new Set<string>();
  const weakModeSet = new Set<string>();
  const topicCounts = new Map<string, number>();
  const groupedSkills = new Map<string, number[]>();

  let scoreTotal = 0;
  let totalQuestionsAnswered = 0;
  let totalXpEarned = 0;

  for (const row of history) {
    scoreTotal += row.scorePercent;
    totalQuestionsAnswered += row.totalQuestions;
    totalXpEarned += row.xpAwarded;

    if (row.scorePercent >= 70) {
      completedModeSet.add(row.exerciseMode);
    } else {
      weakModeSet.add(row.exerciseMode);
    }

    for (const topic of row.weakTopics || []) {
      const trimmed = topic.trim();
      if (!trimmed) continue;
      topicCounts.set(trimmed, (topicCounts.get(trimmed) ?? 0) + 1);
    }

    const skillKey = row.skill || "mixed";
    const bucket = groupedSkills.get(skillKey) ?? [];
    bucket.push(row.scorePercent);
    groupedSkills.set(skillKey, bucket);
  }

  const weakTopics = Array.from(topicCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([topic]) => topic);

  const skillBreakdown: PracticeSkillMetric[] = Array.from(groupedSkills.entries())
    .map(([skill, scores]) => ({
      skill,
      labelVi: getPracticeSkillLabelVi(skill),
      sessions: scores.length,
      avgScore: Math.round(scores.reduce((sum, val) => sum + val, 0) / scores.length),
    }))
    .sort((a, b) => a.avgScore - b.avgScore);

  const firstWeakMode = Array.from(weakModeSet).find((modeId) =>
    PRACTICE_MODES.some((m) => m.id === modeId)
  ) as PracticeExerciseMode | undefined;

  return {
    totalSessions: history.length,
    averageScore: history.length > 0 ? Math.round(scoreTotal / history.length) : null,
    totalQuestionsAnswered,
    totalXpEarned,
    completedModeSet,
    weakModeSet,
    weakTopics,
    skillBreakdown,
    recommendedTopic: weakTopics[0] ?? null,
    recommendedMode: firstWeakMode ?? null,
  };
}

export function filterPracticeModes(
  modes: PracticeModeMeta[],
  params: {
    selectedSkill: PracticeSkillFilter;
    statusFilter: PracticeStatusFilter;
    completedModeSet: Set<string>;
    weakModeSet: Set<string>;
  }
): PracticeModeMeta[] {
  const { selectedSkill, statusFilter, completedModeSet, weakModeSet } = params;
  return modes.filter((mode) => {
    if (selectedSkill !== "all" && mode.skill !== "mixed" && mode.skill !== selectedSkill) {
      return false;
    }
    if (statusFilter === "completed") return completedModeSet.has(mode.id);
    if (statusFilter === "unfinished") return !completedModeSet.has(mode.id);
    if (statusFilter === "review") return weakModeSet.has(mode.id) || mode.id === "mixed";
    return true;
  });
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function buildSessionSummaryStats(
  resultsLog: PracticeResultEntry[]
): PracticeSessionSummaryStats {
  const totalCount = resultsLog.length;
  const correctCount = resultsLog.filter((entry) => entry.isCorrect).length;
  const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const missedEntries = resultsLog.filter((entry) => !entry.isCorrect);
  const weakTopics = Array.from(new Set(missedEntries.map((entry) => entry.item.topicLabel)));

  return {
    correctCount,
    totalCount,
    scorePercent,
    weakTopics,
    missedItems: missedEntries.map((entry) => entry.item),
  };
}
