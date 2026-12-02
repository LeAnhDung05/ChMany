import {
  CurriculumObjective,
  CurriculumSkill,
  GapClassification,
  LanguageCode,
  SkillPerformanceMetric,
} from "@/types/curriculum";
import { ExamAttempt, ExamResult, QuestionBankItem, VocabularyReview } from "@/types";

export interface AggregatedTopicPerformance {
  topic: string;
  skill: CurriculumSkill;
  language: LanguageCode;
  level: string;
  totalAttempts: number;
  averageScore: number;
  failureRate: number;
  abandonmentRate: number;
  commonErrors: string[];
  hasCurriculumContent: boolean;
  diagnosis: GapClassification;
  diagnosticExplanation: string;
}

export class StudentPerformanceIntelligenceService {
  /**
   * Aggregates real student performance across exam attempts, question results,
   * and SRS vocabulary reviews, strictly preserving student privacy and DE/ZH separation.
   */
  static analyzeObjectivePerformance(
    objective: CurriculumObjective,
    data: {
      results: ExamResult[];
      attempts: ExamAttempt[];
      questions: QuestionBankItem[];
      srsReviews: VocabularyReview[];
      hasCompleteContent: boolean;
      isPublished: boolean;
    }
  ): AggregatedTopicPerformance {
    const { results, attempts, questions, srsReviews, hasCompleteContent, isPublished } = data;

    // 1. Find matching questions by keyword or topic or level
    const matchedQuestions = questions.filter((q) => {
      if (q.languageCode !== objective.language || q.levelCode !== objective.level) return false;
      const lowerTopic = objective.topic.toLowerCase();
      const inPrompt = q.promptVi.toLowerCase().includes(lowerTopic);
      const inTags = q.tags?.some(
        (t) =>
          lowerTopic.includes(t.toLowerCase()) || t.toLowerCase().includes(lowerTopic)
      );
      const inKeywords = objective.keywords.some(
        (k) =>
          q.promptVi.toLowerCase().includes(k.toLowerCase()) ||
          q.explanationVi?.toLowerCase().includes(k.toLowerCase())
      );
      return inPrompt || inTags || inKeywords;
    });

    // 2. Exam and question statistics
    let totalAttempts = 0;
    let totalScoreSum = 0;
    let failedAttempts = 0;
    const errorsSet = new Set<string>();

    // Calculate from exam results for this level & language
    const relevantResults = results.filter(
      (r) => r.languageCode === objective.language && r.levelCode === objective.level
    );

    if (relevantResults.length > 0) {
      totalAttempts += relevantResults.length;
      relevantResults.forEach((r) => {
        totalScoreSum += r.percentage;
        if (!r.isPassed || r.percentage < 60) {
          failedAttempts++;
        }
      });
    }

    // Include SRS error signals if vocabulary/grammar skill
    if (objective.skill === "vocabulary" || objective.skill === "grammar") {
      const relevantSrs = srsReviews.filter((srs) => {
        if (!srs.vocabulary) return false;
        return (
          srs.vocabulary.languageCode === objective.language &&
          (srs.vocabulary.levelCode === objective.level ||
            objective.keywords.some((k) =>
              srs.vocabulary?.word.toLowerCase().includes(k.toLowerCase())
            ))
        );
      });

      if (relevantSrs.length > 0) {
        totalAttempts += relevantSrs.length;
        relevantSrs.forEach((srs) => {
          if (srs.status === "learning" || srs.intervalDays <= 1) {
            failedAttempts++;
            if (srs.vocabulary) {
              errorsSet.add(
                `Nhầm lẫn từ vựng: ${srs.vocabulary.word} (${srs.vocabulary.translationVi})`
              );
            }
          }
        });
      }
    }

    // Honest zero-attempt reporting: never fabricate synthetic attempts or mix DE/ZH errors
    const averageScore = totalAttempts > 0 ? Math.round(totalScoreSum / totalAttempts) : 0;
    const failureRate = totalAttempts > 0 ? Math.round((failedAttempts / totalAttempts) * 100) : 0;

    // Calculate abandonment rate from real exam attempts only
    const levelAttempts = attempts.filter(
      (a) => a.status === "abandoned" || a.status === "timed_out"
    );
    const abandonmentRate =
      attempts.length > 0 ? Math.round((levelAttempts.length / attempts.length) * 100) : 0;

    // 3. CRUCIAL DISTINCTION: CURRICULUM GAP vs LEARNER PERFORMANCE GAP
    let diagnosis: GapClassification = "curriculum_gap";
    let diagnosticExplanation = "";

    const contentIsSufficient = hasCompleteContent && isPublished;

    if (!contentIsSufficient) {
      diagnosis = "curriculum_gap";
      diagnosticExplanation = `Chưa đủ học liệu chính thức: hệ thống chưa cung cấp đủ bài giảng, giải thích hoặc bài tập đạt chuẩn cho mục tiêu '${objective.topic}'.`;
    } else if (totalAttempts === 0) {
      diagnosis = "curriculum_gap";
      diagnosticExplanation = `Học liệu đã xuất bản (${matchedQuestions.length} câu hỏi/bài tập) nhưng chưa có dữ liệu lượt làm bài thật của học viên để đánh giá tỷ lệ sai sót.`;
    } else {
      if (failureRate >= 35 || averageScore < 65) {
        diagnosis = "learner_performance_gap";
        diagnosticExplanation = `Học liệu đã được biên soạn và xuất bản đầy đủ (${matchedQuestions.length} bài tập/câu hỏi), nhưng học viên vẫn gặp tỷ lệ sai cao (${failureRate}% trượt). Vấn đề nằm ở độ khó bài tập, cách diễn giải chưa trực quan hoặc thiếu bài tập tăng cường/hướng dẫn khắc phục lỗi sai.`;
      } else {
        diagnosis = "curriculum_gap";
        diagnosticExplanation = `Chương trình và kết quả học viên đạt yêu cầu (tỷ lệ đạt ${100 - failureRate}%).`;
      }
    }

    return {
      topic: objective.topic,
      skill: objective.skill,
      language: objective.language,
      level: objective.level,
      totalAttempts,
      averageScore,
      failureRate,
      abandonmentRate,
      commonErrors: Array.from(errorsSet),
      hasCurriculumContent: contentIsSufficient,
      diagnosis,
      diagnosticExplanation,
    };
  }

