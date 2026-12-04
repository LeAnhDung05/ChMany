import { beforeEach, describe, expect, it } from "vitest";
import { repository } from "@/lib/db/repository";
import {
  getEffectivePaymentConfig,
  resetInMemoryPlatformSettings,
  savePaymentSettings,
} from "@/lib/settings/platform-settings";
import {
  getCmsRevisionById,
  listCmsRevisions,
  recordCmsRevision,
  resetInMemoryCmsRevisionsForTest,
  scanCatalogGovernance,
  validateCmsEntity,
} from "@/lib/cms/cms-governance-service";

describe("Phase 4 — CMS Governance, Pre-Publish Validation, Anti-Duplication & Versioning", () => {
  beforeEach(() => {
    resetInMemoryCmsRevisionsForTest();
  });

  it("scans entire live catalog with 0 German/Chinese language-separation violations and normalized inventory", () => {
    const catalog = repository.getCmsCatalogSnapshot();
    const audit = scanCatalogGovernance(catalog);

    expect(audit.languageSeparationViolations).toHaveLength(0);
    expect(audit.inventory.length).toBeGreaterThanOrEqual(8);

    const examsRow = audit.inventory.find((r) => r.key === "exams");
    expect(examsRow).toBeDefined();
    expect(examsRow!.deCount).toBeGreaterThanOrEqual(6);
    expect(examsRow!.zhCount).toBeGreaterThanOrEqual(6);

    const vocabRow = audit.inventory.find((r) => r.key === "vocabulary");
    expect(vocabRow).toBeDefined();
    expect(vocabRow!.deCount).toBeGreaterThan(100);
    expect(vocabRow!.zhCount).toBeGreaterThan(100);
  });

  it("strictly rejects cross-language framework contamination (Goethe on ZH, HSK on DE)", () => {
    const catalog = repository.getCmsCatalogSnapshot();

    const badZhExam = validateCmsEntity(
      "exam",
      {
        languageCode: "zh",
        examFramework: "goethe",
        levelCode: "B1",
        title: "Đề thi trộn khung không hợp lệ",
        durationMinutes: 60,
        passingScore: 60,
        totalScore: 100,
      },
      catalog
    );
    expect(badZhExam.isValid).toBe(false);
    expect(badZhExam.canPublish).toBe(false);
    expect(badZhExam.errors.some((e) => e.code === "CROSS_LANGUAGE_FRAMEWORK")).toBe(true);

    const badDeCourse = validateCmsEntity(
      "course",
      {
        languageCode: "de",
        levelId: "de_a1",
        frameworkId: "hsk_3_0",
        titleVi: "Khóa Đức gán nhầm HSK 3.0",
      },
      catalog
    );
    expect(badDeCourse.isValid).toBe(false);
    expect(badDeCourse.errors.some((e) => e.code === "CROSS_LANGUAGE_FRAMEWORK")).toBe(true);
  });

  it("enforces Chinese Pinyin requirement and German umlaut/article pedagogy hints", () => {
    const catalog = repository.getCmsCatalogSnapshot();

    const zhNoPinyin = validateCmsEntity(
      "vocabulary",
      {
        languageCode: "zh",
        levelCode: "HSK 3",
        frameworkId: "hsk_3_0",
        word: "可持续发展",
        translationVi: "phát triển bền vững",
      },
      catalog
    );
    expect(zhNoPinyin.canPublish).toBe(false);
    expect(zhNoPinyin.errors.some((e) => e.code === "MISSING_ZH_PINYIN")).toBe(true);

    const deValid = validateCmsEntity(
      "vocabulary",
      {
        languageCode: "de",
        levelCode: "B2",
        frameworkId: "cefr",
        word: "Überprüfung",
        deArticle: "die",
        partOfSpeech: "noun",
        translationVi: "sự kiểm tra, thẩm định",
      },
      catalog
    );
    expect(deValid.isValid).toBe(true);
    expect(deValid.canPublish).toBe(true);
    expect(deValid.warnings).toHaveLength(0);
  });

  it("detects duplicate exam codes and duplicate vocabulary entries before publish", () => {
    const catalog = repository.getCmsCatalogSnapshot();
    const existingVocab = catalog.vocabulary[0];
    const existingExamWithCode = catalog.exams.find((e) => Boolean(e.examCode));
    expect(existingVocab).toBeDefined();
    expect(existingExamWithCode).toBeDefined();

    const dupVocab = validateCmsEntity(
      "vocabulary",
      {
        languageCode: existingVocab.languageCode,
        levelCode: existingVocab.levelCode,
        word: existingVocab.word,
        translationVi: existingVocab.translationVi,
        zhPinyin: existingVocab.zhPinyin || "nǐ hǎo",
      },
      catalog
    );
    expect(dupVocab.duplicates.length).toBeGreaterThanOrEqual(1);
    expect(dupVocab.canPublish).toBe(false);

    const dupExam = validateCmsEntity(
      "exam",
      {
        languageCode: existingExamWithCode!.languageCode,
        examFramework: existingExamWithCode!.examFramework,
        levelCode: existingExamWithCode!.levelCode,
        examCode: existingExamWithCode!.examCode,
        title: "Đề mới nhưng trùng mã đề cũ",
        durationMinutes: 90,
        passingScore: 60,
        totalScore: 100,
      },
      catalog
    );
    expect(dupExam.duplicates.some((d) => d.matchedField === "examCode")).toBe(true);
    expect(dupExam.canPublish).toBe(false);
  });

  it("blocks objective questions without correctAnswer and exams with invalid score bounds", () => {
    const catalog = repository.getCmsCatalogSnapshot();

    const badQuestion = validateCmsEntity(
      "question",
      {
        languageCode: "de",
        levelCode: "B1",
        skill: "reading",
        questionType: "single_choice",
        promptVi: "Chọn đáp án đúng cho câu hỏi B1?",
        options: ["A", "B"],
      },
      catalog
    );
    expect(badQuestion.canPublish).toBe(false);
    expect(badQuestion.errors.some((e) => e.code === "MISSING_CORRECT_ANSWER")).toBe(true);

    const badExam = validateCmsEntity(
      "exam",
      {
        languageCode: "de",
        examFramework: "goethe",
        levelCode: "B2",
        title: "Đề sai ngưỡng đạt",
        durationMinutes: 90,
        passingScore: 120,
        totalScore: 100,
      },
      catalog
    );
    expect(badExam.canPublish).toBe(false);
    expect(badExam.errors.some((e) => e.code === "INVALID_SCORE_THRESHOLD")).toBe(true);
  });

  it("records immutable incremental revisions and supports revision lookup for rollback", async () => {
    const rev1 = await recordCmsRevision({
      entityType: "vocabulary",
      entityId: "voc_phase4_test_01",
      languageCode: "de",
      levelCode: "B2",
      editorialStatus: "draft",
      changeSummaryVi: "Tạo bản nháp ban đầu",
      sourceOrigin: "chmany_editorial_v4",
      snapshot: { id: "voc_phase4_test_01", word: "Nachhaltigkeit", translationVi: "tính bền vững" },
      actorEmail: "editor@chmany.edu.vn",
    });

    const rev2 = await recordCmsRevision({
      entityType: "vocabulary",
      entityId: "voc_phase4_test_01",
      languageCode: "de",
      levelCode: "B2",
      editorialStatus: "published",
      changeSummaryVi: "Kiểm duyệt & xuất bản chính thức",
      sourceOrigin: "chmany_editorial_v4",
      snapshot: {
        id: "voc_phase4_test_01",
        word: "Nachhaltigkeit",
        deArticle: "die",
        translationVi: "tính bền vững (kinh tế/môi trường)",
      },
      actorEmail: "admin@chmany.edu.vn",
    });

    expect(rev1.versionNumber).toBe(1);
    expect(rev2.versionNumber).toBe(2);
    expect(rev2.versionLabel).toBe("2.0.0");

    const { revisions } = await listCmsRevisions({
      entityType: "vocabulary",
      entityId: "voc_phase4_test_01",
    });
    expect(revisions).toHaveLength(2);
    expect(revisions[0].versionNumber).toBe(2);

    const foundRev1 = await getCmsRevisionById(rev1.id);
    expect(foundRev1).not.toBeNull();
    expect(foundRev1!.snapshot.translationVi).toBe("tính bền vững");
  });

  it("enforces RBAC on editorial status transitions including exams", async () => {
    await expect(
      repository.updateContentEditorialStatus("exam", "exam_hsk30_1_mock", "draft", "student")
    ).rejects.toThrow(/thẩm quyền/i);

    const resDraft = await repository.updateContentEditorialStatus(
      "exam",
      "exam_hsk30_1_mock",
      "draft",
      "content_editor"
    );
    expect(resDraft.success).toBe(true);

    // Restore back to published so other tests see published state
    const resPub = await repository.updateContentEditorialStatus(
      "exam",
      "exam_hsk30_1_mock",
      "published",
      "admin"
    );
    expect(resPub.success).toBe(true);
  });

  it("supports reversible temporary payment lock while preserving bank settings", async () => {
    resetInMemoryPlatformSettings();
    const locked = await savePaymentSettings({
      bankId: "MB",
      bankName: "MB BANK",
      accountNo: "0332174590",
      accountName: "LE ANH DUNG",
      manualTransferEnabled: true,
      paymentsLocked: true,
      paymentLockReason: "Tạm khóa chờ khai báo Bộ Công Thương.",
    });

    expect(locked.paymentsLocked).toBe(true);
    expect(locked.status).toBe("not_available");
    expect(locked.activationMode).toBe("unconfigured");
    expect(locked.message).toContain("Bộ Công Thương");
    expect(locked.accountNo).toBe("0332174590");

    const unlocked = await savePaymentSettings({
      bankId: "MB",
      bankName: "MB BANK",
      accountNo: "0332174590",
      accountName: "LE ANH DUNG",
      manualTransferEnabled: true,
      paymentsLocked: false,
    });
    expect(unlocked.paymentsLocked).toBe(false);
    expect(unlocked.status).toBe("available");
    expect(unlocked.activationMode).toBe("manual_vietqr");

    const effective = await getEffectivePaymentConfig();
    expect(effective.status).toBe("available");
    resetInMemoryPlatformSettings();
  });
});
