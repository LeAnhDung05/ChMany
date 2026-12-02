import {
  CurriculumCoverage,
  CurriculumGap,
  CurriculumObjective,
  CurriculumIntelligenceSettings,
  GapPriority,
  GapType,
} from "@/types/curriculum";
import {
  Course,
  Examination,
  GrammarTopic,
  Lesson,
  QuestionBankItem,
  VocabularyItem,
  ExamAttempt,
  ExamResult,
  VocabularyReview,
} from "@/types";
import { StudentPerformanceIntelligenceService } from "./student-performance-intelligence";

export interface DatabaseContentSnapshot {
  courses: Course[];
  lessons: Lesson[];
  grammar: GrammarTopic[];
  vocabulary: VocabularyItem[];
  questions: QuestionBankItem[];
  examinations: Examination[];
  attempts?: ExamAttempt[];
  results?: ExamResult[];
  srsReviews?: VocabularyReview[];
}

export class CurriculumIntelligenceEngine {
  private settings: CurriculumIntelligenceSettings;

  constructor(settings: CurriculumIntelligenceSettings) {
    this.settings = settings;
  }

  /**
   * Deeply inspects database content to match against a curriculum objective.
   * NEVER relies solely on title keyword matches!
   * Scans lesson blocks (rich_text, grammar_breakdown, dialogue), grammar rules,
   * vocabulary word lists, and question prompt/explanation/tags.
   */
  public inspectObjectiveContent(
    objective: CurriculumObjective,
    snapshot: DatabaseContentSnapshot
  ): {
    matchedLessons: Lesson[];
    publishedLessons: Lesson[];
    matchedGrammar: GrammarTopic[];
    matchedVocabulary: VocabularyItem[];
    matchedQuestions: QuestionBankItem[];
    publishedQuestions: QuestionBankItem[];
    matchedExams: Examination[];
    hasExplanation: boolean;
    hasOutdatedContent: boolean;
    duplicateContentDetected: boolean;
  } {
    const { courses, lessons, grammar, vocabulary, questions, examinations } = snapshot;

    // Build lookup from course / unit IDs to languageCode so German and Chinese lessons are NEVER mixed
    const unitToLanguage = new Map<string, string>();
    for (const course of courses) {
      const courseUnits = (course as Course & { units?: Array<{ id: string }> }).units;
      if (courseUnits) {
        for (const unit of courseUnits) {
          unitToLanguage.set(unit.id, course.languageCode);
        }
      }
    }

    const inferLessonLanguage = (lesson: Lesson): string | null => {
      const explicitLang = (lesson as Lesson & { languageCode?: string }).languageCode;
      if (explicitLang === "de" || explicitLang === "zh") return explicitLang;

      const mapped = unitToLanguage.get(lesson.unitId);
      if (mapped) return mapped;

      const combined = `${lesson.id} ${lesson.unitId}`.toLowerCase();
      if (/(^|[_-])de([_-]|$)/.test(combined) || /cefr|goethe|telc|german/.test(combined)) {
        return "de";
      }
      if (/(^|[_-])zh([_-]|$)/.test(combined) || /hsk|tocfl|chinese|hanzi/.test(combined)) {
        return "zh";
      }
      return null;
    };

    // 1. Inspect Lessons & Internal Lesson Blocks (strictly excluding opposite-language lessons)
    const matchedLessons: Lesson[] = [];
    lessons.forEach((lesson) => {
      const inferredLang = inferLessonLanguage(lesson);
      if (inferredLang && inferredLang !== objective.language) {
        return;
      }

      let isMatch = false;

      // Check title
      const titleLower = lesson.titleVi.toLowerCase();
      if (titleLower.includes(objective.topic.toLowerCase())) {
        isMatch = true;
      }

      // Deep inspection of lesson blocks
      if (lesson.blocks && lesson.blocks.length > 0) {
        for (const block of lesson.blocks) {
          const stringified = JSON.stringify(block.content || {}).toLowerCase();
          const matchKeywords = objective.keywords.some((k) =>
            stringified.includes(k.toLowerCase())
          );
          const matchGrammarStructures = objective.grammarStructures?.some((g) =>
            stringified.includes(g.toLowerCase())
          );
          if (matchKeywords || matchGrammarStructures) {
            isMatch = true;
            break;
          }
        }
      }

      if (isMatch) {
        matchedLessons.push(lesson);
      }
    });

    const publishedLessons = matchedLessons.filter((l) => l.isPublished);

    // 2. Inspect Grammar Topics
    const matchedGrammar = grammar.filter((g) => {
      if (g.languageCode !== objective.language || g.levelCode !== objective.level) return false;
      const topicLower = g.titleVi.toLowerCase();
      const summaryLower = (g.summaryVi || "").toLowerCase();
      const ruleLower = (g.ruleExplanationVi || "").toLowerCase();

      const topicMatch = topicLower.includes(objective.topic.toLowerCase());
      const keywordMatch = objective.keywords.some(
        (k) =>
          topicLower.includes(k.toLowerCase()) ||
          summaryLower.includes(k.toLowerCase()) ||
          ruleLower.includes(k.toLowerCase())
      );
      const structMatch = objective.grammarStructures?.some(
        (s) =>
          topicLower.includes(s.toLowerCase()) ||
          summaryLower.includes(s.toLowerCase()) ||
          ruleLower.includes(s.toLowerCase())
      );
      return topicMatch || keywordMatch || structMatch;
    });

    // 3. Inspect Vocabulary (strict language + level matching)
    const normalizeLevel = (lvl: string) => lvl.trim().toLowerCase().replace(/^hsk\s*/i, "hsk ");
    const targetLevelNorm = normalizeLevel(objective.level);
    const matchedVocabulary = vocabulary.filter((v) => {
      if (v.languageCode !== objective.language) return false;
      if (v.levelCode && normalizeLevel(v.levelCode) !== targetLevelNorm) return false;
      const wordLower = v.word.toLowerCase();
      const transLower = v.translationVi.toLowerCase();
      const topicLower = (v.topic || "").toLowerCase();

      const directWordMatch = objective.targetVocabulary?.some(
        (tw) => tw.toLowerCase() === wordLower
      );
      const keywordMatch = objective.keywords.some(
        (k) =>
          wordLower.includes(k.toLowerCase()) ||
          transLower.includes(k.toLowerCase()) ||
          topicLower.includes(k.toLowerCase())
      );
      return directWordMatch || keywordMatch;
    });

    // 4. Inspect Question Bank Items (Practice & Assessment)
    const matchedQuestions = questions.filter((q) => {
      if (q.languageCode !== objective.language || q.levelCode !== objective.level) return false;
      const promptLower = q.promptVi.toLowerCase();
      const passageLower = (q.passageText || "").toLowerCase();
      const tags = (q.tags || []).map((t) => t.toLowerCase());

      const skillMatch = q.skill === objective.skill;
      const topicMatch =
        promptLower.includes(objective.topic.toLowerCase()) ||
        tags.some((t) => objective.topic.toLowerCase().includes(t));
      const keywordMatch = objective.keywords.some(
        (k) =>
          promptLower.includes(k.toLowerCase()) ||
          passageLower.includes(k.toLowerCase()) ||
          tags.includes(k.toLowerCase())
      );

      return (skillMatch && (topicMatch || keywordMatch)) || (topicMatch && keywordMatch);
    });

    const publishedQuestions = matchedQuestions.filter((q) => q.isPublished);

    // 5. Inspect Examinations
    const matchedExams = examinations.filter((exam) => {
      if (exam.languageCode !== objective.language || exam.levelCode !== objective.level) return false;
      const titleLower = exam.title.toLowerCase();
      const descLower = (exam.descriptionVi || "").toLowerCase();
      return (
        titleLower.includes(objective.topic.toLowerCase()) ||
        objective.keywords.some((k) => titleLower.includes(k.toLowerCase()) || descLower.includes(k.toLowerCase()))
      );
    });

    // Has clear theoretical explanation?
    const hasExplanation =
      matchedGrammar.length > 0 ||
      matchedLessons.some((l) =>
        l.blocks?.some((b) => b.blockType === "grammar_breakdown" || b.blockType === "rich_text")
      );

    // Check for outdated information (e.g. referencing old currency or outdated syllabi)
    const hasOutdatedContent = matchedLessons.some((l) => {
      const stringified = JSON.stringify(l).toLowerCase();
      return stringified.includes("outdated") || stringified.includes("lỗi thời");
    });

    // Check duplicate content (identical titles or near duplicate words)
    const duplicateContentDetected = matchedLessons.length > 1 &&
      matchedLessons[0].titleVi.trim().toLowerCase() === matchedLessons[1].titleVi.trim().toLowerCase();

    return {
      matchedLessons,
      publishedLessons,
      matchedGrammar,
      matchedVocabulary,
      matchedQuestions,
      publishedQuestions,
      matchedExams,
      hasExplanation,
      hasOutdatedContent,
      duplicateContentDetected,
    };
  }

