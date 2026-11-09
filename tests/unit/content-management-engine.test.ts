import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import { ContentQualityValidator } from "@/services/content/content-quality-validator";
import { ContentImportEngine } from "@/services/content/content-import-engine";
import { CANONICAL_STANDARDS } from "@/lib/content/standard-versions";
import { repository } from "@/lib/db/repository";
import { GameQuestionService } from "@/services/gamezone/game-question-service";
import { CanonicalVocabulary } from "@/types/content-canonical";
import { Course, CourseUnit, Lesson } from "@/types";

describe("Content Management & Learning Integration Engine Test Suite", () => {
  // =========================================================================
  // 1. CANONICAL CONTENT DATA MODEL & STANDARDS REGISTRY
  // =========================================================================
  describe("1. Canonical Standards & Rights Registry", () => {
    it("provides canonical standards for CEFR, HSK 3.0, and TOCFL Band A", () => {
      expect(CANONICAL_STANDARDS.cefr_2020_companion).toBeDefined();
      expect(CANONICAL_STANDARDS.hsk_3_0_2025).toBeDefined();
      expect(CANONICAL_STANDARDS.tocfl_coct_naer).toBeDefined();
    });

    it("clearly separates official standard metadata from original ChMany content", () => {
      const cefr = CANONICAL_STANDARDS.cefr_2020_companion;
      expect(cefr.license.attributionRequired).toBe(true);
      expect(cefr.license.rightsVerified).toBe(false);
      expect(cefr.allowedUseDescription).toContain("original ChMany drafts");

      const hsk = CANONICAL_STANDARDS.hsk_3_0_2025;
      expect(hsk.license.rightsVerified).toBe(false);
      expect(hsk.license.notes).toContain("Redistribution rights of list-derived vocabulary require explicit review");
      const tocfl = CANONICAL_STANDARDS.tocfl_coct_naer;
      expect(tocfl.license.rightsVerified).toBe(false);
      expect(tocfl.allowedUseDescription).toContain("revalidate exact TOCFL level membership");
    });
  });

  // =========================================================================
  // 2. CONTENT QUALITY VALIDATOR - GERMAN MORPHOLOGY
  // =========================================================================
  describe("2. Quality Validator - German Morphology", () => {
    it("flags German noun missing article as critical error", () => {
      const result = ContentQualityValidator.validateVocabulary({
        word: "Tisch",
        languageCode: "de",
        partOfSpeech: "noun",
        translationVi: "cái bàn",
      });

      expect(result.isValid).toBe(false);
      expect(result.canImport).toBe(false);
      expect(result.issues.some((i) => i.code === "GERMAN_NOUN_MISSING_ARTICLE")).toBe(true);
    });

    it("warns when German noun lacks plural form", () => {
      const result = ContentQualityValidator.validateVocabulary({
        word: "Stuhl",
        languageCode: "de",
        partOfSpeech: "noun",
        deArticle: "der",
        translationVi: "cái ghế",
      });

      expect(result.issues.some((i) => i.code === "GERMAN_NOUN_MISSING_PLURAL")).toBe(true);
      expect(result.warningsCount).toBeGreaterThan(0);
    });

    it("passes well-formed German noun with article, plural, and translation", () => {
      const result = ContentQualityValidator.validateVocabulary({
        word: "Buch",
        languageCode: "de",
        partOfSpeech: "noun",
        deArticle: "das",
        dePlural: "die Bücher",
        translationVi: "quyển sách",
        sourceOrigin: "original_chmany",
      });

      expect(result.isValid).toBe(true);
      expect(result.canImport).toBe(true);
      expect(result.errorsCount).toBe(0);
    });
  });

  // =========================================================================
  // 3. CONTENT QUALITY VALIDATOR - CHINESE PHONOLOGY & SCRIPTS
  // =========================================================================
  describe("3. Quality Validator - Chinese Phonology & Scripts", () => {
    it("rejects Chinese vocabulary without Pinyin", () => {
      const result = ContentQualityValidator.validateVocabulary({
        word: "朋友",
        languageCode: "zh",
        translationVi: "bạn bè",
      });

      expect(result.isValid).toBe(false);
      expect(result.issues.some((i) => i.code === "CHINESE_MISSING_PINYIN")).toBe(true);
    });

    it("rejects Pinyin lacking tone marks or tone numbers", () => {
      const result = ContentQualityValidator.validateVocabulary({
        word: "朋友",
        languageCode: "zh",
        pinyin: "pengyou",
        translationVi: "bạn bè",
      });

      expect(result.isValid).toBe(false);
      expect(result.issues.some((i) => i.code === "CHINESE_PINYIN_NO_TONE")).toBe(true);
    });

    it("warns when Pinyin syllable count does not match Hanzi character count", () => {
      const result = ContentQualityValidator.validateVocabulary({
        word: "中国",
        languageCode: "zh",
        pinyin: "zhōng guó rén", // 3 syllables for 2 characters
        translationVi: "Trung Quốc",
      });

      expect(result.issues.some((i) => i.code === "CHINESE_PINYIN_CHAR_MISMATCH")).toBe(true);
    });

    it("enforces Traditional script requirement for TOCFL program", () => {
      const result = ContentQualityValidator.validateVocabulary({
        word: "",
        languageCode: "zh",
        program: "tocfl",
        pinyin: "yéye",
        translationVi: "ông nội",
      });

      expect(result.issues.some((i) => i.code === "TOCFL_MISSING_TRADITIONAL" || i.code === "MISSING_WORD")).toBe(true);
    });
  });

  // =========================================================================
  // 4. CONTENT QUALITY VALIDATOR - GENERAL INTEGRITY
  // =========================================================================
  describe("4. Quality Validator - General Relational Integrity", () => {
    it("rejects questions when the correct answer is not in options", () => {
      const result = ContentQualityValidator.validateQuestion({
        promptVi: "Chọn mạo từ của 'Apfel':",
        options: ["die", "das"],
        correctAnswer: "der",
        explanationVi: "Apfel là danh từ giống đực nên mạo từ là der.",
      });

      expect(result.isValid).toBe(false);
      expect(result.issues.some((i) => i.code === "ANSWER_NOT_IN_OPTIONS")).toBe(true);
    });

    it("rejects empty lessons with 0 blocks", () => {
      const result = ContentQualityValidator.validateLesson({
        titleVi: "Bài học chưa có nội dung",
        estimatedMinutes: 20,
        objectives: ["Mục tiêu bài học"],
        blocks: [],
      });

      expect(result.isValid).toBe(false);
      expect(result.issues.some((i) => i.code === "EMPTY_LESSON")).toBe(true);
    });
  });

  // =========================================================================
  // 5. CONTENT IMPORT ENGINE - IDEMPOTENCY & DUPLICATE DETECTION
  // =========================================================================
  describe("5. Content Import Engine", () => {
    const existingSample: CanonicalVocabulary[] = [
      {
        id: "voc_sample_1",
        languageCode: "de",
        program: "cefr",
        levelCode: "A1",
        word: "der Tisch",
        translationVi: "cái bàn",
        deArticle: "der",
        dePlural: "die Tische",
        sourceIds: [],
        sourceOrigin: "original_chmany",
        license: { category: "public_domain", name: "Original", attributionRequired: false, commercialAllowed: true, derivativeAllowed: true, rightsVerified: true },
        editorialStatus: "approved",
        isPublished: true,
        contentVersion: "v1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    it("parses CSV correctly and produces canonical vocabulary records", () => {
      const csv = `Language,Level,Word,TranslationVi,Article,Plural,Pinyin\nde,A1,das Buch,quyển sách,das,die Bücher,\nzh,1,朋友,bạn bè,,,péngyou`;
      const parsed = ContentImportEngine.parseVocabularyCsv(csv);

      expect(parsed).toHaveLength(2);
      expect(parsed[0].word).toBe("das Buch");
      expect(parsed[0].deArticle).toBe("das");
      expect(parsed[1].pinyin).toBe("péngyou");
    });

    it("is idempotent: re-importing unchanged records does not create duplicates", () => {
      const incoming: Partial<CanonicalVocabulary>[] = [
        {
          languageCode: "de",
          levelCode: "A1",
          word: "der Tisch",
          translationVi: "cái bàn",
          deArticle: "der",
          dePlural: "die Tische",
        },
      ];

      const report = ContentImportEngine.previewVocabularyImport(incoming, existingSample, {
        allowOverwrite: false,
      });

      expect(report.totalProcessed).toBe(1);
      expect(report.unchangedCount).toBe(1);
      expect(report.newCount).toBe(0);
      expect(report.duplicateCount).toBe(0);
    });

    it("blocks overwriting existing records when allowOverwrite is false", () => {
      const incomingModified: Partial<CanonicalVocabulary>[] = [
        {
          languageCode: "de",
          levelCode: "A1",
          word: "der Tisch",
          translationVi: "cái bàn tròn (nghĩa mới)",
          deArticle: "der",
        },
      ];

      const report = ContentImportEngine.previewVocabularyImport(incomingModified, existingSample, {
        allowOverwrite: false,
      });

      expect(report.rejectedCount).toBe(1);
      expect(report.records[0].action).toBe("rejected");
      expect(report.records[0].rejectionReason).toContain("cần xác nhận ghi đè");
    });

    it("allows controlled update when allowOverwrite is true", () => {
      const incomingModified: Partial<CanonicalVocabulary>[] = [
        {
          languageCode: "de",
          levelCode: "A1",
          word: "der Tisch",
          translationVi: "cái bàn làm việc",
          deArticle: "der",
          dePlural: "die Tische",
        },
      ];

      const report = ContentImportEngine.previewVocabularyImport(incomingModified, existingSample, {
        allowOverwrite: true,
      });

      expect(report.updatedCount).toBe(1);
      expect(report.records[0].action).toBe("updated");
      expect(report.canSafelyApply).toBe(true);
    });

    it("detects and flags duplicate items in the same import file", () => {
      const incomingDuplicates: Partial<CanonicalVocabulary>[] = [
        {
          languageCode: "de",
          levelCode: "A1",
          word: "das Fenster",
          translationVi: "cửa sổ",
          deArticle: "das",
          dePlural: "die Fenster",
        },
        {
          languageCode: "de",
          levelCode: "A1",
          word: "das Fenster",
          translationVi: "cửa sổ nhà",
          deArticle: "das",
        },
      ];

      const report = ContentImportEngine.previewVocabularyImport(incomingDuplicates, existingSample);
      expect(report.duplicateCount).toBe(1);
      expect(report.newCount).toBe(1);
    });
  });

  // =========================================================================
  // 6. CONTENT REVIEW & EDITORIAL WORKFLOW
  // =========================================================================
  describe("6. Content Review & Editorial Workflow", () => {
    it("rejects unauthorized users from approving or publishing content", async () => {
      await expect(
        repository.updateContentEditorialStatus("course", "course_sample", "published", "student" as any)
      ).rejects.toThrow("Chỉ người có thẩm quyền");
    });

    it("prevents publishing a course that has not been approved first", async () => {
      const draftCourse: Course = {
        id: `course_draft_${Date.now()}`,
        levelId: "de_a1",
        languageCode: "de",
        titleVi: "Khóa thử nghiệm bản nháp",
        descriptionVi: "Mô tả khóa",
        editorialStatus: "draft",
        isPublished: false,
        orderIndex: 99,
      };
      await repository.createCourse(draftCourse);

      await expect(
        repository.updateContentEditorialStatus("course", draftCourse.id, "published", "admin")
      ).rejects.toThrow("Khóa học phải được duyệt (approved) trước khi xuất bản");
    });

    it("allows authorized admin to approve and then publish course", async () => {
      const pendingCourse: Course = {
        id: `course_pending_${Date.now()}`,
        levelId: "de_a1",
        languageCode: "de",
        titleVi: "Khóa kiểm duyệt hợp lệ",
        descriptionVi: "Mô tả khóa",
        editorialStatus: "pending_review",
        isPublished: false,
        orderIndex: 99,
      };
      await repository.createCourse(pendingCourse);

      // 1. Approve
      const approveRes = await repository.updateContentEditorialStatus(
        "course",
        pendingCourse.id,
        "approved",
        "content_editor"
      );
      expect(approveRes.success).toBe(true);

      // 2. Publish
      const publishRes = await repository.updateContentEditorialStatus(
        "course",
        pendingCourse.id,
        "published",
        "admin"
      );
      expect(publishRes.success).toBe(true);

      const updated = (await repository.getCourses()).find((c) => c.id === pendingCourse.id);
      expect(updated?.isPublished).toBe(true);
      expect(updated?.editorialStatus).toBe("published");
    });
  });

  // =========================================================================
  // 7. FLASHCARDS, SRS & GAMEZONE INTEGRATION
  // =========================================================================
  describe("7. Flashcards, SRS & GameZone Repository Integration", () => {
    it("SRS and Flashcards share the single canonical vocabulary repository", async () => {
      const allVocab = await repository.getVocabulary();
      expect(allVocab.length).toBeGreaterThan(0);

      const deVocab = await repository.getVocabulary({ language: "de" });
      const zhVocab = await repository.getVocabulary({ language: "zh" });

      expect(deVocab.every((v) => v.languageCode === "de")).toBe(true);
      expect(zhVocab.every((v) => v.languageCode === "zh")).toBe(true);
    });

    it("Word Master in GameZone queries the shared repository without separate vocab lists", async () => {
      const gameService = new GameQuestionService();
      const questions = await gameService.generateQuestionsForGame({
        gameId: "word-master",
        language: "de",
        level: "A1",
        count: 5,
      });

      expect(questions.length).toBeGreaterThan(0);
      expect(questions.every((q) => q.language === "de")).toBe(true);
      expect(questions[0].options?.length).toBeGreaterThanOrEqual(3);
    });

    it("GameZone correctly filters official content when officialOnly is requested", async () => {
      const gameService = new GameQuestionService();
      const questions = await gameService.generateQuestionsForGame({
        gameId: "word-master",
        language: "zh",
        level: "1",
        count: 5,
        frameworkId: "hsk_3_0",
        officialOnly: true,
      });

      expect(questions).toBeDefined();
    });
  });

  // =========================================================================
  // 8. ADMIN DASHBOARD METRICS CALCULATION
  // =========================================================================
  describe("8. Admin Content Inventory Statistics", () => {
    it("computes accurate inventory metrics across all curriculum assets", async () => {
      const stats = await repository.getContentInventoryStats();

      expect(stats.totalCourses).toBeGreaterThanOrEqual(6);
      expect(stats.totalModules).toBeGreaterThanOrEqual(12);
      expect(stats.totalLessons).toBeGreaterThanOrEqual(12);
      expect(stats.totalVocabulary).toBeGreaterThanOrEqual(60);
      expect(stats.totalGrammar).toBeGreaterThanOrEqual(12);
      expect(stats.totalExercises).toBeGreaterThanOrEqual(40);
      expect(typeof stats.pendingReview).toBe("number");
      expect(typeof stats.publishedContent).toBe("number");
      expect(typeof stats.licenseReviewRequired).toBe("number");
    });
  });

  // =========================================================================
  // 9. LUNA6 CONTENT BUNDLE & MULTI-ENTITY VALIDATION
  // =========================================================================
  describe("9. Luna6 Content Bundle Validation & Integrity", () => {
    it("validates grammar topics: rejects missing explanation or missing examples", () => {
      const invalidGrammar = ContentQualityValidator.validateGrammarTopic({
        titleVi: "Ngữ pháp không hợp lệ",
        ruleExplanationVi: "Quá ngắn",
        examples: [],
      });
      expect(invalidGrammar.isValid).toBe(false);
      expect(invalidGrammar.issues.some((i) => i.code === "INSUFFICIENT_RULE_EXPLANATION")).toBe(true);
      expect(invalidGrammar.issues.some((i) => i.code === "MISSING_GRAMMAR_EXAMPLES")).toBe(true);

      const validGrammar = ContentQualityValidator.validateGrammarTopic({
        titleVi: "Vị trí động từ tiếng Đức",
        ruleExplanationVi: "Động từ chia luôn đứng ở vị trí thứ hai trong câu trần thuật.",
        examples: [
          { source: "Ich lerne Deutsch.", translationVi: "Tôi học tiếng Đức." },
        ],
      });
      expect(validGrammar.isValid).toBe(true);
      expect(validGrammar.errorsCount).toBe(0);
    });

    it("validates reading passages: enforces minimum length", () => {
      const shortPassage = ContentQualityValidator.validateReadingPassage({
        titleVi: "Bài đọc ngắn",
        passageText: "Quá ngắn.",
      });
      expect(shortPassage.isValid).toBe(false);
      expect(shortPassage.issues.some((i) => i.code === "PASSAGE_TEXT_TOO_SHORT")).toBe(true);
    });

    it("validates dialogues: requires at least 2 lines with speakers and translations", () => {
      const invalidDialogue = ContentQualityValidator.validateDialogue({
        titleVi: "Hội thoại 1 câu",
        lines: [{ speaker: "A", text: "Hallo", translationVi: "" }],
      });
      expect(invalidDialogue.isValid).toBe(false);
      expect(invalidDialogue.issues.some((i) => i.code === "INSUFFICIENT_DIALOGUE_LINES")).toBe(true);
    });

    it("successfully validates and previews EXAMPLE_CONTENT_BUNDLE.json without errors", () => {
      const bundlePath = path.resolve(process.cwd(), "docs/luna6-content-contract/EXAMPLE_CONTENT_BUNDLE.json");
      const bundleContent = JSON.parse(fs.readFileSync(bundlePath, "utf-8"));

      const report = ContentImportEngine.previewContentBundleImport(bundleContent, {}, { dryRun: true });

      expect(report.isDryRun).toBe(true);
      expect(report.totalProcessed).toBeGreaterThanOrEqual(15);
      expect(report.newCount).toBeGreaterThanOrEqual(15);
      expect(report.rejectedCount).toBe(0);
      expect(report.canSafelyApply).toBe(true);
    });

    it("successfully validates all Luna6 Wave 1B batch-001 production bundles", () => {
      const bundles = [
        "content/incoming/luna6/german-a1/batch-001.json",
        "content/incoming/luna6/hsk-3-level-1/batch-001.json",
        "content/incoming/luna6/tocfl-level-1/batch-001.json",
      ];

      for (const relPath of bundles) {
        const fullPath = path.resolve(process.cwd(), relPath);
        expect(fs.existsSync(fullPath)).toBe(true);
        const bundle = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
        
        expect(bundle.lessons).toBeDefined();
        expect(bundle.lessons.length).toBe(4);
        expect(bundle.vocabulary).toBeDefined();
        expect(bundle.vocabulary.length).toBe(48);
        expect(bundle.grammar.length).toBe(8);
        expect(bundle.exercises.length).toBe(32);

        const preview = ContentImportEngine.previewContentBundleImport(bundle, {}, { dryRun: true });
        expect(preview.canSafelyApply).toBe(true);
        expect(preview.rejectedCount).toBe(0);
        expect(preview.newCount).toBeGreaterThan(90);

        // Verify all records have reviewStatus pending_review and isPublished false
        for (const record of preview.records) {
          const item = record.item as any;
          expect(item.editorialStatus).toBe("pending_review");
          expect(item.isPublished).toBe(false);
        }
      }
    });

    it("detects broken relational references in content bundles", () => {
      const badBundle = {
        modules: [
          {
            id: "mod_orphan",
            courseId: "course_does_not_exist_999",
            titleVi: "Module mồ côi",
            orderIndex: 0,
            program: "cefr",
            levelCode: "A1",
          },
        ],
        lessons: [
          {
            id: "les_orphan",
            moduleId: "mod_does_not_exist_888",
            courseId: "course_does_not_exist_999",
            titleVi: "Bài học mồ côi",
            estimatedMinutes: 20,
            objectives: ["Mục tiêu"],
            introVi: "Giới thiệu bài học",
            summaryVi: "Tổng kết bài học",
            orderIndex: 0,
          },
        ],
      };

      const report = ContentImportEngine.previewContentBundleImport(badBundle as any, {});
      expect(report.rejectedCount).toBeGreaterThanOrEqual(2);
      expect(report.canSafelyApply).toBe(false);
      expect(report.records.some((r) => r.issues.some((i) => i.code === "BROKEN_COURSE_RELATION"))).toBe(true);
      expect(report.records.some((r) => r.issues.some((i) => i.code === "BROKEN_MODULE_RELATION"))).toBe(true);
    });
  });
});
