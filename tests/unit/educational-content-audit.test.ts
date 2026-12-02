import { describe, it, expect } from "vitest";
import {
  SEED_LEVELS,
  SEED_COURSES,
  SEED_UNITS,
  SEED_LESSONS,
  SEED_VOCABULARY,
  SEED_GRAMMAR,
  SEED_QUESTIONS,
  SEED_EXAMINATIONS,
} from "@/lib/db/seed-data";

describe("Educational Content Audit: German A1-A2, Chinese HSK 1-2, and TOCFL Level 1", () => {
  // 1. GERMAN VOCABULARY AUDIT
  describe("German A1 & A2 Vocabulary Quality", () => {
    it("ensures all German nouns have valid articles, plurals, and IPA pronunciations", () => {
      const germanVocab = SEED_VOCABULARY.filter((v) => v.languageCode === "de");
      expect(germanVocab.length).toBeGreaterThanOrEqual(15);

      const nouns = germanVocab.filter((v) => v.partOfSpeech === "noun");
      expect(nouns.length).toBeGreaterThan(10);

      nouns.forEach((item) => {
        expect(["der", "die", "das"]).toContain(item.deArticle);
        expect(item.dePlural).toBeDefined();
        expect(item.dePlural?.length).toBeGreaterThan(0);
        expect(item.pronunciation).toMatch(/^\[.+\]$/); // Proper IPA format
        expect(item.translationVi.length).toBeGreaterThan(0);
        expect(item.exampleSentence).toBeDefined();
        expect(item.exampleTranslationVi).toBeDefined();
      });
    });

    it("verifies accurate representation of uncountable nouns like 'das Wasser'", () => {
      const water = SEED_VOCABULARY.find((v) => v.word === "das Wasser");
      expect(water).toBeDefined();
      expect(water?.deArticle).toBe("das");
      expect(water?.dePlural).toContain("không dùng số nhiều");
    });

    it("covers both A1 and A2 CEFR levels with natural example sentences", () => {
      const a1Items = SEED_VOCABULARY.filter((v) => v.languageCode === "de" && v.levelCode === "A1");
      const a2Items = SEED_VOCABULARY.filter((v) => v.languageCode === "de" && v.levelCode === "A2");

      expect(a1Items.length).toBeGreaterThanOrEqual(8);
      expect(a2Items.length).toBeGreaterThanOrEqual(5);

      // Verifies umlauts are correctly preserved in plurals
      const apfel = SEED_VOCABULARY.find((v) => v.word === "der Apfel");
      expect(apfel?.dePlural).toBe("die Äpfel");

      const stadt = SEED_VOCABULARY.find((v) => v.word === "die Stadt");
      expect(stadt?.dePlural).toBe("die Städte");
    });
  });

  // 2. CHINESE VOCABULARY AUDIT
  describe("Chinese HSK 1-2 & TOCFL Level 1 Vocabulary Quality", () => {
    it("ensures all Chinese items have Simplified, Traditional, Pinyin with tone marks, and Zhuyin", () => {
      const chineseVocab = SEED_VOCABULARY.filter((v) => v.languageCode === "zh");
      expect(chineseVocab.length).toBeGreaterThanOrEqual(15);

      chineseVocab.forEach((item) => {
        expect(item.zhSimplified).toBeDefined();
        expect(item.zhTraditional).toBeDefined();
        expect(item.zhPinyin).toBeDefined();
        expect(item.zhZhuyin).toBeDefined();
        expect(item.translationVi.length).toBeGreaterThan(0);
        expect(item.exampleSentence).toBeDefined();
        expect(item.exampleTranslationVi).toBeDefined();
      });
    });

    it("verifies authentic TOCFL Level 1 vocabulary with Taiwanese lexical terms", () => {
      const tocflVocab = SEED_VOCABULARY.filter((v) => v.levelCode.includes("Band A"));
      expect(tocflVocab.length).toBeGreaterThanOrEqual(5);

      const jieyun = tocflVocab.find((v) => v.word === "捷運");
      expect(jieyun).toBeDefined();
      expect(jieyun?.zhTraditional).toBe("捷運");
      expect(jieyun?.zhZhuyin).toBe("ㄐㄧㄝˊ ㄩㄣˋ");

      const easycard = tocflVocab.find((v) => v.word === "悠遊卡");
      expect(easycard).toBeDefined();

      const biandang = tocflVocab.find((v) => v.word === "便當");
      expect(biandang).toBeDefined();
    });
  });

  // 3. GRAMMAR PROGRAM AUDIT
  describe("Grammar Program Completeness & Explanations", () => {
    it("covers core German A1 and A2 grammatical structures", () => {
      const germanGrammar = SEED_GRAMMAR.filter((g) => g.languageCode === "de");
      expect(germanGrammar.length).toBeGreaterThanOrEqual(6);

      const topicIds = germanGrammar.map((g) => g.id);
      expect(topicIds).toContain("gram_de_1"); // Nominativ articles
      expect(topicIds).toContain("gram_de_2"); // V2 verb position
      expect(topicIds).toContain("gram_de_3"); // Akkusativ
      expect(topicIds).toContain("gram_de_4"); // Dativ
      expect(topicIds).toContain("gram_de_5"); // Wechselpräpositionen
      expect(topicIds).toContain("gram_de_6"); // Perfekt
      expect(topicIds).toContain("gram_de_7"); // Kausalsatz mit weil

      germanGrammar.forEach((g) => {
        expect(g.titleVi.length).toBeGreaterThan(5);
        expect(g.summaryVi.length).toBeGreaterThan(10);
        expect(g.ruleExplanationVi.length).toBeGreaterThan(20);
        expect(g.examples.length).toBeGreaterThan(0);
        g.examples.forEach((ex) => {
          expect(ex.source.length).toBeGreaterThan(0);
          expect(ex.translationVi.length).toBeGreaterThan(0);
        });
      });
    });

    it("covers core Chinese HSK 1, HSK 2 and TOCFL Level 1 grammatical structures", () => {
      const chineseGrammar = SEED_GRAMMAR.filter((g) => g.languageCode === "zh");
      expect(chineseGrammar.length).toBeGreaterThanOrEqual(7);

      const topicIds = chineseGrammar.map((g) => g.id);
      expect(topicIds).toContain("gram_zh_1"); // 是 sentence
      expect(topicIds).toContain("gram_zh_2"); // 吗 questions
      expect(topicIds).toContain("gram_zh_3"); // Measure words
      expect(topicIds).toContain("gram_zh_4"); // 比 comparisons
      expect(topicIds).toContain("gram_zh_5"); // 因为...所以
      expect(topicIds).toContain("gram_zh_6"); // 过 particle
      expect(topicIds).toContain("gram_zh_tocfl_1"); // 在...呢 in Taiwanese Mandarin
      expect(topicIds).toContain("gram_zh_tocfl_2"); // 跟...一起
    });
  });

  // 4. COURSE & LESSON COMPLETENESS
  describe("Courses, Units & Lessons Progression", () => {
    it("ensures German A1 and A2 have complete courses, units, and rich lesson blocks", () => {
      const deA1Courses = SEED_COURSES.filter((c) => c.levelId === "de_a1");
      const deA2Courses = SEED_COURSES.filter((c) => c.levelId === "de_a2");

      expect(deA1Courses.length).toBeGreaterThanOrEqual(2);
      expect(deA2Courses.length).toBeGreaterThanOrEqual(2);

      [...deA1Courses, ...deA2Courses].forEach((course) => {
        const units = SEED_UNITS.filter((u) => u.courseId === course.id);
        expect(units.length).toBeGreaterThan(0);

        units.forEach((unit) => {
          const lessons = SEED_LESSONS.filter((l) => l.unitId === unit.id);
          expect(lessons.length).toBeGreaterThan(0);

          lessons.forEach((lesson) => {
            expect(lesson.blocks?.length).toBeGreaterThan(0);
            expect(lesson.isPublished).toBe(true);
          });
        });
      });
    });

    it("ensures Chinese HSK 1, HSK 2 and TOCFL Band A have complete progression", () => {
      const hsk1Courses = SEED_COURSES.filter((c) => c.levelId === "zh_hsk1");
      const hsk2Courses = SEED_COURSES.filter((c) => c.levelId === "zh_hsk2");
      const tocflCourses = SEED_COURSES.filter((c) => c.levelId === "zh_tocfl1");

      expect(hsk1Courses.length).toBeGreaterThan(0);
      expect(hsk2Courses.length).toBeGreaterThan(0);
      expect(tocflCourses.length).toBeGreaterThan(0);
    });

    it("requires specific objectives and answer-keyed practice in every priority beginner lesson", () => {
      const priorityLevelIds = new Set(["de_a1", "de_a2", "zh_hsk1", "zh_hsk2", "zh_tocfl1"]);
      const priorityCourseIds = new Set(SEED_COURSES.filter((course) => priorityLevelIds.has(course.levelId)).map((course) => course.id));
      const priorityUnitIds = new Set(SEED_UNITS.filter((unit) => priorityCourseIds.has(unit.courseId)).map((unit) => unit.id));
      const priorityLessons = SEED_LESSONS.filter((lesson) => priorityUnitIds.has(lesson.unitId));

      expect(priorityLessons.length).toBeGreaterThan(20);
      priorityLessons.forEach((lesson) => {
        expect(lesson.objectives?.length, `${lesson.id} must have measurable objectives`).toBeGreaterThanOrEqual(2);
        const practiceBlocks = lesson.blocks?.filter((block) => block.blockType === "exercise_embed") ?? [];
        expect(practiceBlocks.length, `${lesson.id} must have interactive practice`).toBeGreaterThan(0);
        practiceBlocks.forEach((block) => {
          expect(block.content.correctAnswer, `${lesson.id}/${block.id} must include an answer key`).toBeDefined();
          expect(block.content.explanationVi, `${lesson.id}/${block.id} must explain its answer`).toBeTruthy();
        });
      });
    });

    it("includes expanded high-density lessons across German (A1-B2) and Chinese (HSK 1-3 & TOCFL) with multi-mode blocks", () => {
      const expectedNewLessonIds = [
        "lesson_de_familie_berufe",
        "lesson_de_freizeit_trennbare",
        "lesson_de_kleidung_einkaufen",
        "lesson_de_reisen_bahnhof",
        "lesson_de_nachbarn_reflexiv",
        "lesson_de_medien_obwohl",
        "lesson_de_b1_konjunktiv2",
        "lesson_de_b2_verhandlungen",
        "lesson_zh_daily_schedule_hui",
        "lesson_zh_doctor_yinwei",
        "lesson_zh_hsk3_travel_guo",
        "lesson_zh_tocfl_renting_house",
      ];

      const allLessonIds = new Set(SEED_LESSONS.map((l) => l.id));
      for (const id of expectedNewLessonIds) {
        expect(allLessonIds.has(id), `Expected expanded lesson ${id} to exist`).toBe(true);
      }

      // Every lesson in SEED_LESSONS must have dialogue + exercise_embed blocks for multi-mode learning
      SEED_LESSONS.forEach((lesson) => {
        const blockTypes = new Set((lesson.blocks ?? []).map((b) => b.blockType));
        expect(blockTypes.has("dialogue"), `${lesson.id} must include a dialogue block for Roleplay mode`).toBe(true);
        expect(blockTypes.has("exercise_embed"), `${lesson.id} must include an exercise_embed block for Mastery mode`).toBe(true);
        expect((lesson.blocks ?? []).length, `${lesson.id} must have at least 3 blocks`).toBeGreaterThanOrEqual(3);
      });
    });
  });

  // 5. EXAM SPECIFICATIONS VS ORIGINAL PRACTICE MATERIAL
  describe("Examination Framework Specifications & Practice Distinction", () => {
    it("verifies all examinations declare material origin and legal disclaimers", () => {
      expect(SEED_EXAMINATIONS.length).toBeGreaterThanOrEqual(5);

      const examIds = SEED_EXAMINATIONS.map((e) => e.id);
      expect(examIds).toContain("exam_goethe_a1_mock");
      expect(examIds).toContain("exam_telc_a2_mock");
      expect(examIds).toContain("exam_hsk1_mock");
      expect(examIds).toContain("exam_hsk2_mock");
      expect(examIds).toContain("exam_tocfl_band_a_mock");

      SEED_EXAMINATIONS.forEach((exam) => {
        expect(["official_specification", "original_practice"]).toContain(exam.materialOrigin);
        expect(exam.disclaimerVi).toBeDefined();
        expect(exam.disclaimerVi?.length).toBeGreaterThan(30);
        expect(exam.sections?.length).toBeGreaterThanOrEqual(2);
      });
    });

    it("keeps each HSK legacy practice question inside its language, level, and skill section", () => {
      const hskBeginnerExams = SEED_EXAMINATIONS.filter(
        (exam) => exam.examFramework === "hsk_legacy" && ["HSK 1", "HSK 2"].includes(exam.levelCode)
      );
      expect(hskBeginnerExams).toHaveLength(2);

      hskBeginnerExams.forEach((exam) => {
        const questions = exam.sections?.flatMap((section) => section.questions ?? []) ?? [];
        expect(questions.length).toBe(2);
        expect(exam.descriptionVi).toContain("2 câu");
        questions.forEach((question) => {
          expect(question.languageCode).toBe("zh");
          expect(question.levelCode).toBe(exam.levelCode);
        });
        exam.sections?.forEach((section) => {
          section.questions?.forEach((question) => expect(question.skill).toBe(section.skill));
        });
      });
    });

    it("verifies all question bank items have valid answer keys and detailed explanations", () => {
      expect(SEED_QUESTIONS.length).toBeGreaterThanOrEqual(18);

      SEED_QUESTIONS.forEach((q) => {
        expect(q.correctAnswer).toBeDefined();
        expect(q.explanationVi).toBeDefined();
        expect(q.explanationVi?.length).toBeGreaterThan(15);
        expect(q.defaultPoints).toBeGreaterThan(0);
        expect(q.tags?.length).toBeGreaterThan(0);
      });
    });

    it("describes the German A1 and A2 exams as seven-question practice, not full mocks", () => {
      const germanBeginnerExams = SEED_EXAMINATIONS.filter((exam) =>
        ["exam_goethe_a1_mock", "exam_telc_a2_mock"].includes(exam.id)
      );

      expect(germanBeginnerExams).toHaveLength(2);
      germanBeginnerExams.forEach((exam) => {
        const questionCount = exam.sections?.reduce((count, section) => count + (section.questions?.length ?? 0), 0);
        expect(questionCount).toBe(7);
        expect(exam.title.toLocaleLowerCase("vi-VN")).toContain("7 câu");
        expect(exam.descriptionVi).toContain("không phải đề thi đầy đủ");
        expect(exam.materialOrigin).toBe("original_practice");
      });
    });
  });

  // 6. ZERO PLACEHOLDER / INACCURATE CONTENT AUDIT
  describe("No Placeholder or Corrupted Educational Content", () => {
    it("checks that no mock placeholder text appears in lessons or grammar", () => {
      SEED_LESSONS.forEach((lesson) => {
        lesson.blocks?.forEach((block) => {
          const stringified = JSON.stringify(block.content).toLowerCase();
          expect(stringified).not.toContain("lorem ipsum");
          expect(stringified).not.toContain("todo");
          expect(stringified).not.toContain("placeholder");
        });
      });

      SEED_GRAMMAR.forEach((grammar) => {
        const stringified = JSON.stringify(grammar).toLowerCase();
        expect(stringified).not.toContain("lorem ipsum");
        expect(stringified).not.toContain("todo");
      });
    });
  });
});

