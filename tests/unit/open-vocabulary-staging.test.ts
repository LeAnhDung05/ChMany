import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  detectChineseTraditionalVariantWarning,
  evaluateStagingPublishGate,
  isValidLevelForLanguage,
} from "@/lib/vocabulary/open-staging-governance";
import type { VocabularyStagingItem } from "@/types";

const SAMPLE_DE_SHIBERU: VocabularyStagingItem = {
  id: "de-shiberu-test01",
  stagingPool: "open_vocabulary",
  sourceDocId: "src_open_shiberu_de_frequency_2026",
  languageCode: "de",
  frameworkId: "cefr",
  levelCode: "UNASSIGNED",
  word: "Wohnung",
  lemma: "Wohnung",
  translationVi: "",
  partOfSpeech: "noun",
  sourceLicenseCategory: "cc_by_sa",
  licenseName: "CC BY-SA 4.0",
  commercialUseAllowed: true,
  shareAlikeRequired: true,
  translationStatus: "pending",
  verificationStatus: "needs_review",
  frequencyRank: 420,
};

const SAMPLE_ZH_HEARMANDARIN: VocabularyStagingItem = {
  id: "zh-hearmandarin-test01",
  stagingPool: "open_vocabulary",
  sourceDocId: "src_open_hearmandarin_hsk30",
  languageCode: "zh",
  frameworkId: "hsk_3_0",
  levelCode: "1",
  word: "和",
  lemma: "和",
  translationVi: "",
  partOfSpeech: "conjunction",
  zhSimplified: "和",
  zhTraditional: "咊",
  zhPinyin: "hé",
  sourceGlossEn: "and; with",
  sourceLicenseCategory: "cc_by",
  licenseName: "CC BY 4.0",
  commercialUseAllowed: true,
  shareAlikeRequired: false,
  translationStatus: "pending",
  verificationStatus: "needs_review",
};