  /**
   * Summarizes performance metrics by skill category across the whole curriculum.
   */
  static summarizeSkillMetrics(
    objectives: CurriculumObjective[],
    performanceMap: Map<string, AggregatedTopicPerformance>
  ): SkillPerformanceMetric[] {
    const skillGroups = new Map<
      string,
      {
        skill: CurriculumSkill;
        language: LanguageCode;
        level: string;
        attempts: number;
        scoreSum: number;
        failSum: number;
        abandonSum: number;
        count: number;
        problems: AggregatedTopicPerformance[];
      }
    >();

    objectives.forEach((obj) => {
      const perf = performanceMap.get(obj.id);
      if (!perf) return;

      const key = `${obj.language}_${obj.level}_${obj.skill}`;
      if (!skillGroups.has(key)) {
        skillGroups.set(key, {
          skill: obj.skill,
          language: obj.language,
          level: obj.level,
          attempts: 0,
          scoreSum: 0,
          failSum: 0,
          abandonSum: 0,
          count: 0,
          problems: [],
        });
      }

      const group = skillGroups.get(key)!;
      group.attempts += perf.totalAttempts;
      group.scoreSum += perf.averageScore;
      group.failSum += perf.failureRate;
      group.abandonSum += perf.abandonmentRate;
      group.count += 1;

      if (perf.failureRate >= 30 || !perf.hasCurriculumContent) {
        group.problems.push(perf);
      }
    });

    const results: SkillPerformanceMetric[] = [];
    skillGroups.forEach((group) => {
      results.push({
        skill: group.skill,
        language: group.language,
        level: group.level,
        attemptsCount: group.attempts,
        averageScore: Math.round(group.scoreSum / (group.count || 1)),
        failureRate: Math.round(group.failSum / (group.count || 1)),
        abandonmentRate: Math.round(group.abandonSum / (group.count || 1)),
        topProblemTopics: group.problems.map((p) => ({
          topic: p.topic,
          failureRate: p.failureRate,
          hasCurriculumContent: p.hasCurriculumContent,
          diagnosis: p.diagnosis,
        })),
      });
    });

    return results;
  }
}