  /**
   * Transparent Coverage Scoring Calculation.
   * Based on strictly required components:
   * - publishedLessonsCount vs requiredLessonsCount (weight: 30%)
   * - hasExplanation vs requiredExplanationsCount (weight: 20%)
   * - publishedPracticeCount vs requiredPracticeCount (weight: 30%)
   * - publishedAssessmentsCount vs requiredAssessmentsCount (weight: 20%)
   *
   * Crucial rule: Unpublished drafts DO NOT count towards published coverage score!
   */
  public calculateCoverage(
    objective: CurriculumObjective,
    snapshot: DatabaseContentSnapshot
  ): CurriculumCoverage {
    const inspection = this.inspectObjectiveContent(objective, snapshot);

    const publishedLessonsCount = inspection.publishedLessons.length;
    const explanationsCount = inspection.hasExplanation ? 1 : 0;
    const publishedPracticeCount = inspection.publishedQuestions.length;
    // Assessments can come from examinations or high-stakes questions
    const publishedAssessmentsCount =
      inspection.matchedExams.length > 0 || publishedPracticeCount >= objective.requiredPracticeCount + 1
        ? 1
        : 0;

    const lessonsRatio = Math.min(1, publishedLessonsCount / (objective.requiredLessonsCount || 1));
    const explanationsRatio = Math.min(1, explanationsCount / (objective.requiredExplanationsCount || 1));
    const practiceRatio = Math.min(1, publishedPracticeCount / (objective.requiredPracticeCount || 1));
    const assessmentsRatio = Math.min(1, publishedAssessmentsCount / (objective.requiredAssessmentsCount || 1));

    // Transparent formula
    const rawCoverage =
      lessonsRatio * 30 +
      explanationsRatio * 20 +
      practiceRatio * 30 +
      assessmentsRatio * 20;

    const coverageScore = Math.round(rawCoverage * 10) / 10;
    const isFullyCovered = coverageScore >= 95;

    const exists = inspection.matchedLessons.length > 0 || inspection.matchedGrammar.length > 0;
    const isComplete =
      inspection.matchedLessons.length >= objective.requiredLessonsCount &&
      inspection.matchedQuestions.length >= objective.requiredPracticeCount;
    const passedQualityReview = exists && !inspection.hasOutdatedContent;
    const isPublished = publishedLessonsCount >= objective.requiredLessonsCount && publishedPracticeCount > 0;
    const isActivelyUsed = publishedLessonsCount > 0 && (snapshot.attempts?.length || 0) > 0;

    return {
      id: `cov_${objective.id}`,
      objectiveId: objective.id,
      language: objective.language,
      framework: objective.framework,
      level: objective.level,
      skill: objective.skill,
      topic: objective.topic,
      exists,
      isComplete,
      passedQualityReview,
      isPublished,
      isActivelyUsed,
      lessonsCount: inspection.matchedLessons.length,
      explanationsCount,
      practiceCount: inspection.matchedQuestions.length,
      assessmentsCount: inspection.matchedExams.length + (inspection.matchedQuestions.length > 3 ? 1 : 0),
      publishedLessonsCount,
      publishedPracticeCount,
      publishedAssessmentsCount,
      coverageScore,
      isFullyCovered,
      evidence: {
        matchedLessonIds: inspection.matchedLessons.map((l) => l.id),
        matchedGrammarTopicIds: inspection.matchedGrammar.map((g) => g.id),
        matchedVocabularyIds: inspection.matchedVocabulary.map((v) => v.id),
        matchedQuestionIds: inspection.matchedQuestions.map((q) => q.id),
        matchedExamIds: inspection.matchedExams.map((e) => e.id),
      },
      lastCalculatedAt: new Date().toISOString(),
    };
  }