describe("Open Vocabulary Pipeline & Staging Publish Governance", () => {
  it("blocks unreviewed and machine-translated records even when all lexical fields are supplied (LC-01)", () => {
    // 1. needs_review + pending must be blocked
    const blockedNeedsReview = evaluateStagingPublishGate(SAMPLE_DE_SHIBERU, {
      translationVi: "Căn hộ",
      levelCode: "A1",
      deArticle: "die",
      dePlural: "die Wohnungen",
      acknowledgeShareAlike: true,
    });
    expect(blockedNeedsReview.allowed).toBe(false);
    expect(blockedNeedsReview.reason).toMatch(/verified/i);

    // 2. verified + machine_translated must still be blocked until human_reviewed
    const blockedMachineTranslated = evaluateStagingPublishGate(
      {
        ...SAMPLE_ZH_HEARMANDARIN,
        verificationStatus: "verified",
        translationStatus: "machine_translated",
        zhTraditional: "和",
      },
      {
        translationVi: "và; cùng với",
      }
    );
    expect(blockedMachineTranslated.allowed).toBe(false);
    expect(blockedMachineTranslated.reason).toMatch(/human_reviewed|dịch máy/i);
  });

  it("blocks German CC BY-SA frequency records until verified, human_reviewed, ShareAlike ack, CEFR level, article, and plural are provided", () => {
    const reviewedGerman: VocabularyStagingItem = {
      ...SAMPLE_DE_SHIBERU,
      verificationStatus: "verified",
      translationStatus: "human_reviewed",
    };

    const blockedShareAlike = evaluateStagingPublishGate(reviewedGerman, {
      translationVi: "Căn hộ",
      levelCode: "A1",
      deArticle: "die",
      dePlural: "die Wohnungen",
    });
    expect(blockedShareAlike.allowed).toBe(false);
    expect(blockedShareAlike.reason).toMatch(/ShareAlike/i);

    const blockedUnassigned = evaluateStagingPublishGate(reviewedGerman, {
      translationVi: "Căn hộ",
      levelCode: "UNASSIGNED",
      deArticle: "die",
      dePlural: "die Wohnungen",
      acknowledgeShareAlike: true,
    });
    expect(blockedUnassigned.allowed).toBe(false);
    expect(blockedUnassigned.reason).toMatch(/CEFR/i);

    const blockedArticle = evaluateStagingPublishGate(reviewedGerman, {
      translationVi: "Căn hộ",
      levelCode: "A1",
      deArticle: "",
      dePlural: "die Wohnungen",
      acknowledgeShareAlike: true,
    });
    expect(blockedArticle.allowed).toBe(false);
    expect(blockedArticle.reason).toMatch(/quán từ/i);

    const blockedPlural = evaluateStagingPublishGate(reviewedGerman, {
      translationVi: "Căn hộ",
      levelCode: "A1",
      deArticle: "die",
      dePlural: "",
      acknowledgeShareAlike: true,
    });
    expect(blockedPlural.allowed).toBe(false);
    expect(blockedPlural.reason).toMatch(/số nhiều/i);

    const blockedHalfExample = evaluateStagingPublishGate(reviewedGerman, {
      translationVi: "Căn hộ",
      levelCode: "A1",
      deArticle: "die",
      dePlural: "die Wohnungen",
      exampleSentence: "Die Wohnung ist hell.",
      acknowledgeShareAlike: true,
    });
    expect(blockedHalfExample.allowed).toBe(false);
    expect(blockedHalfExample.reason).toMatch(/ví dụ/i);

    const approved = evaluateStagingPublishGate(reviewedGerman, {
      translationVi: "Căn hộ",
      levelCode: "A1",
      deArticle: "die",
      dePlural: "die Wohnungen",
      exampleSentence: "Die Wohnung ist hell.",
      exampleSentenceVi: "Căn hộ này sáng sủa.",
      acknowledgeShareAlike: true,
    });
    expect(approved.allowed).toBe(true);
    expect(approved.mergedItem?.levelCode).toBe("A1");
    expect(approved.mergedItem?.deArticle).toBe("die");
    expect(approved.mergedItem?.dePlural).toBe("die Wohnungen");
  });

  it("blocks archaic Chinese traditional variants and allows publish once human-reviewed and standardized", () => {
    const variantWarning = detectChineseTraditionalVariantWarning(
      SAMPLE_ZH_HEARMANDARIN.word,
      SAMPLE_ZH_HEARMANDARIN.zhTraditional
    );
    expect(variantWarning).not.toBeNull();
    expect(variantWarning?.suggestedTraditional).toBe("和");

    const reviewedChinese: VocabularyStagingItem = {
      ...SAMPLE_ZH_HEARMANDARIN,
      verificationStatus: "verified",
      translationStatus: "human_reviewed",
    };

    const blockedArchaic = evaluateStagingPublishGate(reviewedChinese, {
      translationVi: "và; cùng với",
    });
    expect(blockedArchaic.allowed).toBe(false);
    expect(blockedArchaic.reason).toMatch(/dị thể cổ/i);

    const blockedPlaceholder = evaluateStagingPublishGate(reviewedChinese, {
      translationVi: "Chưa dịch",
      zhTraditional: "和",
    });
    expect(blockedPlaceholder.allowed).toBe(false);

    const approved = evaluateStagingPublishGate(reviewedChinese, {
      translationVi: "và; cùng với",
      zhTraditional: variantWarning?.suggestedTraditional,
    });
    expect(approved.allowed).toBe(true);
    expect(approved.mergedItem?.zhTraditional).toBe("和");
    expect(approved.mergedItem?.zhPinyin).toBe("hé");
    expect(approved.mergedItem?.languageCode).toBe("zh");
  });

  it("strictly validates language-specific levels without mixing CEFR and HSK", () => {
    expect(isValidLevelForLanguage("de", "A1")).toBe(true);
    expect(isValidLevelForLanguage("de", "UNASSIGNED")).toBe(false);
    expect(isValidLevelForLanguage("de", "1")).toBe(false);
    expect(isValidLevelForLanguage("zh", "7-9")).toBe(true);
    expect(isValidLevelForLanguage("zh", "A1")).toBe(false);
  });

  it("keeps source-manifest.json license metadata valid and ensures SQL exporter uses explicit typed NULL casts", () => {
    const manifestPath = path.resolve(
      process.cwd(),
      "content/data/open-vocabulary/source-manifest.json"
    );
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(manifest.sources.de.languageCode).toBe("de");
    expect(manifest.sources.de.shareAlikeRequired).toBe(true);
    expect(manifest.sources.zh.languageCode).toBe("zh");
    expect(manifest.sources.zh.shareAlikeRequired).toBe(false);

    const exporterCode = fs.readFileSync(
      path.resolve(process.cwd(), "scripts/data-engine/export-open-vocabulary-staging.mjs"),
      "utf-8"
    );
    expect(exporterCode).toContain('"NULL::int"');
    expect(exporterCode).toContain('"NULL::numeric"');
    expect(exporterCode).toContain("source.languageCode || language");
  });
});
