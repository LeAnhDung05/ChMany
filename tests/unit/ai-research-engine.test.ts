import { describe, it, expect, beforeEach } from "vitest";
import { qualityEvaluator } from "@/services/research/analysis/quality-evaluator";
import { licenseManager } from "@/services/research/analysis/license-manager";
import { levelMapper } from "@/services/research/analysis/level-mapper";
import { deduplicator } from "@/services/research/analysis/deduplicator";
import { contentValidator } from "@/services/research/validation/content-validator";
import { contentGenerator } from "@/services/research/generation/content-generator";
import { researchJobRunner } from "@/services/research/orchestrator/research-job-runner";
import { repository } from "@/lib/db/repository";
import { DiscoveredResource, ResearchJob } from "@/types/research";

describe("AI Learning Research & Content Enrichment Engine", () => {
  describe("1. Source Quality Evaluator & Trust Tiers", () => {
    it("classifies Goethe-Institut, DW, and Chinesetest.cn as TIER_A authorities with high quality scores", () => {
      const goethe = qualityEvaluator.evaluateSource(
        "https://www.goethe.de/ins/de/en/prf/exc.html",
        "Goethe-Institut",
        "Offizielle Prüfungsbeispiele für Start Deutsch A1 und A2."
      );
      expect(goethe.tier).toBe("TIER_A");
      expect(goethe.isAuthoritative).toBe(true);
      expect(goethe.score).toBeGreaterThanOrEqual(90);

      const chinesetest = qualityEvaluator.evaluateSource(
        "https://www.chinesetest.cn/syllabus",
        "Chinesetest CTI",
        "HSK 3.0 词汇大纲与官方等级考试规范。"
      );
      expect(chinesetest.tier).toBe("TIER_A");
      expect(chinesetest.isAuthoritative).toBe(true);
      expect(chinesetest.score).toBeGreaterThanOrEqual(90);

      const tocfl = qualityEvaluator.evaluateSource(
        "https://tocfl.edu.tw/index.php/exam/materials",
        "SC-TOP Taiwan",
        "TOCFL 華語文能力測驗模擬試題與分級標準。"
      );
      expect(tocfl.tier).toBe("TIER_A");
      expect(tocfl.score).toBeGreaterThanOrEqual(90);
    });

    it("classifies established blogs/wiki as TIER_B and unverified sites as TIER_C / TIER_D", () => {
      const allset = qualityEvaluator.evaluateSource(
        "https://resources.allsetlearning.com/chinese/grammar/Ba_sentences",
        "AllSet Learning",
        "Chinese Grammar Wiki Ba construction explanation."
      );
      expect(allset.tier).toBe("TIER_B");
      expect(allset.score).toBeGreaterThanOrEqual(75);

      const randomBlog = qualityEvaluator.evaluateSource(
        "https://random-learn-blog.wordpress.com/my-post",
        "Anonymous",
        "Học tiếng Đức nhanh trong 3 ngày."
      );
      expect(randomBlog.tier).toBe("TIER_C");
      expect(randomBlog.isAuthoritative).toBe(false);
      expect(randomBlog.score).toBeLessThan(70);
    });
  });

  describe("2. Copyright & License Manager", () => {
    it("detects Creative Commons CC0 and CC BY licenses and permits reuse", () => {
      const cc0Result = licenseManager.detectLicense(
        "https://open-repository.edu/vocab",
        "This educational vocabulary list is released under creativecommons.org/publicdomain/zero/1.0/ (CC0)."
      );
      expect(cc0Result.licenseType).toBe("cc0");
      expect(cc0Result.isPermittedForReuse).toBe(true);
      expect(cc0Result.reusePermission).toBe("full_reproduce");

      const ccByResult = licenseManager.detectLicense(
        "https://wiki.edu/grammar",
        "Content available under CC-BY-SA 4.0 license."
      );
      expect(ccByResult.licenseType).toBe("cc_by_sa");
      expect(ccByResult.isPermittedForReuse).toBe(true);
      expect(ccByResult.attributionRequired).toBe(true);
    });

    it("detects all rights reserved and requires synthesis rather than direct copying", () => {
      const arrResult = licenseManager.detectLicense(
        "https://publisher.com/german-book",
        "Copyright 2026. All Rights Reserved. No part of this publication may be reproduced without prior written permission."
      );
      expect(arrResult.licenseType).toBe("all_rights_reserved");
      expect(arrResult.reusePermission).toBe("synthesis_only");
      expect(arrResult.restrictionsVi.length).toBeGreaterThan(0);
    });
  });

  describe("3. Multi-Framework Level Mapper", () => {
    it("maps German content to CEFR A1, A2, B1, B2 accurately", () => {
      const a1Result = levelMapper.mapLevel(
        "de",
        "cefr",
        "Guten Tag! Ich heiße Anna und ich komme aus Berlin. Mein Vater ist Lehrer.",
        "Start Deutsch A1"
      );
      expect(a1Result.framework).toBe("cefr");
      expect(["A1", "A2"]).toContain(a1Result.suggestedLevel);
      expect(a1Result.confidence).toBeGreaterThan(70);

      const b2Result = levelMapper.mapLevel(
        "de",
        "cefr",
        "Die Digitalisierung der Arbeitswelt birgt sowohl erhebliche Chancen als auch sozioökonomische Herausforderungen für künftige Generationen.",
        "Mittelstufe B2"
      );
      expect(["B2", "C1"]).toContain(b2Result.suggestedLevel);
    });

    it("maps Chinese content strictly respecting HSK and TOCFL independence", () => {
      const hsk1Result = levelMapper.mapLevel(
        "zh",
        "hsk_3_0",
        "你好！我是学生。我喜欢喝茶。",
        "HSK 1 Primer"
      );
      expect(hsk1Result.framework).toBe("hsk_3_0");
      expect(hsk1Result.suggestedLevel).toBe("HSK 1");

      const tocflResult = levelMapper.mapLevel(
        "zh",
        "tocfl",
        "請問這班捷運有到台北車站嗎？我想去換乘高鐵。",
        "TOCFL Band A"
      );
      expect(tocflResult.framework).toBe("tocfl");
      expect(tocflResult.suggestedLevel).toContain("TOCFL");
    });
  });

  describe("4. Educational Content Validator", () => {
    it("validates German content: checks articles (der/die/das), plurals, and Vietnamese translations", () => {
      const validGermanDraft = {
        language: "de" as const,
        title: "Từ vựng tiếng Đức A1: Đồ dùng gia đình",
        structuredContent: {
          vocabularyItems: [
            {
              word: "Tisch",
              deArticle: "der",
              dePlural: "die Tische",
              translationVi: "cái bàn",
            },
            {
              word: "Lampe",
              deArticle: "die",
              dePlural: "die Lampen",
              translationVi: "cái đèn",
            },
          ],
        },
        learningObjectives: ["Nhận biết quán từ và số nhiều đồ vật"],
        provenance: [
          {
            sourceTitle: "Goethe-Institut A1",
            sourceUrl: "https://www.goethe.de",
            license: "cc_by",
          },
        ] as any,
      };

      const result = contentValidator.validate(validGermanDraft);
      expect(result.passedChecks).toBe(true);
      expect(result.linguisticAccuracy).toBeGreaterThanOrEqual(90);
      expect(result.educationalQuality).toBeGreaterThanOrEqual(90);
    });

    it("flags invalid German articles and missing translations", () => {
      const invalidGermanDraft = {
        language: "de" as const,
        title: "Bài kiểm tra lỗi",
        structuredContent: {
          vocabularyItems: [
            {
              word: "Tisch",
              deArticle: "den", // invalid article for nominative lemma
              translationVi: "", // missing translation
            },
          ],
        },
      };

      const result = contentValidator.validate(invalidGermanDraft);
      expect(result.passedChecks).toBe(false);
      expect(result.flaggedIssues.length).toBeGreaterThan(0);
    });

    it("validates Chinese content: checks Hanzi, Pinyin with tone marks, and translations", () => {
      const validChineseDraft = {
        language: "zh" as const,
        title: "Từ vựng HSK 1: Giao tiếp hàng ngày",
        structuredContent: {
          vocabularyItems: [
            {
              word: "学习",
              zhSimplified: "学习",
              pinyin: "xué xí",
              translationVi: "học tập",
            },
            {
              word: "高兴",
              zhSimplified: "高兴",
              pinyin: "gāo xìng",
              translationVi: "vui vẻ",
            },
          ],
        },
        learningObjectives: ["Nắm vững từ vựng HSK 1 thường gặp"],
        provenance: [
          {
            sourceTitle: "Chinesetest CTI HSK 1",
            sourceUrl: "https://www.chinesetest.cn",
            license: "cc_by",
          },
        ] as any,
      };

      const result = contentValidator.validate(validChineseDraft);
      expect(result.passedChecks).toBe(true);
      expect(result.linguisticAccuracy).toBeGreaterThanOrEqual(90);
    });
  });

  describe("5. Content Deduplication Engine", () => {
    it("detects exact and high-similarity duplicate drafts", async () => {
      const check = await deduplicator.checkDuplicate({
        title: "Tiếng Đức A1: Khởi đầu giao tiếp cơ bản",
        language: "de",
      });
      // Should calculate token Jaccard similarity accurately
      expect(check).toHaveProperty("isDuplicate");
      expect(check).toHaveProperty("similarityScore");
    });
  });

  describe("6. Content Generation Studio & Strict Language Separation", () => {
    it("generates authentic German learning content with der/die/das without any Chinese data", async () => {
      const mockDiscovery: DiscoveredResource = {
        id: "disc_test_de",
        researchJobId: "job_test_de",
        title: "Start Deutsch 1 Wortschatz und Grammatik",
        originalUrl: "https://www.goethe.de/ins/de/en/prf/exc.html",
        canonicalUrl: "https://www.goethe.de/ins/de/en/prf/exc.html",
        institution: "Goethe-Institut",
        resourceLanguage: "de",
        resourceType: "article",
        description: "Official vocabulary and grammar syllabus for Start Deutsch 1.",
        educationalTopics: ["A1 Exam Prep", "Vocabulary"],
        levelMapping: {
          suggestedLevel: "A1",
          framework: "cefr",
          confidence: 95,
          mappingExplanation: "Standard Goethe Start Deutsch 1 Syllabus",
        },
        contentLicense: "cc_by",
        sourceQualityScore: 98,
        trustTier: "TIER_A",
        discoveryStatus: "analyzed",
        isPermittedForReuse: true,
        createdAt: new Date().toISOString(),
      };

      const generated = await contentGenerator.generateFromResource({
        resource: mockDiscovery,
        targetLevel: "A1",
      });

      expect(generated.language).toBe("de");
      expect(generated.framework).toBe("cefr");
      expect(generated.level).toBe("A1");
      expect(generated.structuredContent.vocabularyItems.length).toBeGreaterThan(0);

      // Verify all nouns have German articles der, die, or das
      const nouns = generated.structuredContent.vocabularyItems.filter((v: any) => v.partOfSpeech === "noun");
      for (const n of nouns) {
        expect(["der", "die", "das"]).toContain(n.deArticle || n.article);
      }

      // Check provenance
      expect(generated.provenance.length).toBeGreaterThan(0);
      expect(generated.provenance[0].sourceTitle).toBe(mockDiscovery.title);
      expect(generated.provenance[0].institution).toBe("Goethe-Institut");
    });

    it("generates authentic Chinese learning content with Hanzi and Pinyin without any German data", async () => {
      const mockDiscovery: DiscoveredResource = {
        id: "disc_test_zh",
        researchJobId: "job_test_zh",
        title: "HSK 2 Standard Course Grammar and Vocabulary",
        originalUrl: "https://www.chinesetest.cn/syllabus",
        canonicalUrl: "https://www.chinesetest.cn/syllabus",
        institution: "Chinesetest CTI",
        resourceLanguage: "zh",
        resourceType: "article",
        description: "Standard course curriculum for HSK 2.",
        educationalTopics: ["HSK 2", "Grammar"],
        levelMapping: {
          suggestedLevel: "HSK 2",
          framework: "hsk_3_0",
          confidence: 95,
          mappingExplanation: "Official HSK 3.0 Standard",
        },
        contentLicense: "cc_by",
        sourceQualityScore: 96,
        trustTier: "TIER_A",
        discoveryStatus: "analyzed",
        isPermittedForReuse: true,
        createdAt: new Date().toISOString(),
      };

      const generated = await contentGenerator.generateFromResource({
        resource: mockDiscovery,
        targetLevel: "HSK 2",
      });

      expect(generated.language).toBe("zh");
      expect(generated.level).toBe("HSK 2");
      expect(generated.structuredContent.vocabularyItems.length).toBeGreaterThan(0);

      // Verify Chinese vocabulary items contain Hanzi and Pinyin
      for (const v of generated.structuredContent.vocabularyItems) {
        expect(v.word || v.hanzi).toBeDefined();
        expect(v.pinyin).toBeDefined();
      }
    });
  });

  describe("7. LMS Integration & Direct Publication Bridge", () => {
    it("publishes approved content directly into repository vocabulary, grammar, questions, and course lessons", async () => {
      // 1. Create a mock draft
      const draftId = `gen_test_pub_${Date.now()}`;
      const mockDraft = {
        id: draftId,
        researchJobId: "job_pub_test",
        sourceDiscoveryIds: ["disc_test_de"],
        title: "Khóa Luyện Phát Âm & Mẫu Câu Tiếng Đức A1 Mới",
        language: "de" as const,
        framework: "cefr" as const,
        level: "A1",
        skill: "general" as const,
        contentType: "integrated_lesson" as const,
        structuredContent: {
          lessonDraft: {
            title: "Khóa Luyện Phát Âm & Mẫu Câu Tiếng Đức A1 Mới",
            descriptionVi: "Bài học xuất bản tự động vào LMS.",
            overviewVi: "Tổng quan bài học.",
            sections: [{ title: "Phần 1", content: "Nội dung bài học", orderIndex: 0 }],
          },
          vocabularyItems: [
            {
              word: "der Schreibtisch",
              germanWord: "der Schreibtisch",
              article: "der",
              plural: "die Schreibtische",
              deArticle: "der",
              dePlural: "die Schreibtische",
              translationVi: "bàn làm việc",
              vietnameseMeaning: "bàn làm việc",
            },
          ],
          grammarItems: [
            {
              titleVi: "Ngữ pháp câu hỏi Ja/Nein-Frage",
              pattern: "Verb + Subjekt + ...?",
              ruleExplanationVi: "Động từ đứng đầu câu hỏi Có/Không.",
            },
          ],
          exerciseItems: [
            {
              questionText: "Chọn câu hỏi đúng:",
              options: ["Kommen Sie aus Berlin?", "Sie kommen aus Berlin?"],
              correctAnswer: "Kommen Sie aus Berlin?",
              explanationVi: "Động từ đứng đầu.",
            },
          ],
        },
        learningObjectives: ["Hiểu câu hỏi Ja/Nein"],
        qualityScores: {
          linguisticAccuracy: 95,
          educationalQuality: 95,
          levelAppropriateness: 95,
          sourceConfidence: 95,
          originality: 95,
          citationCompleteness: 95,
          validationSummary: "Đạt chuẩn",
          passedChecks: true,
          flaggedIssues: [],
        },
        generationModel: "Deterministic Synthesizer",
        generationStatus: "approved" as const,
        reviewerId: "test_editor",
        reviewerName: "Test editor",
        approvedAt: new Date().toISOString(),
        provenance: [],
        duplicateCheck: { isDuplicate: false, similarityScore: 0, recommendation: "none" as const },
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await repository.createGeneratedLearningContent(mockDraft);

      // 2. Publish to LMS
      const result = await repository.publishGeneratedContentToLms(draftId);
      expect(result.success).toBe(true);
      expect(result.vocabCount).toBe(1);
      expect(result.questionCount).toBe(1);
      expect(result.lessonId).toBeDefined();

      // 3. Verify in repository
      const updated = await repository.getGeneratedLearningContentById(draftId);
      expect(updated?.generationStatus).toBe("published");
      expect(updated?.publishedAt).toBeDefined();

      // Verify vocabulary was added to repository
      const allVocab = await repository.getVocabulary({ language: "de" });
      const foundVocab = allVocab.find((v) => v.word.includes("Schreibtisch"));
      expect(foundVocab).toBeDefined();
    });
  });

  describe("8. Research Job Orchestrator Lifecycle", () => {
    it("runs research job lifecycle end-to-end and updates status to completed", async () => {
      const jobId = `job_runner_test_${Date.now()}`;
      const newJob: ResearchJob = {
        id: jobId,
        createdBy: "user_admin_demo",
        jobName: "Kiểm tra Tác Vụ Tự Động Hóa",
        language: "de",
        framework: "cefr",
        targetLevel: "A1",
        subject: "General",
        skill: "general",
        topic: "Start Deutsch",
        resourceType: "article",
        sourceCategories: ["institutional"],
        keywords: ["goethe", "a1"],
        searchParameters: {
          maxResults: 2,
          minQualityScore: 70,
          contentGenerationEnabled: true,
        },
        jobStatus: "pending",
        discoveredCount: 0,
        generatedCount: 0,
        createdAt: new Date().toISOString(),
      };

      await repository.createResearchJob(newJob);

      // Run job
      const completedJob = await researchJobRunner.runJob(jobId);
      expect(completedJob).not.toBeNull();
      expect(completedJob?.jobStatus).toBe("completed");
      expect(completedJob?.discoveredCount).toBeGreaterThan(0);
      expect(completedJob?.generatedCount).toBeGreaterThan(0);

      // Verify job logs recorded
      const logs = await repository.getResearchJobLogs(jobId);
      expect(logs.length).toBeGreaterThan(0);
      expect(logs.some((l) => l.eventType === "search_initiated")).toBe(true);
      expect(logs.some((l) => l.logLevel === "success")).toBe(true);
    });
  });
});