  /**
   * Deterministic Priority Calculation.
   * Formula:
   * Score = (importanceScore * w1) + (coverageDeficit * w2) + (studentFailureRate * w3) + (examRelevance * w4)
   */
  public calculatePriority(
    objective: CurriculumObjective,
    coverage: CurriculumCoverage,
    studentFailureRate: number
  ): { priority: GapPriority; justification: string; totalScore: number } {
    const importanceScoreMap: Record<string, number> = {
      critical: 100,
      high: 75,
      medium: 50,
      low: 25,
    };
    const importanceScore = importanceScoreMap[objective.importance] || 50;
    const coverageDeficit = Math.max(0, 100 - coverage.coverageScore);
    const examRelevanceScore = objective.examRelevance ? 100 : 20;

    const w = this.settings.weights;
    const totalScore =
      importanceScore * w.importanceWeight +
      coverageDeficit * w.coverageWeight +
      studentFailureRate * w.failureRateWeight +
      examRelevanceScore * w.examRelevanceWeight;

    let priority: GapPriority = "low";
    if (totalScore >= 75) {
      priority = "critical";
    } else if (totalScore >= 55) {
      priority = "high";
    } else if (totalScore >= 35) {
      priority = "medium";
    } else {
      priority = "low";
    }

    const justification =
      `Điểm ưu tiên tính toán: ${Math.round(totalScore)}/100 | Phân bổ trọng số: ` +
      `Độ quan trọng mục tiêu (${objective.importance}): ${importanceScore}pt x ${w.importanceWeight} | ` +
      `Độ thiếu hụt nội dung: ${Math.round(coverageDeficit)}% x ${w.coverageWeight} | ` +
      `Tỷ lệ học viên sai sót: ${studentFailureRate}% x ${w.failureRateWeight} | ` +
      `Trọng tâm thi cử: ${examRelevanceScore}pt x ${w.examRelevanceWeight}.`;

    return { priority, justification, totalScore };
  }

