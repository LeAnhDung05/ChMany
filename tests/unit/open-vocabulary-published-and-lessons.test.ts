import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { ALL_CENTRAL_PUBLISHED_VOCABULARY } from "@/lib/db/central-vocabulary-data";
import {
  OPEN_VOCABULARY_DE_CCBYSA,
  OPEN_VOCABULARY_IMPORT_BATCHES,
  OPEN_VOCABULARY_PUBLISHED_ITEMS,
  OPEN_VOCABULARY_SOURCE_DOCUMENTS,
  OPEN_VOCABULARY_ZH_CCBY,
} from "@/lib/db/open-vocabulary-published-data";
import {
  OPEN_VOCAB_EXPANSION_LESSONS,
  OPEN_VOCAB_EXPANSION_UNITS,
} from "@/lib/db/open-vocab-lessons-data";
import { repository } from "@/lib/db/repository";
import { detectChineseTraditionalVariantWarning } from "@/lib/vocabulary/open-staging-governance";
import { validateVocabularyBatch } from "@/lib/vocabulary/vocab-quality-validator";
import { GET as getCatalogVocabulary } from "@/app/api/catalog/vocabulary/route";

describe("Published Open Vocabulary Layer (427 entries) & Interactive Lessons (8 lessons)", () => {
  it("loads 245 Chinese CC BY 4.0 + 182 German CC BY-SA 4.0 entries with strict license separation", () => {
    expect(OPEN_VOCABULARY_ZH_CCBY).toHaveLength(245);
    expect(OPEN_VOCABULARY_DE_CCBYSA).toHaveLength(182);
    expect(OPEN_VOCABULARY_PUBLISHED_ITEMS).toHaveLength(427);

    const zhDoc = OPEN_VOCABULARY_SOURCE_DOCUMENTS.find(
      (d) => d.id === "src_open_hearmandarin_hsk30_published"
    );
    const deDoc = OPEN_VOCABULARY_SOURCE_DOCUMENTS.find(
      (d) => d.id === "src_open_shiberu_de_published"
    );

    expect(zhDoc).toBeDefined();
    expect(zhDoc?.licenseCategory).toBe("cc_by");
    expect(zhDoc?.shareAlikeRequired).toBe(false);
    expect(zhDoc?.commercialUseAllowed).toBe(true);
    expect(zhDoc?.attributionText).toContain("HearMandarin");

    expect(deDoc).toBeDefined();
    expect(deDoc?.licenseCategory).toBe("cc_by_sa");
    expect(deDoc?.shareAlikeRequired).toBe(true);
    expect(deDoc?.commercialUseAllowed).toBe(true);
    expect(deDoc?.attributionText).toContain("Shiberu");
    expect(deDoc?.attributionText).toContain("CC BY-SA 4.0");

    expect(OPEN_VOCABULARY_IMPORT_BATCHES).toHaveLength(2);
    expect(OPEN_VOCABULARY_ZH_CCBY.every((i) => i.rightsStatus === "cc_by_4_0")).toBe(true);
    expect(OPEN_VOCABULARY_DE_CCBYSA.every((i) => i.rightsStatus === "cc_by_sa_4_0")).toBe(true);
  });

  it("validates ALL 2,027 combined central + open vocabulary entries with ZERO errors and ZERO duplicates", () => {
    const combined = [
      ...ALL_CENTRAL_PUBLISHED_VOCABULARY,
      ...OPEN_VOCABULARY_PUBLISHED_ITEMS,
    ];
    expect(combined).toHaveLength(2027);

    const report = validateVocabularyBatch(combined);
    expect(report.duplicateCount).toBe(0);
    expect(report.errorCount).toBe(0);
    expect(report.validCount).toBe(combined.length);
  });

  it("ensures Chinese open entries have standardized Traditional script, Zhuyin, and bilingual examples", () => {
    const hsk1 = OPEN_VOCABULARY_ZH_CCBY.filter((v) => v.levelCode === "1");
    const hsk2 = OPEN_VOCABULARY_ZH_CCBY.filter((v) => v.levelCode === "2");
    expect(hsk1).toHaveLength(123);
    expect(hsk2).toHaveLength(122);

    for (const item of OPEN_VOCABULARY_ZH_CCBY) {
      expect(item.languageCode).toBe("zh");
      expect(item.frameworkId).toBe("hsk_3_0");
      expect(item.zhSimplified?.trim().length).toBeGreaterThan(0);
      expect(item.zhTraditional?.trim().length).toBeGreaterThan(0);
      expect(item.zhPinyin?.trim().length).toBeGreaterThan(0);
      expect(item.zhZhuyin?.trim().length).toBeGreaterThan(0);
      expect(item.zhExamplePinyin?.trim().length).toBeGreaterThan(0);
      expect(item.exampleSentence?.trim().length).toBeGreaterThan(0);
      expect(item.exampleTranslationVi?.trim().length).toBeGreaterThan(0);
      expect(
        detectChineseTraditionalVariantWarning(item.word, item.zhTraditional),
        `Archaic traditional variant still present in ${item.word} -> ${item.zhTraditional}`
      ).toBeNull();
    }

    // Spot-check fixed archaic traditional characters
    const byWord = new Map(OPEN_VOCABULARY_ZH_CCBY.map((i) => [i.word, i]));
    expect(byWord.get("和")?.zhTraditional).toBe("和");
    expect(byWord.get("词")?.zhTraditional).toBe("詞");
    expect(byWord.get("拿")?.zhTraditional).toBe("拿");
    expect(byWord.get("时")?.zhTraditional).toBe("時");
    expect(byWord.get("笑")?.zhTraditional).toBe("笑");
    expect(byWord.get("药")?.zhTraditional).toBe("藥");
    expect(byWord.get("最")?.zhTraditional).toBe("最");
    expect(byWord.get("岁")?.zhTraditional).toBe("歲");
    expect(byWord.get("里面")?.zhTraditional).toBe("裡面");
  });

  it("ensures German open entries have valid CEFR A1-B1 levels, IPA, noun gender/plurals, and verb forms", () => {
    const validCefr = new Set(["A1", "A2", "B1"]);
    const nouns = OPEN_VOCABULARY_DE_CCBYSA.filter((v) => v.partOfSpeech === "noun");
    const verbs = OPEN_VOCABULARY_DE_CCBYSA.filter((v) => v.partOfSpeech === "verb");

    expect(nouns).toHaveLength(15);
    expect(verbs).toHaveLength(32);

    for (const item of OPEN_VOCABULARY_DE_CCBYSA) {
      expect(item.languageCode).toBe("de");
      expect(item.frameworkId).toBe("cefr");
      expect(validCefr.has(item.levelCode), `Invalid CEFR level for ${item.word}: ${item.levelCode}`).toBe(true);
      expect(item.pronunciationIpa?.trim().length).toBeGreaterThan(0);
      expect(item.exampleSentence?.trim().length).toBeGreaterThan(0);
      expect(item.exampleTranslationVi?.trim().length).toBeGreaterThan(0);
    }

    for (const noun of nouns) {
      expect(noun.deArticle).toMatch(/^(der|die|das)$/);
      expect(noun.dePlural?.trim().length).toBeGreaterThan(0);
    }

    for (const verb of verbs) {
      expect(verb.deVerbForms?.present3rd?.trim().length).toBeGreaterThan(0);
      expect(verb.deVerbForms?.preterite?.trim().length).toBeGreaterThan(0);
      expect(verb.deVerbForms?.partizip2?.trim().length).toBeGreaterThan(0);
      expect(verb.deVerbForms?.auxiliary).toMatch(/^(haben|sein)$/);
    }

    // Both formal Sie and 3rd-person sie coexist distinctly
    expect(OPEN_VOCABULARY_DE_CCBYSA.some((i) => i.word === "Sie")).toBe(true);
    expect(OPEN_VOCABULARY_DE_CCBYSA.some((i) => i.word === "sie")).toBe(true);
  });

  it("serves the expanded vocabulary live through repository and /api/catalog/vocabulary", async () => {
    const deRes = await getCatalogVocabulary(
      new NextRequest("http://localhost/api/catalog/vocabulary?lang=de&all=true")
    );
    expect(deRes.status).toBe(200);
    const deJson = await deRes.json();
    expect(deJson.items.some((i: { id: string }) => i.id === "voc_open_de_a1_0001")).toBe(true);
    expect(deJson.items.some((i: { id: string }) => i.id === "voc_open_de_a2_0001")).toBe(true);

    const zhRes = await getCatalogVocabulary(
      new NextRequest("http://localhost/api/catalog/vocabulary?lang=zh&frameworkId=hsk_3_0&all=true")
    );
    expect(zhRes.status).toBe(200);
    const zhJson = await zhRes.json();
    expect(zhJson.items.some((i: { id: string }) => i.id === "voc_open_zh_hsk1_0001")).toBe(true);
    expect(zhJson.items.some((i: { id: string }) => i.id === "voc_open_zh_hsk2_0001")).toBe(true);
  });

  it("loads 4 new units and 8 rich interactive lessons (4 DE A1-A2 + 4 ZH HSK 1-2) with strict quality", async () => {
    expect(OPEN_VOCAB_EXPANSION_UNITS).toHaveLength(4);
    expect(OPEN_VOCAB_EXPANSION_LESSONS).toHaveLength(8);

    const deLessons = OPEN_VOCAB_EXPANSION_LESSONS.filter((l) => l.languageCode === "de");
    const zhLessons = OPEN_VOCAB_EXPANSION_LESSONS.filter((l) => l.languageCode === "zh");
    expect(deLessons).toHaveLength(4);
    expect(zhLessons).toHaveLength(4);

    const blockIds = new Set<string>();
    for (const lesson of OPEN_VOCAB_EXPANSION_LESSONS) {
      expect(lesson.isPublished).toBe(true);
      expect(lesson.objectives?.length).toBeGreaterThanOrEqual(3);
      expect(lesson.reviewSummaryVi?.trim().length).toBeGreaterThan(20);

      const blocks = lesson.blocks ?? [];
      expect(blocks).toHaveLength(9);

      const vocabBlock = blocks.find((b) => b.blockType === "vocabulary_spotlight");
      expect(vocabBlock).toBeDefined();
      expect((vocabBlock?.content.words as unknown[]).length).toBeGreaterThanOrEqual(8);

      const grammarBlock = blocks.find((b) => b.blockType === "grammar_breakdown");
      expect(grammarBlock).toBeDefined();

      const dialogueBlock = blocks.find((b) => b.blockType === "dialogue");
      expect(dialogueBlock).toBeDefined();
      expect((dialogueBlock?.content.lines as unknown[]).length).toBeGreaterThanOrEqual(6);

      const exercises = blocks.filter((b) => b.blockType === "exercise_embed");
      expect(exercises).toHaveLength(3);
      for (const ex of exercises) {
        const opts = ex.content.options as string[];
        const ans = ex.content.correctAnswer as string;
        expect(opts.length).toBeGreaterThanOrEqual(4);
        expect(opts).toContain(ans);
        expect(String(ex.content.explanationVi || "").length).toBeGreaterThan(15);
      }

      for (const b of blocks) {
        expect(blockIds.has(b.id)).toBe(false);
        blockIds.add(b.id);
      }

      const found = await repository.getLessonById(lesson.id);
      expect(found).toBeDefined();
      expect(found?.id).toBe(lesson.id);
    }

    // Verify courses expose the new units and lessons cleanly without DE/ZH mixing
    const deA1 = await repository.getCourseById("course_de_a1_intro");
    expect(deA1?.units.some((u) => u.id === "unit_de_a1_open_1")).toBe(true);
    expect(
      deA1?.units.flatMap((u) => u.lessons ?? []).every((l) => (l.languageCode ?? "de") === "de")
    ).toBe(true);

    const zhHsk2 = await repository.getCourseById("course_zh_hsk2_elementary");
    expect(zhHsk2?.units.some((u) => u.id === "unit_zh_hsk2_open_1")).toBe(true);
    expect(
      zhHsk2?.units.flatMap((u) => u.lessons ?? []).every((l) => (l.languageCode ?? "zh") === "zh")
    ).toBe(true);
  });
});
