import type { ExamAttempt, Examination, ExamResult, LanguageCode } from "@/types";

export const EXAM_SKILL_LABELS_VI: Record<string, string> = {
  listening: "Nghe",
  reading: "Đọc",
  writing: "Viết",
  speaking: "Nói",
  grammar: "Ngữ pháp",
  vocabulary: "Từ vựng",
};

export interface ExamFilterOption {
  label: string;
  value: string;
}

export interface InProgressExamResumeItem {
  attemptId: string;
  examinationId: string;
  examinationTitle: string;
  levelCode: string;
  frameworkLabel: string;
  remainingMinutes: number;
  answeredCount: number;
}

export interface PerExamLearnerStatus {
  hasInProgress: boolean;
  inProgressAttemptId: string | null;
  attemptsCount: number;
  bestPercentage: number | null;
  hasPassed: boolean;
  hasPendingReview: boolean;
  latestAttemptId: string | null;
}

export interface ExamCenterLearnerOverview {
  totalAvailableExams: number;
  completedGradedCount: number;
  passedCount: number;
  bestScorePercent: number | null;
  inProgressCount: number;
}

export interface ExamCenterStatusIndex {
  inProgressItems: InProgressExamResumeItem[];
  statusByExamId: Map<string, PerExamLearnerStatus>;
  overview: ExamCenterLearnerOverview;
}

export function getExamSkillLabelVi(skill: string): string {
  return EXAM_SKILL_LABELS_VI[skill.toLowerCase()] ?? skill;
}

export function getExamFrameworkLabel(framework: string): string {
  if (framework === "hsk_legacy") return "HSK 2.0";
  if (framework === "hsk_3_0") return "HSK 3.0";
  if (framework === "goethe") return "Goethe";
  if (framework === "telc") return "telc";
  if (framework === "tocfl") return "TOCFL";
  return framework.toUpperCase();
}

export function getExamTrackFilterOptions(language: LanguageCode): ExamFilterOption[] {
  if (language === "de") {
    return [
      { label: "Tất cả hệ thống Đức", value: "all" },
      { label: "Goethe-Zertifikat (A1–C2)", value: "goethe" },
      { label: "telc Deutsch", value: "telc" },
    ];
  }

  return [
    { label: "Tất cả hệ thống Trung", value: "all" },
    { label: "HSK 2.0 (6 cấp truyền thống)", value: "hsk_legacy" },
    { label: "HSK 3.0 (Chuẩn mới 9 cấp)", value: "hsk_3_0" },
    { label: "TOCFL (Đài Loan)", value: "tocfl" },
  ];
}

export function getExamLevelFilterOptions(
  language: LanguageCode,
  selectedTrack: string
): ExamFilterOption[] {
  if (language === "de") {
    return [
      { label: "Tất cả cấp độ (A1–C2)", value: "all" },
      { label: "A1", value: "A1" },
      { label: "A2", value: "A2" },
      { label: "B1", value: "B1" },
      { label: "B2", value: "B2" },
      { label: "C1", value: "C1" },
      { label: "C2 (GDS)", value: "C2" },
    ];
  }

  if (selectedTrack === "hsk_3_0") {
    return [
      { label: "Tất cả HSK 3.0", value: "all" },
      { label: "HSK 3.0 Cấp 1", value: "HSK 1" },
      { label: "HSK 3.0 Cấp 3", value: "HSK 3" },
      { label: "HSK 3.0 Cấp 7–9", value: "HSK 7-9" },
    ];
  }

  if (selectedTrack === "tocfl") {
    return [
      { label: "Tất cả TOCFL", value: "all" },
      { label: "TOCFL Band A", value: "Band A (Level 1-2)" },
      { label: "TOCFL Band B", value: "Band B (Level 3-4)" },
    ];
  }

  return [
    { label: "Tất cả cấp độ (HSK & TOCFL)", value: "all" },
    { label: "HSK 1", value: "HSK 1" },
    { label: "HSK 2", value: "HSK 2" },
    { label: "HSK 3", value: "HSK 3" },
    { label: "HSK 4", value: "HSK 4" },
    { label: "HSK 5", value: "HSK 5" },
    { label: "HSK 6", value: "HSK 6" },
    { label: "HSK 7–9", value: "HSK 7-9" },
    { label: "TOCFL Band A", value: "Band A (Level 1-2)" },
    { label: "TOCFL Band B", value: "Band B (Level 3-4)" },
  ];
}