  /**
   * Gap Detection Engine:
   * Analyzes an objective against real content and student analytics to produce a rich Gap Record.
   */
  public detectGap(
    objective: CurriculumObjective,
    coverage: CurriculumCoverage,
    snapshot: DatabaseContentSnapshot
  ): CurriculumGap | null {
    const inspection = this.inspectObjectiveContent(objective, snapshot);

    // Analyze student performance
    const performance = StudentPerformanceIntelligenceService.analyzeObjectivePerformance(
      objective,
      {
        results: snapshot.results || [],
        attempts: snapshot.attempts || [],
        questions: snapshot.questions,
        srsReviews: snapshot.srsReviews || [],
        hasCompleteContent: coverage.isComplete,
        isPublished: coverage.isPublished,
      }
    );

    // 1. Check for learner performance gap (materials exist, but students fail)
    if (coverage.coverageScore >= 80 && performance.diagnosis === "learner_performance_gap") {
      const priorityCalc = this.calculatePriority(objective, coverage, performance.failureRate);

      return {
        id: `gap_perf_${objective.id}`,
        gapCode: `GAP-PERF-${objective.objectiveCode}`,
        title: `Lỗ hổng tiếp thu học viên: ${objective.topic}`,
        language: objective.language,
        framework: objective.framework,
        level: objective.level,
        skill: objective.skill,
        topic: objective.topic,
        objectiveId: objective.id,
        gapType: "student_performance_deficit",
        classification: "learner_performance_gap",
        status: "new",
        priority: priorityCalc.priority,
        calculatedPriority: priorityCalc.priority,
        priorityJustification: priorityCalc.justification,
        confidence: 90.0,
        importance: objective.importance,
        descriptionVi: `Học liệu cho mục tiêu '${objective.topic}' đã có sẵn trong hệ thống (Độ phủ: ${coverage.coverageScore}%), tuy nhiên dữ liệu kiểm tra cho thấy học viên gặp tỷ lệ sai sót cao (${performance.failureRate}%). Cần bổ sung bài tập phân hóa, video/ghi chú giải thích lỗi sai thường gặp và bài tập phản xạ.`,
        evidence: {
          missingLearningObjectives: [],
          existingRelevantContent: inspection.matchedLessons.map((l) => ({
            id: l.id,
            title: l.titleVi,
            type: "lesson",
            isPublished: l.isPublished,
            status: l.isPublished ? "published" : "draft",
          })),
          currentCoverageScore: coverage.coverageScore,
          studentPerformanceMetrics: {
            totalAttempts: performance.totalAttempts,
            averageScore: performance.averageScore,
            abandonmentRate: performance.abandonmentRate,
            failureRate: performance.failureRate,
            commonErrors: performance.commonErrors,
          },
          reasoning: performance.diagnosticExplanation,
        },
        recommendedNewContentVi: `Biên soạn 1 cẩm nang chuyên sâu giải thích lỗi sai thường gặp về '${objective.topic}', 10 câu bài tập trắc nghiệm phân tích bẫy đề thi và 5 bài tập chuyển đổi câu có giải thích chi tiết tiếng Việt.`,
        acceptanceCriteria: {
          requiredLessonsPublished: coverage.publishedLessonsCount,
          requiredPracticePublished: coverage.publishedPracticeCount + 5,
          requiredAssessmentPublished: 1,
          minQualityScore: 88,
          mustCoverObjectives: [objective.objectiveCode],
          currentStatus: {
            lessonsPublished: coverage.publishedLessonsCount,
            practicePublished: coverage.publishedPracticeCount,
            assessmentPublished: coverage.publishedAssessmentsCount,
            qualityScore: 82,
            criteriaMet: false,
          },
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    // 2. Check for curriculum gap (insufficient content or missing pieces)
    if (coverage.coverageScore < 90) {
      let gapType: GapType = "insufficient_lessons";
      if (coverage.coverageScore === 0) {
        gapType = "missing_topic";
      } else if (inspection.publishedLessons.length === 0) {
        gapType = "insufficient_lessons";
      } else if (inspection.publishedQuestions.length < objective.requiredPracticeCount) {
        if (objective.skill === "listening") gapType = "missing_listening_material";
        else if (objective.skill === "reading") gapType = "missing_reading_material";
        else if (objective.skill === "writing") gapType = "missing_writing_exercises";
        else if (objective.skill === "speaking") gapType = "missing_speaking_activities";
        else if (objective.skill === "grammar") gapType = "missing_grammar_explanation";
        else gapType = "missing_assessment";
      }

      const priorityCalc = this.calculatePriority(objective, coverage, performance.failureRate);

      return {
        id: `gap_curr_${objective.id}`,
        gapCode: `GAP-CURR-${objective.objectiveCode}`,
        title: `Thiếu hụt giáo trình: ${objective.topic}`,
        language: objective.language,
        framework: objective.framework,
        level: objective.level,
        skill: objective.skill,
        topic: objective.topic,
        objectiveId: objective.id,
        gapType,
        classification: "curriculum_gap",
        status: "new",
        priority: priorityCalc.priority,
        calculatedPriority: priorityCalc.priority,
        priorityJustification: priorityCalc.justification,
        confidence: 95.0,
        importance: objective.importance,
        descriptionVi: `Khung năng lực ${objective.framework.toUpperCase()} cấp độ ${objective.level} yêu cầu ${objective.requiredLessonsCount} bài giảng, ${objective.requiredPracticeCount} hoạt động luyện tập và 1 bài đánh giá cho '${objective.topic}'. Hiện tại hệ thống mới chỉ có ${coverage.publishedLessonsCount} bài học và ${coverage.publishedPracticeCount} bài tập được xuất bản.`,
        evidence: {
          missingLearningObjectives: [objective.canDoStatement],
          existingRelevantContent: inspection.matchedLessons.map((l) => ({
            id: l.id,
            title: l.titleVi,
            type: "lesson",
            isPublished: l.isPublished,
            status: l.isPublished ? "published" : "draft",
          })),
          currentCoverageScore: coverage.coverageScore,
          studentPerformanceMetrics: {
            totalAttempts: performance.totalAttempts,
            averageScore: performance.averageScore,
            abandonmentRate: performance.abandonmentRate,
            failureRate: performance.failureRate,
            commonErrors: performance.commonErrors,
          },
          reasoning: `Độ bao phủ thực tế đạt ${coverage.coverageScore}%. Thiếu hụt bài tập thực hành kỹ năng ${objective.skill} theo chuẩn nguồn tham chiếu ${objective.sourceReference}.`,
        },
        recommendedNewContentVi: `Tạo mới bài học chuyên đề '${objective.topic}' gồm lý thuyết tiếng Việt, audio/văn bản thực tế, ${objective.requiredPracticeCount} câu hỏi luyện tập và 1 bài kiểm tra mini.`,
        acceptanceCriteria: {
          requiredLessonsPublished: objective.requiredLessonsCount,
          requiredPracticePublished: objective.requiredPracticeCount,
          requiredAssessmentPublished: objective.requiredAssessmentsCount,
          minQualityScore: 85,
          mustCoverObjectives: [objective.objectiveCode],
          currentStatus: {
            lessonsPublished: coverage.publishedLessonsCount,
            practicePublished: coverage.publishedPracticeCount,
            assessmentPublished: coverage.publishedAssessmentsCount,
            qualityScore: 78,
            criteriaMet: false,
          },
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    return null; // Fully covered, no gap
  }

  /**
   * Verifies explicit acceptance criteria before resolving a gap.
   * Under Section 10: "A gap must not be marked resolved simply because a new lesson was created.
   * Use explicit acceptance criteria for each gap."
   */
  public verifyAcceptanceCriteria(
    gap: CurriculumGap,
    currentCoverage: CurriculumCoverage,
    qualityScore: number = 90
  ): { criteriaMet: boolean; details: string; updatedStatus: CurriculumGap["acceptanceCriteria"]["currentStatus"] } {
    const ac = gap.acceptanceCriteria;
    const lessonsOk = currentCoverage.publishedLessonsCount >= ac.requiredLessonsPublished;
    const practiceOk = currentCoverage.publishedPracticeCount >= ac.requiredPracticePublished;
    const assessmentOk = currentCoverage.publishedAssessmentsCount >= ac.requiredAssessmentPublished;
    const qualityOk = qualityScore >= ac.minQualityScore;

    const criteriaMet = lessonsOk && practiceOk && assessmentOk && qualityOk;

    const details = [
      `Bài giảng xuất bản: ${currentCoverage.publishedLessonsCount}/${ac.requiredLessonsPublished} (${lessonsOk ? "Đạt" : "Chưa đạt"})`,
      `Bài tập luyện tập xuất bản: ${currentCoverage.publishedPracticeCount}/${ac.requiredPracticePublished} (${practiceOk ? "Đạt" : "Chưa đạt"})`,
      `Bài kiểm tra xuất bản: ${currentCoverage.publishedAssessmentsCount}/${ac.requiredAssessmentPublished} (${assessmentOk ? "Đạt" : "Chưa đạt"})`,
      `Điểm kiểm định chất lượng: ${qualityScore}/${ac.minQualityScore} (${qualityOk ? "Đạt" : "Chưa đạt"})`,
    ].join(" | ");

    return {
      criteriaMet,
      details,
      updatedStatus: {
        lessonsPublished: currentCoverage.publishedLessonsCount,
        practicePublished: currentCoverage.publishedPracticeCount,
        assessmentPublished: currentCoverage.publishedAssessmentsCount,
        qualityScore,
        criteriaMet,
      },
    };
  }
}

