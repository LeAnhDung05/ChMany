import { describe, expect, it } from "vitest";
import { repository } from "@/lib/db/repository";
import type { GeneratedLearningContent } from "@/types/research";

describe("curriculum content publishing safeguards", () => {
  it("blocks a draft that has not received human approval", async () => {
    await expect(repository.publishGeneratedContentToLms("gen_zh_001")).rejects.toThrow(
      "Content must pass validation and receive an authorized human review before publication"
    );
  });

  it("does not route HSK 3.0 content into an HSK Legacy course when its level is missing", async () => {
    const now = new Date().toISOString();
    const content: GeneratedLearningContent = {
      id: "test_hsk30_unmapped",
      researchJobId: "test_job",
      sourceDiscoveryIds: [],
      title: "HSK 3.0 test draft",
      language: "zh",
      framework: "hsk_3_0",
      level: "HSK 1",
      skill: "general",
      contentType: "integrated_lesson",
      structuredContent: { summaryVi: "Test-only content" },
      learningObjectives: ["Test-only objective"],
      qualityScores: {
        linguisticAccuracy: 100,
        educationalQuality: 100,
        levelAppropriateness: 100,
        sourceConfidence: 100,
        originality: 100,
        citationCompleteness: 100,
        validationSummary: "Test fixture only",
        passedChecks: true,
        flaggedIssues: [],
      },
      generationModel: "test fixture",
      generationStatus: "approved",
      provenance: [],
      duplicateCheck: { isDuplicate: false, similarityScore: 0, recommendation: "none" },
      reviewerId: "test_editor",
      reviewerName: "Test editor",
      approvedAt: now,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    await repository.createGeneratedLearningContent(content);

    await expect(repository.publishGeneratedContentToLms(content.id)).rejects.toThrow(
      "No curriculum level exists for hsk_3_0 / HSK 1"
    );
  });

  it("rejects a language/framework mismatch before writing any curriculum records", async () => {
    const now = new Date().toISOString();
    const content: GeneratedLearningContent = {
      id: "test_mismatched_framework_language",
      researchJobId: "test_job",
      sourceDiscoveryIds: [],
      title: "Mismatched framework test draft",
      language: "zh",
      framework: "cefr",
      level: "A1",
      skill: "general",
      contentType: "integrated_lesson",
      structuredContent: { summaryVi: "Test-only content" },
      learningObjectives: ["Test-only objective"],
      qualityScores: {
        linguisticAccuracy: 100,
        educationalQuality: 100,
        levelAppropriateness: 100,
        sourceConfidence: 100,
        originality: 100,
        citationCompleteness: 100,
        validationSummary: "Test fixture only",
        passedChecks: true,
        flaggedIssues: [],
      },
      generationModel: "test fixture",
      generationStatus: "approved",
      provenance: [],
      duplicateCheck: { isDuplicate: false, similarityScore: 0, recommendation: "none" },
      reviewerId: "test_editor",
      reviewerName: "Test editor",
      approvedAt: now,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    await repository.createGeneratedLearningContent(content);

    await expect(repository.publishGeneratedContentToLms(content.id)).rejects.toThrow(
      "Language zh is incompatible with framework cefr"
    );
  });

  it.each(["", "Band"]) ("rejects an empty or malformed TOCFL level: %s", async (level) => {
    const content = buildApprovedTocflContent(level);
    await repository.createGeneratedLearningContent(content);

    await expect(repository.publishGeneratedContentToLms(content.id)).rejects.toThrow(
      `No curriculum level exists for tocfl / ${level}`
    );
  });

  it("maps an explicit TOCFL Level 1 alias only to Band A and prevents duplicate publication", async () => {
    const content = buildApprovedTocflContent("Level 1");
    await repository.createGeneratedLearningContent(content);

    const firstPublish = await repository.publishGeneratedContentToLms(content.id);
    expect(firstPublish.success).toBe(true);
    expect(firstPublish.lessonId).toBeDefined();

    const lessonCountAfterFirstPublish = repository.getContentSnapshot().lessons.length;
    await expect(repository.publishGeneratedContentToLms(content.id)).rejects.toThrow(
      "Content has already been published"
    );
    expect(repository.getContentSnapshot().lessons).toHaveLength(lessonCountAfterFirstPublish);
  });
});

function buildApprovedTocflContent(level: string): GeneratedLearningContent {
  const now = new Date().toISOString();
  return {
    id: `test_tocfl_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    researchJobId: "test_job",
    sourceDiscoveryIds: [],
    title: "TOCFL level mapping test",
    language: "zh",
    framework: "tocfl",
    level,
    skill: "general",
    contentType: "integrated_lesson",
    structuredContent: { summaryVi: "Test-only content" },
    learningObjectives: ["Test-only objective"],
    qualityScores: {
      linguisticAccuracy: 100,
      educationalQuality: 100,
      levelAppropriateness: 100,
      sourceConfidence: 100,
      originality: 100,
      citationCompleteness: 100,
      validationSummary: "Test fixture only",
      passedChecks: true,
      flaggedIssues: [],
    },
    generationModel: "test fixture",
    generationStatus: "approved",
    provenance: [],
    duplicateCheck: { isDuplicate: false, similarityScore: 0, recommendation: "none" },
    reviewerId: "test_editor",
    reviewerName: "Test editor",
    approvedAt: now,
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}