export function filterExaminations(
  exams: Examination[],
  params: { track: string; level: string }
): Examination[] {
  const { track, level } = params;

  return exams.filter((exam) => {
    if (track !== "all") {
      const trackNorm = track.toLowerCase();
      const fwNorm = exam.examFramework.toLowerCase();
      if (fwNorm !== trackNorm && !fwNorm.includes(trackNorm)) return false;
    }

    if (level !== "all") {
      const lvlNorm = level.toLowerCase().trim();
      const examLvlNorm = exam.levelCode.toLowerCase().trim();
      const stripHsk = (s: string) => s.replace(/^hsk\s*/i, "").trim();
      const exactMatch = examLvlNorm === lvlNorm || examLvlNorm.includes(lvlNorm);
      const hskNumericMatch =
        exam.languageCode === "zh" &&
        (exam.examFramework.includes("hsk") || lvlNorm.startsWith("hsk")) &&
        stripHsk(examLvlNorm) === stripHsk(lvlNorm);
      if (!exactMatch && !hskNumericMatch) return false;
    }

    return true;
  });
}

/**
 * Indexes real learner exam attempts & results strictly scoped to the current language.
 * Expired in-progress attempts are excluded from active resume cards.
 * Pending-review results are never counted as passed or best-score evidence.
 */
export function indexLearnerExamStatus(params: {
  exams: Examination[];
  attempts: ExamAttempt[];
  results: ExamResult[];
  language: LanguageCode;
  nowMs?: number;
}): ExamCenterStatusIndex {
  const { exams, attempts, results, language, nowMs = Date.now() } = params;
  const examById = new Map<string, Examination>(
    exams.filter((e) => e.languageCode === language).map((e) => [e.id, e])
  );

  const statusByExamId = new Map<string, PerExamLearnerStatus>();
  const ensure = (examId: string): PerExamLearnerStatus => {
    let entry = statusByExamId.get(examId);
    if (!entry) {
      entry = {
        hasInProgress: false,
        inProgressAttemptId: null,
        attemptsCount: 0,
        bestPercentage: null,
        hasPassed: false,
        hasPendingReview: false,
        latestAttemptId: null,
      };
      statusByExamId.set(examId, entry);
    }
    return entry;
  };

  const inProgressItems: InProgressExamResumeItem[] = [];

  for (const attempt of attempts) {
    const exam = examById.get(attempt.examinationId);
    if (!exam) continue;

    const entry = ensure(exam.id);
    entry.attemptsCount += 1;

    if (attempt.status === "in_progress") {
      const expiresMs = new Date(attempt.expiresAt).getTime();
      if (Number.isFinite(expiresMs) && expiresMs > nowMs) {
        entry.hasInProgress = true;
        entry.inProgressAttemptId = attempt.id;
        const answeredCount = attempt.answers
          ? Object.values(attempt.answers).filter(
              (a) => a && a.studentAnswer !== undefined && a.studentAnswer !== null && String(a.studentAnswer).trim() !== ""
            ).length
          : 0;
        inProgressItems.push({
          attemptId: attempt.id,
          examinationId: exam.id,
          examinationTitle: exam.title,
          levelCode: exam.levelCode,
          frameworkLabel: getExamFrameworkLabel(exam.examFramework),
          remainingMinutes: Math.max(1, Math.ceil((expiresMs - nowMs) / 60_000)),
          answeredCount,
        });
      }
    }
  }

  const langResults = results.filter((r) => r.languageCode === language);
  const sortedLangResults = [...langResults].sort(
    (a, b) => new Date(b.gradedAt).getTime() - new Date(a.gradedAt).getTime()
  );

  let completedGradedCount = 0;
  let passedCount = 0;
  let bestScorePercent: number | null = null;

  for (const res of sortedLangResults) {
    const entry = ensure(res.examinationId);
    if (!entry.latestAttemptId) {
      entry.latestAttemptId = res.attemptId;
    }

    if (res.gradingStatus === "pending_review") {
      entry.hasPendingReview = true;
      continue;
    }

    completedGradedCount += 1;
    const pct = Math.round(res.percentage);
    if (res.isPassed) {
      passedCount += 1;
      entry.hasPassed = true;
    }
    if (entry.bestPercentage === null || pct > entry.bestPercentage) {
      entry.bestPercentage = pct;
    }
    if (bestScorePercent === null || pct > bestScorePercent) {
      bestScorePercent = pct;
    }
  }

  return {
    inProgressItems,
    statusByExamId,
    overview: {
      totalAvailableExams: examById.size,
      completedGradedCount,
      passedCount,
      bestScorePercent,
      inProgressCount: inProgressItems.length,
    },
  };
}
