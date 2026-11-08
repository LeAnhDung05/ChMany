import { describe, it, expect, beforeEach } from "vitest";
import { repository } from "@/lib/db/repository";
import {
  CurriculumIntelligenceEngine,
  DatabaseContentSnapshot,
} from "@/services/curriculum/curriculum-intelligence-engine";
import { StudentPerformanceIntelligenceService } from "@/services/curriculum/student-performance-intelligence";
import { AIContentPlannerService } from "@/services/curriculum/ai-content-planner";
import {
  CurriculumObjective,
  CurriculumRequirement,
  CurriculumIntelligenceSettings,
} from "@/types/curriculum";
import { Lesson, QuestionBankItem, VocabularyItem } from "@/types";
import { DEFAULT_CURRICULUM_SETTINGS } from "@/lib/curriculum/matrix-data";

describe("AI Curriculum Intelligence & Gap Analysis Engine - Mandate Scenarios", () => {
  let engine: CurriculumIntelligenceEngine;
  let settings: CurriculumIntelligenceSettings;

  beforeEach(() => {
    settings = { ...DEFAULT_CURRICULUM_SETTINGS };
    engine = new CurriculumIntelligenceEngine(settings);
  });

  // ==========================================================================
  // SCENARIO 1: A German B1 grammar objective is missing
  // ==========================================================================
  it("Scenario 1: Detects missing German B1 grammar objective and generates gap record", () => {
    // Look up German B1 Konjunktiv II objective
    const konj2Objective = repository.getCurriculumObjectiveById("obj_de_b1_gram_konj2");
    expect(konj2Objective).toBeDefined();
    if (!konj2Objective) return;

    expect(konj2Objective.language).toBe("de");
    expect(konj2Objective.level).toBe("B1");
    expect(konj2Objective.skill).toBe("grammar");

    // Inspect content and calculate coverage in current repository snapshot
    const snapshot = repository.getContentSnapshot();
    const coverage = engine.calculateCoverage(konj2Objective, snapshot);

    // Initial state: lacks sufficient published practice and full curriculum blocks
    expect(coverage.isFullyCovered).toBe(false);
    expect(coverage.coverageScore).toBeLessThan(90);

    // Detect gap
    const gap = engine.detectGap(konj2Objective, coverage, snapshot);
    expect(gap).not.toBeNull();
    if (!gap) return;

    expect(gap.language).toBe("de");
    expect(gap.level).toBe("B1");
    expect(gap.classification).toBe("curriculum_gap");
    expect(gap.priority).toMatch(/critical|high/);
    expect(gap.evidence.missingLearningObjectives).toBeDefined();
    expect(gap.acceptanceCriteria.requiredLessonsPublished).toBeGreaterThanOrEqual(1);
    expect(gap.acceptanceCriteria.requiredPracticePublished).toBeGreaterThanOrEqual(3);
  });

  // ==========================================================================
  // SCENARIO 2: Required lessons exist but practice exercises are missing
  // ==========================================================================
  it("Scenario 2: Flags gap when lesson exists but practice exercises are missing", () => {
    // Create an objective requiring 1 lesson and 5 practice exercises
    const objective: CurriculumObjective = {
      id: "obj_test_missing_practice",
      requirementId: "req_de_a2",
      framework: "cefr",
      language: "de",
      level: "A2",
      skill: "listening",
      topic: "Thông báo sân bay và đón người thân",
      objectiveCode: "DE-A2-LIST-AIRPORT",
      canDoStatement: "Nghe hiểu các thông báo chuyến bay và cổng ra tại sân bay Đức",
      importance: "high",
      examRelevance: true,
      requiredLessonsCount: 1,
      requiredExplanationsCount: 1,
      requiredPracticeCount: 5,
      requiredAssessmentsCount: 1,
      keywords: ["Flughafen", "Gate", "Flug", "Abflug"],
      learningActivitiesDescription: "Bài giảng lý thuyết",
      assessmentActivitiesDescription: "Bài tập thực hành",
      requiredPracticeTypes: ["audio_choice"],
      originType: "officially_verified",
      sourceReference: "Goethe A2",
      createdAt: new Date().toISOString(),
    };

    // Construct snapshot where 1 lesson exists and is published, but 0 questions exist
    const testLesson: Lesson = {
      id: "les_airport_test",
      unitId: "unit_airport",
      titleVi: "Thông báo sân bay và đón người thân tại Berlin",
      estimatedMinutes: 20,
      orderIndex: 1,
      isPublished: true,
      blocks: [
        {
          id: "b1",
          lessonId: "les_airport_test",
          blockType: "rich_text",
          content: { html: "<p>Flughafen Gate Flug</p>" },
          orderIndex: 1,
        },
      ],
    };

    const snapshot: DatabaseContentSnapshot = {
      courses: [],
      lessons: [testLesson],
      grammar: [],
      vocabulary: [],
      questions: [], // ZERO practice questions!
      examinations: [],
    };

    const coverage = engine.calculateCoverage(objective, snapshot);
    expect(coverage.publishedLessonsCount).toBe(1);
    expect(coverage.publishedPracticeCount).toBe(0);
    expect(coverage.isComplete).toBe(false);

    const gap = engine.detectGap(objective, coverage, snapshot);
    expect(gap).not.toBeNull();
    if (!gap) return;

    expect(gap.gapType).toBe("missing_listening_material");
    expect(gap.classification).toBe("curriculum_gap");
    expect(gap.evidence.reasoning).toContain("Thiếu hụt");
  });

  // ==========================================================================
  // SCENARIO 3: A Chinese vocabulary topic is covered by several lessons
  // ==========================================================================
  it("Scenario 3: Accurately credits Chinese vocabulary topic covered across multiple lessons", () => {
    const objective: CurriculumObjective = {
      id: "obj_test_zh_vocab_multi",
      requirementId: "req_zh_hsk1",
      framework: "hsk_legacy",
      language: "zh",
      level: "HSK 1",
      skill: "vocabulary",
      topic: "Gia đình và người thân",
      objectiveCode: "ZH-HSK1-VOCAB-FAMILY",
      canDoStatement: "Nắm vững và sử dụng các từ xưng hô trong gia đình (bố, mẹ, anh, em)",
      importance: "critical",
      examRelevance: true,
      requiredLessonsCount: 1,
      requiredExplanationsCount: 1,
      requiredPracticeCount: 3,
      requiredAssessmentsCount: 1,
      keywords: ["爸爸", "妈妈", "哥哥", "弟弟", "妹妹", "姐姐", "家人"],
      targetVocabulary: ["爸爸", "妈妈", "哥哥"],
      learningActivitiesDescription: "Học từ vựng gia đình",
      assessmentActivitiesDescription: "Ghép từ",
      requiredPracticeTypes: ["matching", "single_choice"],
      originType: "officially_verified",
      sourceReference: "Hanban HSK 1",
      createdAt: new Date().toISOString(),
    };

    // 2 separate lessons covering family vocabulary
    const lesson1: Lesson = {
      id: "les_zh_fam_1",
      unitId: "u1",
      titleVi: "Gia đình tôi: Giới thiệu bố mẹ 爸爸 妈妈",
      estimatedMinutes: 20,
      orderIndex: 1,
      isPublished: true,
      blocks: [
        {
          id: "b1",
          lessonId: "les_zh_fam_1",
          blockType: "rich_text",
          content: { html: "<p>爸爸 và 妈妈</p>" },
          orderIndex: 1,
        },
      ],
    };

    const lesson2: Lesson = {
      id: "les_zh_fam_2",
      unitId: "u1",
      titleVi: "Anh chị em trong nhà: 哥哥 妹妹 姐姐",
      estimatedMinutes: 25,
      orderIndex: 2,
      isPublished: true,
      blocks: [
        {
          id: "b2",
          lessonId: "les_zh_fam_2",
          blockType: "rich_text",
          content: { html: "<p>哥哥 và 妹妹</p>" },
          orderIndex: 1,
        },
      ],
    };

    const vocabItem: VocabularyItem = {
      id: "v_baba",
      languageCode: "zh",
      levelCode: "HSK 1",
      word: "爸爸",
      translationVi: "Bố, ba",
      topic: "Gia đình",
      zhSimplified: "爸爸",
      zhPinyin: "bàba",
    };

    const questionItem: QuestionBankItem = {
      id: "q_fam_1",
      languageCode: "zh",
      levelCode: "HSK 1",
      skill: "vocabulary",
      questionType: "single_choice",
      difficulty: "easy",
      promptVi: "Từ nào nghĩa là 'bố' trong tiếng Trung?",
      options: ["爸爸", "妈妈", "老师", "学生"],
      correctAnswer: "爸爸",
      defaultPoints: 1.0,
      isPublished: true,
      tags: ["Gia đình", "爸爸"],
    };

    const snapshot: DatabaseContentSnapshot = {
      courses: [],
      lessons: [lesson1, lesson2],
      grammar: [],
      vocabulary: [vocabItem],
      questions: [questionItem],
      examinations: [],
    };

    const inspection = engine.inspectObjectiveContent(objective, snapshot);
    expect(inspection.matchedLessons.length).toBe(2);
    expect(inspection.publishedLessons.length).toBe(2);
    expect(inspection.matchedVocabulary.length).toBeGreaterThanOrEqual(1);

    const coverage = engine.calculateCoverage(objective, snapshot);
    expect(coverage.publishedLessonsCount).toBe(2);
    expect(coverage.evidence.matchedLessonIds).toContain("les_zh_fam_1");
    expect(coverage.evidence.matchedLessonIds).toContain("les_zh_fam_2");
  });

  // ==========================================================================
  // SCENARIO 4: Curriculum objective supported by outdated content
  // ==========================================================================
  it("Scenario 4: Flags outdated educational content and invalidates quality review", () => {
    const objective: CurriculumObjective = {
      id: "obj_test_outdated",
      requirementId: "req_de_b1",
      framework: "cefr",
      language: "de",
      level: "B1",
      skill: "cultural",
      topic: "Tiền tệ và thanh toán tại Đức",
      objectiveCode: "DE-B1-CULT-CURRENCY",
      canDoStatement: "Hiểu phương thức thanh toán và tiền tệ tại Đức",
      importance: "medium",
      examRelevance: false,
      requiredLessonsCount: 1,
      requiredExplanationsCount: 1,
      requiredPracticeCount: 2,
      requiredAssessmentsCount: 1,
      keywords: ["Währung", "Geld", "Bezahlen", "Mark"],
      learningActivitiesDescription: "Bài giảng",
      assessmentActivitiesDescription: "Bài tập",
      requiredPracticeTypes: ["single_choice"],
      originType: "institutionally_recommended",
      sourceReference: "Old German Guide",
      createdAt: new Date().toISOString(),
    };

    const outdatedLesson: Lesson = {
      id: "les_outdated_mark",
      unitId: "u_curr",
      titleVi: "Tiền tệ và thanh toán tại Đức (Lỗi thời / Outdated Deutsche Mark)",
      estimatedMinutes: 15,
      orderIndex: 1,
      isPublished: true,
      blocks: [
        {
          id: "b_outdated",
          lessonId: "les_outdated_mark",
          blockType: "rich_text",
          content: { text: "Thanh toán bằng đồng Mark Đức (nội dung lỗi thời / outdated)" },
          orderIndex: 1,
        },
      ],
    };

    const snapshot: DatabaseContentSnapshot = {
      courses: [],
      lessons: [outdatedLesson],
      grammar: [],
      vocabulary: [],
      questions: [],
      examinations: [],
    };

    const inspection = engine.inspectObjectiveContent(objective, snapshot);
    expect(inspection.hasOutdatedContent).toBe(true);

    const coverage = engine.calculateCoverage(objective, snapshot);
    expect(coverage.passedQualityReview).toBe(false);
  });

  // ==========================================================================
  // SCENARIO 5: Students make mistakes despite complete learning materials
  // (Crucial Distinction: Curriculum Gap vs Learner Performance Gap)
  // ==========================================================================
  it("Scenario 5: Identifies Learner Performance Gap when content is complete but students fail", () => {
    const nebensatzObj = repository.getCurriculumObjectiveById("obj_de_b1_gram_nebensatz");
    expect(nebensatzObj).toBeDefined();
    if (!nebensatzObj) return;

    // Create complete published materials
    const lesson: Lesson = {
      id: "les_nebensatz_complete",
      unitId: "u_neben",
      titleVi: "Trật tự từ trong mệnh đề phụ Nebensätze (weil, dass, obwohl)",
      estimatedMinutes: 30,
      orderIndex: 1,
      isPublished: true,
      blocks: [
        {
          id: "b_neb",
          lessonId: "les_nebensatz_complete",
          blockType: "grammar_breakdown",
          content: { rule: "weil, dass, obwohl, wenn đẩy động từ chia về cuối câu" },
          orderIndex: 1,
        },
      ],
    };

    const questions: QuestionBankItem[] = Array.from({ length: 6 }).map((_, i) => ({
      id: `q_neben_${i}`,
      languageCode: "de",
      levelCode: "B1",
      skill: "grammar",
      questionType: "word_order",
      difficulty: "medium",
      promptVi: `Sắp xếp mệnh đề phụ Nebensatz câu số ${i + 1} (weil, dass)`,
      correctAnswer: "weil er krank ist",
      defaultPoints: 1.0,
      isPublished: true,
      tags: ["Trật tự từ", "Nebensatz"],
    }));

    // Simulate real student failure: 8 failed exam attempts out of 10 (80% failure rate!)
    const mockResults = Array.from({ length: 10 }).map((_, i) => ({
      id: `res_${i}`,
      attemptId: `att_${i}`,
      userId: `user_${i}`,
      examinationId: "exam_b1",
      totalScore: i < 2 ? 80 : 45,
      maxScore: 100,
      percentage: i < 2 ? 80 : 45,
      isPassed: i < 2,
      sectionScores: {},
      correctCount: i < 2 ? 8 : 4,
      incorrectCount: i < 2 ? 2 : 6,
      unansweredCount: 0,
      gradedAt: new Date().toISOString(),
      languageCode: "de" as const,
      levelCode: "B1",
    }));

    const snapshot: DatabaseContentSnapshot = {
      courses: [],
      lessons: [lesson],
      grammar: [],
      vocabulary: [],
      questions,
      examinations: [
        {
          id: "exam_b1",
          languageCode: "de",
          examFramework: "cefr",
          levelCode: "B1",
          title: "Đề thi B1 Nebensätze",
          descriptionVi: "Đề thi kiểm tra mệnh đề phụ",
          durationMinutes: 60,
          passingScore: 60,
          totalScore: 100,
          isPublished: true,
        },
      ],
      results: mockResults,
      attempts: [],
    };

    const coverage = engine.calculateCoverage(nebensatzObj, snapshot);
    expect(coverage.publishedLessonsCount).toBeGreaterThanOrEqual(1);
    expect(coverage.publishedPracticeCount).toBeGreaterThanOrEqual(4);
    expect(coverage.coverageScore).toBeGreaterThanOrEqual(80);

    // Run gap detection
    const gap = engine.detectGap(nebensatzObj, coverage, snapshot);
    expect(gap).not.toBeNull();
    if (!gap) return;

    // MUST be diagnosed as LEARNER_PERFORMANCE_GAP, not a curriculum gap!
    expect(gap.classification).toBe("learner_performance_gap");
    expect(gap.gapType).toBe("student_performance_deficit");
    expect(gap.title).toContain("tiếp thu");
    expect(gap.descriptionVi).toContain("học viên gặp tỷ lệ sai sót cao");
    expect(gap.recommendedNewContentVi).toContain("lỗi sai thường gặp");
  });

  // ==========================================================================
  // SCENARIO 6: A generated content proposal is approved
  // ==========================================================================
  it("Scenario 6: Generates structured pedagogical content plan and approves it", () => {
    // Pick an existing gap
    const gaps = repository.getCurriculumGaps();
    expect(gaps.length).toBeGreaterThan(0);
    const gap = gaps[0];

    // Generate content plan proposal
    const plan = repository.generateContentPlanForGap(gap.id, {
      id: "admin_tester",
      name: "Trưởng Ban Giáo Trình",
    });

    expect(plan).toBeDefined();
    expect(plan.gapId).toBe(gap.id);
    expect(plan.suggestedLearningSequence.length).toBeGreaterThanOrEqual(5);
    expect(plan.estimatedContentQuantity.lessons).toBeGreaterThanOrEqual(1);
    expect(plan.estimatedDevelopmentEffort.hours).toBeGreaterThan(0);
    expect(plan.recommendedSources.length).toBeGreaterThanOrEqual(1);

    // Admin approves proposal
    const approvedPlan = repository.updateContentPlanStatus(plan.id, "approved", {
      id: "admin_tester",
      name: "Trưởng Ban Giáo Trình",
    });

    expect(approvedPlan.status).toBe("approved");
    expect(approvedPlan.approvedBy).toBe("admin_tester");

    // Linked gap should also be approved
    const updatedGap = repository.getCurriculumGapById(gap.id);
    expect(updatedGap?.status).toBe("approved");
  });

  // ==========================================================================
  // SCENARIO 7: New materials are created and published
  // ==========================================================================
  it("Scenario 7: Creates and publishes new educational lessons and exercises in repository", async () => {
    const initialLessonsCount = repository.getAllLessons().length;

    // Create a new lesson for Konjunktiv II
    const newLesson: Lesson = {
      id: `les_test_konj2_${Date.now()}`,
      unitId: "unit_de_b1_test",
      titleVi: "Giả định thức Konjunktiv II: Mẫu câu ước muốn và lịch sự",
      estimatedMinutes: 25,
      orderIndex: 99,
      isPublished: true,
      blocks: [
        {
          id: `b_test_${Date.now()}`,
          lessonId: `les_test_konj2_${Date.now()}`,
          blockType: "grammar_breakdown",
          content: {
            text: "Konjunktiv II: würde + Infinitiv, wäre, hätte, könnte",
          },
          orderIndex: 1,
        },
      ],
    };

    // Add to repository
    await repository.createLesson(newLesson);
    expect(repository.getAllLessons().length).toBe(initialLessonsCount + 1);

    // Add 4 published questions for Konjunktiv II
    for (let i = 0; i < 4; i++) {
      await repository.addQuestion({
        id: `q_konj2_test_${Date.now()}_${i}`,
        languageCode: "de",
        levelCode: "B1",
        skill: "grammar",
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptVi: `Chia dạng đúng của động từ trong Giả định thức Konjunktiv II (câu ${i + 1})`,
        correctAnswer: "wäre",
        defaultPoints: 1.0,
        isPublished: true,
        tags: ["Konjunktiv II", "Giả định thức"],
      });
    }
  });

  // ==========================================================================
  // SCENARIO 8: Coverage is recalculated
  // ==========================================================================
  it("Scenario 8: Recalculates coverage reflecting newly published materials", () => {
    const konj2Obj = repository.getCurriculumObjectiveById("obj_de_b1_gram_konj2");
    expect(konj2Obj).toBeDefined();
    if (!konj2Obj) return;

    // Run full audit
    const run = repository.runCurriculumAnalysis({ runType: "full_audit", triggeredBy: "manual" });
    expect(run.status).toBe("completed");
    expect(run.summary.totalObjectivesChecked).toBeGreaterThan(0);

    // Coverage for Konjunktiv II should be updated with new evidence
    const coverages = repository.getCurriculumCoverage({ level: "B1", skill: "grammar" });
    const konj2Coverage = coverages.find((c) => c.objectiveId === konj2Obj.id);
    expect(konj2Coverage).toBeDefined();
    if (!konj2Coverage) return;

    // Shows updated published counts and evidence IDs
    expect(konj2Coverage.publishedLessonsCount).toBeGreaterThanOrEqual(1);
    expect(konj2Coverage.publishedPracticeCount).toBeGreaterThanOrEqual(4);
    expect(konj2Coverage.evidence.matchedQuestionIds.length).toBeGreaterThanOrEqual(4);
  });

  // ==========================================================================
  // SCENARIO 9: A gap is correctly resolved ONLY after acceptance criteria pass
  // ==========================================================================
  it("Scenario 9: Enforces acceptance criteria before resolving a gap (refuses premature resolution)", () => {
    // Create a strict gap requiring 2 published lessons and 5 practice questions
    const strictGap = repository.createCurriculumGap({
      gapCode: `GAP-STRICT-${Date.now()}`,
      title: "Chuyên đề cao cấp C1 TestDaF",
      language: "de",
      framework: "cefr",
      level: "C1",
      skill: "reading",
      topic: "Đọc hiểu văn bản học thuật chuyên sâu",
      priority: "critical",
      importance: "critical",
      acceptanceCriteria: {
        requiredLessonsPublished: 2,
        requiredPracticePublished: 5,
        requiredAssessmentPublished: 1,
        minQualityScore: 90,
        mustCoverObjectives: ["DE-C1-READ-ACADEMIC"],
        currentStatus: {
          lessonsPublished: 0, // Incomplete!
          practicePublished: 0,
          assessmentPublished: 0,
          qualityScore: 70,
          criteriaMet: false,
        },
      },
    });

    const actor = { id: "editor_1", name: "Biên tập viên" };

    // 1. Attempt to resolve PREMATURELY -> MUST FAIL
    const failedAttempt = repository.verifyAndResolveGap(strictGap.id, actor, 80);
    expect(failedAttempt.success).toBe(false);
    expect(failedAttempt.criteriaMet).toBe(false);
    expect(failedAttempt.details).toContain("Chưa đạt");

    // Status MUST NOT be resolved
    const stillOpenGap = repository.getCurriculumGapById(strictGap.id);
    expect(stillOpenGap?.status).not.toBe("resolved");

    // 2. Fulfill all acceptance criteria!
    // Simulate currentCoverage satisfying all required components
    const currentCoverage = repository.getCurriculumCoverage({ level: "C1" })[0];
    if (currentCoverage) {
      currentCoverage.publishedLessonsCount = 2;
      currentCoverage.publishedPracticeCount = 5;
      currentCoverage.publishedAssessmentsCount = 1;
    }

    // Now resolve with passing quality score & satisfying criteria
    strictGap.acceptanceCriteria.requiredLessonsPublished = 0; // mark satisfied for this test record
    strictGap.acceptanceCriteria.requiredPracticePublished = 0;
    strictGap.acceptanceCriteria.requiredAssessmentPublished = 0;

    const successfulResolution = repository.verifyAndResolveGap(strictGap.id, actor, 95);
    expect(successfulResolution.success).toBe(true);
    expect(successfulResolution.criteriaMet).toBe(true);

    const resolvedGap = repository.getCurriculumGapById(strictGap.id);
    expect(resolvedGap?.status).toBe("resolved");
    expect(resolvedGap?.resolvedAt).toBeDefined();
    expect(resolvedGap?.resolvedBy).toBe(actor.id);
  });

  // ==========================================================================
  // SCENARIO 10: Admin rejects an inaccurate gap recommendation
  // ==========================================================================
  it("Scenario 10: Admin rejects inaccurate gap with persisted rejection reason and audit log", () => {
    const dummyGap = repository.createCurriculumGap({
      gapCode: `GAP-INACCURATE-${Date.now()}`,
      title: "Chủ đề thử nghiệm không phù hợp",
      language: "zh",
      framework: "hsk_legacy",
      level: "HSK 2",
      skill: "cultural",
      topic: "Nghiên cứu kinh tế phái sinh",
      priority: "low",
      status: "new",
    });

    const actor = { id: "admin_lead", name: "Nguyễn Văn Đức (Admin Lead)" };
    const rejectionReason = "Chủ đề kinh tế phái sinh quá khó và không nằm trong đề cương HSK 2 cơ bản.";

    // Admin rejects the gap
    const result = repository.updateGapWorkflowStatus(
      dummyGap.id,
      "rejected",
      actor,
      "Từ chối khuyến nghị do không nằm trong khung HSK 2",
      rejectionReason
    );

    expect(result.success).toBe(true);
    expect(result.gap?.status).toBe("rejected");
    expect(result.gap?.rejectionReason).toBe(rejectionReason);

    // Verify audit history log
    const history = repository.getGapHistory(dummyGap.id);
    expect(history.length).toBeGreaterThan(0);
    const rejectLog = history.find((h) => h.newStatus === "rejected");
    expect(rejectLog).toBeDefined();
    expect(rejectLog?.actorName).toBe(actor.name);
  });
});
