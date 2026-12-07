import type { ExamResult, LanguageCode } from "@/types";
import type { LearningSummaryResponse } from "@/lib/db/browser-learning-client";
import type { SkillPracticeLogRecord } from "@/app/api/skills/practice-log/route";

export interface SkillReadinessMetric {
  skill: "reading" | "listening" | "writing" | "speaking";
  labelVi: string;
  averagePercentage: number | null;
  sampleCount: number;
  status: "strong" | "developing" | "needs_focus" | "no_data";
}

export interface ExamTrendPoint {
  attemptId: string;
  examinationId: string;
  dateIso: string;
  percentage: number;
  isPassed: boolean;
  gradingStatus?: string;
}

export interface RecommendedAction {
  id: string;
  category: "lesson" | "srs" | "skill" | "exam";
  titleVi: string;
  descriptionVi: string;
  href: string;
  priority: "high" | "medium";
}

export interface LearnerAnalyticsReport {
  languageCode: LanguageCode;
  skillMetrics: SkillReadinessMetric[];
  strongestSkill: SkillReadinessMetric | null;
  weakestSkill: SkillReadinessMetric | null;
  examTrend: ExamTrendPoint[];
  latestExamDelta: number | null;
  completedLessonsCount: number;
  dueSrsCount: number;
  recommendations: RecommendedAction[];
}

const SKILL_META: Array<{ skill: "reading" | "listening" | "writing" | "speaking"; de: string; zh: string }> = [
  { skill: "reading", de: "Lesen (Đọc hiểu)", zh: "阅读 (Đọc hiểu)" },
  { skill: "listening", de: "Hören (Nghe hiểu)", zh: "听力 (Nghe hiểu)" },
  { skill: "writing", de: "Schreiben (Viết)", zh: "书写/写作 (Viết)" },
  { skill: "speaking", de: "Sprechen (Nói)", zh: "口语 (Nói)" },
];

function inferLanguageFromSlug(idOrSlug: string | null | undefined): LanguageCode | null {
  if (!idOrSlug) return null;
  const lower = idOrSlug.toLowerCase();
  if (/(^|[_-])de([_-]|$)/.test(lower) || lower.includes("goethe") || lower.includes("telc") || lower.includes("cefr")) {
    return "de";
  }
  if (/(^|[_-])zh([_-]|$)/.test(lower) || lower.includes("hsk") || lower.includes("tocfl")) {
    return "zh";
  }
  return null;
}

/**
 * Pure, deterministic Learner Analytics Engine (Section X).
 * Computes 4-skill readiness, exam trend, weak-skill diagnosis, and personalized
 * next-step recommendations strictly from REAL persisted learner data (zero mock/fake numbers).
 */
