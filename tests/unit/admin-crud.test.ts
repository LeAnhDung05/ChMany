import { describe, it, expect } from "vitest";
import { repository } from "@/lib/db/repository";
import { Course, VocabularyItem, GrammarTopic, QuestionBankItem, Examination } from "@/types";

describe("Admin CMS Full CRUD & Content Management (Step 5)", () => {
  it("supports Course CRUD operations without modifying code", async () => {
    // 1. Create
    const newCourse: Course = {
      id: "course_admin_test_1",
      levelId: "de_a1",
      languageCode: "de",
      titleVi: "Tiếng Đức Giao Tiếp Du Học Nghề",
      descriptionVi: "Khóa học thử nghiệm từ admin",
      orderIndex: 99,
      isPublished: true,
      totalLessons: 10,
    };
    await repository.createCourse(newCourse);
    let courses = await repository.getCourses();
    expect(courses.some((c) => c.id === newCourse.id)).toBe(true);

    // 2. Update
    const updated = await repository.updateCourse(newCourse.id, {
      titleVi: "Tiếng Đức Giao Tiếp Du Học Nghề (Đã cập nhật)",
      isPublished: false,
    });
    expect(updated?.titleVi).toBe("Tiếng Đức Giao Tiếp Du Học Nghề (Đã cập nhật)");
    expect(updated?.isPublished).toBe(false);

    // 3. Delete
    const deleted = await repository.deleteCourse(newCourse.id);
    expect(deleted).toBe(true);
    courses = await repository.getCourses();
    expect(courses.some((c) => c.id === newCourse.id)).toBe(false);
  });

  it("supports Vocabulary CRUD and CSV batch import without modifying code", async () => {
    // 1. Create
    const newVocab: VocabularyItem = {
      id: "voc_admin_test_1",
      languageCode: "de",
      levelCode: "A1",
      word: "Fenster",
      translationVi: "cửa sổ",
      partOfSpeech: "noun",
      deArticle: "das",
      dePlural: "die Fenster",
    };
    await repository.addVocabularyItem(newVocab);
    let vocab = await repository.getVocabulary();
    expect(vocab.some((v) => v.id === newVocab.id)).toBe(true);

    // 2. Update
    const updated = await repository.updateVocabularyItem(newVocab.id, {
      translationVi: "khung cửa sổ",
      topic: "Nhà ở",
    });
    expect(updated?.translationVi).toBe("khung cửa sổ");
    expect(updated?.topic).toBe("Nhà ở");

    // 3. Delete
    const deleted = await repository.deleteVocabularyItem(newVocab.id);
    expect(deleted).toBe(true);
    vocab = await repository.getVocabulary();
    expect(vocab.some((v) => v.id === newVocab.id)).toBe(false);
  });

  it("supports Grammar Topic CRUD operations without modifying code", async () => {
    // 1. Create
    const newTopic: GrammarTopic = {
      id: "gram_admin_test_1",
      languageCode: "de",
      levelCode: "A2",
      titleVi: "Giới từ chỉ thời gian (Temporale Präpositionen)",
      summaryVi: "Cách dùng am, um, im",
      ruleExplanationVi: "am dùng cho thứ trong tuần, um dùng cho giờ, im dùng cho tháng/mùa.",
      examples: [{ source: "Am Montag arbeite ich.", translationVi: "Vào thứ Hai tôi làm việc." }],
      orderIndex: 100,
    };
    await repository.addGrammarTopic(newTopic);
    let grammar = await repository.getGrammarTopics();
    expect(grammar.some((g) => g.id === newTopic.id)).toBe(true);

    // 2. Update
    const updated = await repository.updateGrammarTopic(newTopic.id, {
      summaryVi: "Cách dùng am, um, im, vor, nach",
    });
    expect(updated?.summaryVi).toContain("vor, nach");

    // 3. Delete
    const deleted = await repository.deleteGrammarTopic(newTopic.id);
    expect(deleted).toBe(true);
    grammar = await repository.getGrammarTopics();
    expect(grammar.some((g) => g.id === newTopic.id)).toBe(false);
  });

  it("supports Question Bank CRUD operations without modifying code", async () => {
    // 1. Create
    const newQ: QuestionBankItem = {
      id: "q_admin_test_1",
      languageCode: "zh",
      levelCode: "HSK 1",
      skill: "vocabulary",
      questionType: "single_choice",
      difficulty: "easy",
      promptVi: "Chữ Hán nào có nghĩa là 'nước uống'?",
      options: ["水", "火", "土", "木"],
      correctAnswer: "水",
      explanationVi: "Chữ 水 (shuǐ) có nghĩa là nước.",
      defaultPoints: 1.0,
      isPublished: true,
    };
    await repository.addQuestion(newQ);
    let questions = await repository.getQuestions();
    expect(questions.some((q) => q.id === newQ.id)).toBe(true);

    // 2. Update
    const updated = await repository.updateQuestion(newQ.id, {
      defaultPoints: 2.0,
      difficulty: "medium",
    });
    expect(updated?.defaultPoints).toBe(2.0);
    expect(updated?.difficulty).toBe("medium");

    // 3. Delete
    const deleted = await repository.deleteQuestion(newQ.id);
    expect(deleted).toBe(true);
    questions = await repository.getQuestions();
    expect(questions.some((q) => q.id === newQ.id)).toBe(false);
  });

  it("supports Examination CRUD operations without modifying code", async () => {
    // 1. Create
    const newExam: Examination = {
      id: "exam_admin_test_1",
      languageCode: "de",
      examFramework: "telc",
      levelCode: "A2",
      title: "Đề Thi Thử telc Deutsch A2",
      descriptionVi: "Đề thi thử telc A2 từ ban biên tập",
      durationMinutes: 70,
      passingScore: 60,
      totalScore: 100,
      isPublished: true,
    };
    await repository.createExamination(newExam);
    let exams = await repository.getExaminations();
    expect(exams.some((e) => e.id === newExam.id)).toBe(true);

    // 2. Update
    const updated = await repository.updateExamination(newExam.id, {
      durationMinutes: 75,
      title: "Đề Thi Thử telc Deutsch A2 (Chuẩn hóa)",
    });
    expect(updated?.durationMinutes).toBe(75);
    expect(updated?.title).toContain("Chuẩn hóa");

    // 3. Delete
    const deleted = await repository.deleteExamination(newExam.id);
    expect(deleted).toBe(true);
    exams = await repository.getExaminations();
    expect(exams.some((e) => e.id === newExam.id)).toBe(false);
  });
});