export function buildLearnerAnalyticsReport(params: {
  language: LanguageCode;
  summary: LearningSummaryResponse | null;
  skillLogs?: SkillPracticeLogRecord[];
  dueSrsCount?: number;
}): LearnerAnalyticsReport {
  const { language, summary, skillLogs = [], dueSrsCount = 0 } = params;

  const langExamResults: ExamResult[] = (summary?.examResults ?? []).filter(
    (r) => r.languageCode === language
  );

  const langLogs = skillLogs.filter((l) => l.languageCode === language);

  // Aggregate real scores per skill across graded exam sections + 4-skill studio practice logs
  const buckets = new Map<
    "reading" | "listening" | "writing" | "speaking",
    { totalPct: number; count: number }
  >();

  for (const res of langExamResults) {
    if (res.gradingStatus === "pending_review") continue;
    for (const sec of Object.values(res.sectionScores || {})) {
      if (
        sec.skill === "reading" ||
        sec.skill === "listening" ||
        sec.skill === "writing" ||
        sec.skill === "speaking"
      ) {
        if (sec.maxScore <= 0) continue;
        const pct = Math.round((sec.score / sec.maxScore) * 100);
        const cur = buckets.get(sec.skill) ?? { totalPct: 0, count: 0 };
        cur.totalPct += pct;
        cur.count += 1;
        buckets.set(sec.skill, cur);
      }
    }
  }

  for (const log of langLogs) {
    const cur = buckets.get(log.skill) ?? { totalPct: 0, count: 0 };
    cur.totalPct += log.percentage;
    cur.count += 1;
    buckets.set(log.skill, cur);
  }

  const skillMetrics: SkillReadinessMetric[] = SKILL_META.map((m) => {
    const agg = buckets.get(m.skill);
    if (!agg || agg.count === 0) {
      return {
        skill: m.skill,
        labelVi: language === "de" ? m.de : m.zh,
        averagePercentage: null,
        sampleCount: 0,
        status: "no_data",
      };
    }
    const avg = Math.round(agg.totalPct / agg.count);
    const status = avg >= 75 ? "strong" : avg >= 60 ? "developing" : "needs_focus";
    return {
      skill: m.skill,
      labelVi: language === "de" ? m.de : m.zh,
      averagePercentage: avg,
      sampleCount: agg.count,
      status,
    };
  });

  const populatedSkills = skillMetrics.filter((s) => s.averagePercentage !== null);
  const sortedByScore = [...populatedSkills].sort(
    (a, b) => (b.averagePercentage ?? 0) - (a.averagePercentage ?? 0)
  );
  const strongestSkill = sortedByScore[0] ?? null;
  const weakestSkill =
    sortedByScore.length >= 2
      ? sortedByScore[sortedByScore.length - 1]
      : sortedByScore.length === 1 && (sortedByScore[0].averagePercentage ?? 100) < 70
        ? sortedByScore[0]
        : null;

  // Exam progression trend (chronological oldest -> newest; exclude ungraded pending_review results)
  const examTrend: ExamTrendPoint[] = [...langExamResults]
    .filter((r) => r.gradingStatus !== "pending_review")
    .sort((a, b) => new Date(a.gradedAt).getTime() - new Date(b.gradedAt).getTime())
    .map((r) => ({
      attemptId: r.attemptId,
      examinationId: r.examinationId,
      dateIso: r.gradedAt,
      percentage: Math.round(r.percentage),
      isPassed: r.isPassed,
      gradingStatus: r.gradingStatus,
    }));

  const latestExamDelta =
    examTrend.length >= 2
      ? examTrend[examTrend.length - 1].percentage - examTrend[examTrend.length - 2].percentage
      : null;

  const completedLessonsCount = (summary?.lessonProgressDetails ?? []).filter((d) => {
    if (!d.isCompleted) return false;
    const lang = inferLanguageFromSlug(d.lessonSlug) ?? inferLanguageFromSlug(d.lessonId);
    return lang === language;
  }).length;

  // Build actionable next-step recommendations based strictly on observed gaps
  const recommendations: RecommendedAction[] = [];

  if (dueSrsCount > 0) {
    recommendations.push({
      id: "rec_srs_due",
      category: "srs",
      titleVi: `Ôn ngay ${dueSrsCount} từ vựng đến hạn SRS`,
      descriptionVi: "Ôn lại thẻ từ đến hạn giúp giữ trí nhớ dài hạn trước khi học thêm từ mới.",
      href: `/vocabulary?lang=${language}`,
      priority: "high",
    });
  }

  if (weakestSkill) {
    const skillRouteMap: Record<SkillReadinessMetric["skill"], string> = {
      reading: `/reading?lang=${language}`,
      listening: `/listening?lang=${language}`,
      writing: `/writing?lang=${language}`,
      speaking: `/speaking?lang=${language}`,
    };
    recommendations.push({
      id: `rec_weak_skill_${weakestSkill.skill}`,
      category: "skill",
      titleVi: `Cải thiện kỹ năng ${weakestSkill.labelVi} (${weakestSkill.averagePercentage}%)`,
      descriptionVi: "Đây là kỹ năng có điểm trung bình thấp nhất của bạn. Luyện thêm 10 câu chuyên sâu để nâng độ chắc.",
      href: skillRouteMap[weakestSkill.skill],
      priority: "high",
    });
  } else {
    recommendations.push({
      id: "rec_practice_4skills",
      category: "skill",
      titleVi: "Khởi động luyện 4 kỹ năng chuyên sâu",
      descriptionVi: "Hoàn thành ít nhất 1 phiên Đọc hoặc Nghe để hệ thống đo chính xác điểm mạnh/điểm yếu của bạn.",
      href: `/reading?lang=${language}`,
      priority: "medium",
    });
  }

  recommendations.push({
    id: "rec_mock_exam",
    category: "exam",
    titleVi:
      language === "de"
        ? "Thử sức đề thi chuẩn Goethe-Zertifikat"
        : "Thử sức đề thi HSK 2.0 / HSK 3.0",
    descriptionVi:
      examTrend.length === 0
        ? "Bạn chưa có bài thi thử nào ở ngôn ngữ này. Làm thử 1 đề (hoặc 1 mô-đun) để đánh giá trình độ thực tế."
        : `Lần thi gần nhất đạt ${examTrend[examTrend.length - 1].percentage}%. Hãy chọn bộ đề phiên bản khác để nâng điểm.`,
    href: `/exams?lang=${language}`,
    priority: examTrend.length === 0 ? "medium" : "high",
  });

  if (completedLessonsCount < 3) {
    recommendations.push({
      id: "rec_next_course",
      category: "lesson",
      titleVi: "Tiếp tục lộ trình bài học theo chủ đề",
      descriptionVi: `Bạn đã hoàn thành ${completedLessonsCount} bài học ${language === "de" ? "tiếng Đức" : "tiếng Trung"}. Mở chương trình chuẩn để học sâu ngữ pháp & hội thoại.`,
      href: `/courses?lang=${language}`,
      priority: "medium",
    });
  }

  return {
    languageCode: language,
    skillMetrics,
    strongestSkill,
    weakestSkill,
    examTrend,
    latestExamDelta,
    completedLessonsCount,
    dueSrsCount,
    recommendations: recommendations.slice(0, 3),
  };
}
