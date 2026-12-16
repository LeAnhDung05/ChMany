import { describe, expect, it } from "vitest";
import { SEED_LESSONS } from "@/lib/db/seed/lessons";
import { getRoleplayScenarioById } from "@/lib/roleplay/scenarios";
import {
  buildMasteryQuizItems,
  extractDialogueBlocks,
  extractVocabSpotlightWords,
  type DialogueLineItem,
  type FinalRecallCardSpec,
  type GrammarCommonMistake,
  type InteractiveGrammarVariant,
  type KeyPhraseItem,
  type PronunciationLabItem,
  type RealLifeMissionSpec,
  type ReviewScheduleMilestone,
} from "@/lib/lessons/lesson-player-selectors";
import { buildPayloadFromLesson } from "@/lib/learning-loop/step-content-builder";
import { mergeCatalogCollections, mergeLessonWithOverlay } from "@/lib/db/supabase-catalog-bridge";

describe("Learning Engine 2.0 Flagship Model Lessons (DE A1 & ZH HSK 1)", () => {
  const deLesson = SEED_LESSONS.find((l) => l.id === "lesson_de_hello");
  const zhLesson = SEED_LESSONS.find((l) => l.id === "lesson_zh_pinyin");

  it("exposes both flagship lessons with contentVersion 2.0 and 4 concrete Can-Do objectives", () => {
    expect(deLesson).toBeDefined();
    expect(zhLesson).toBeDefined();

    for (const [lesson, expectedLang, expectedLevel] of [
      [deLesson, "de", "A1"],
      [zhLesson, "zh", "HSK 1"],
    ] as const) {
      expect(lesson?.contentVersion).toBe("2.0");
      expect(lesson?.languageCode).toBe(expectedLang);
      expect(lesson?.levelCode).toBe(expectedLevel);
      expect(lesson?.objectives?.length).toBeGreaterThanOrEqual(4);
      expect(lesson?.blocks?.length).toBeGreaterThanOrEqual(10);
      expect(lesson?.skillTags).toEqual(
        expect.arrayContaining(["listening", "speaking", "reading", "writing", "grammar", "vocabulary"])
      );
    }
  });

  it("verifies German A1 flagship lesson (lesson_de_hello) has complete Learning Engine 2.0 components", () => {
    const blocks = deLesson!.blocks ?? [];

    // 1. Warm-up + Key Phrases
    const introBlock = blocks.find((b) => b.blockType === "rich_text");
    expect((introBlock?.content?.warmUpChecks as string[] | undefined)?.length).toBeGreaterThanOrEqual(3);
    const keyPhrases = (introBlock?.content?.keyPhrases as KeyPhraseItem[] | undefined) ?? [];
    expect(keyPhrases.length).toBeGreaterThanOrEqual(6);
    keyPhrases.forEach((p) => {
      expect(p.native).toBeTruthy();
      expect(p.meaningVi).toBeTruthy();
      expect(p.contextTag).toBeTruthy();
    });

    // 2. Dual Dialogues with cloze words for 5-level Listening Lab
    const dialogues = extractDialogueBlocks(blocks);
    expect(dialogues.length).toBeGreaterThanOrEqual(2);
    dialogues.forEach((d) => {
      const lines = (d.content?.lines as DialogueLineItem[] | undefined) ?? [];
      expect(lines.length).toBeGreaterThanOrEqual(4);
      lines.forEach((line) => {
        expect(line.clozeWord).toBeTruthy();
        expect(line.text.toLowerCase()).toContain(line.clozeWord!.toLowerCase());
      });
    });

    // 3. Vocabulary 2.0 (10+ words with der/die/das, plurals, IPA, collocations, memory tips)
    const vocab = extractVocabSpotlightWords(blocks);
    expect(vocab.length).toBeGreaterThanOrEqual(10);
    const genderedNouns = vocab.filter((w) => w.article && w.plural);
    expect(genderedNouns.length).toBeGreaterThanOrEqual(5);
    expect(new Set(genderedNouns.map((w) => w.article))).toEqual(new Set(["der", "die", "das"]));
    vocab.forEach((w) => {
      expect(w.pronunciation).toBeTruthy();
      expect(w.collocations?.length).toBeGreaterThanOrEqual(1);
      expect(w.memoryTipVi).toBeTruthy();
      expect(w.example).toBeTruthy();
      expect(w.exampleTranslationVi).toBeTruthy();
    });

    // 4. Interactive Grammar Lab 2.0 (V2 variants + Vietnamese learner common mistakes)
    const grammarBlock = blocks.find((b) => b.blockType === "grammar_breakdown");
    const variants = (grammarBlock?.content?.interactiveVariants as InteractiveGrammarVariant[]) ?? [];
    const mistakes = (grammarBlock?.content?.commonMistakes as GrammarCommonMistake[]) ?? [];
    expect(variants.length).toBeGreaterThanOrEqual(3);
    expect(mistakes.length).toBeGreaterThanOrEqual(3);
    expect(variants.some((v) => v.slots.some((s) => s.text === "Heute"))).toBe(true);

    // 5. Pronunciation Lab (audio block)
    const audioBlock = blocks.find((b) => b.blockType === "audio");
    const pronItems = (audioBlock?.content?.items as PronunciationLabItem[] | undefined) ?? [];
    expect(pronItems.length).toBeGreaterThanOrEqual(4);
    expect(pronItems.filter((i) => i.contrastPair).length).toBeGreaterThanOrEqual(3);

    // 6. Exercise Embeds: first MC preserves trial-feedback invariant; sentence_builder follows
    const exercises = blocks.filter((b) => b.blockType === "exercise_embed");
    expect(exercises[0]?.content?.questionType).toBe("single_choice");
    expect(exercises[0]?.content?.correctAnswer).toBe("heiße");
    const sbBlock = exercises.find((b) => b.content?.questionType === "sentence_builder");
    expect(sbBlock).toBeDefined();
    expect(sbBlock?.content?.tokens?.length).toBeGreaterThanOrEqual(4);
    expect(sbBlock?.content?.correctAnswer).toBe("Heute lerne ich Deutsch.");

    // 7. Real-Life Mission + Final No-Hint Recall + SM-2 Schedule + Valid Roleplay Deep Link
    const missionBlock = blocks.find((b) => b.blockType === "flashcard");
    const mission = missionBlock?.content?.mission as RealLifeMissionSpec | undefined;
    const recallCards = (missionBlock?.content?.recallCards as FinalRecallCardSpec[]) ?? [];
    const reviewSchedule = (missionBlock?.content?.reviewSchedule as ReviewScheduleMilestone[]) ?? [];
    expect(mission?.tasks.length).toBeGreaterThanOrEqual(3);
    expect(mission?.roleplayScenarioId).toBe("de_cafe_berlin");
    expect(getRoleplayScenarioById(mission!.roleplayScenarioId!)?.languageCode).toBe("de");
    expect(recallCards.length).toBeGreaterThanOrEqual(4);
    expect(reviewSchedule.length).toBeGreaterThanOrEqual(4);
  });

  it("verifies Chinese HSK 1 flagship lesson (lesson_zh_pinyin) supports Simplified, Traditional TOCFL, Zhuyin & Radicals", () => {
    const blocks = zhLesson!.blocks ?? [];

    // 1. Warm-up + Key Phrases with Traditional variants
    const introBlock = blocks.find((b) => b.blockType === "rich_text");
    expect((introBlock?.content?.warmUpChecks as string[] | undefined)?.length).toBeGreaterThanOrEqual(3);
    const keyPhrases = (introBlock?.content?.keyPhrases as KeyPhraseItem[] | undefined) ?? [];
    expect(keyPhrases.length).toBeGreaterThanOrEqual(6);
    keyPhrases.forEach((p) => {
      expect(p.native).toBeTruthy();
      expect(p.traditional).toBeTruthy();
      expect(p.pronunciation).toBeTruthy();
    });

    // 2. Dual Dialogues with Simplified + Traditional + Pinyin + clozeWord
    const dialogues = extractDialogueBlocks(blocks);
    expect(dialogues.length).toBeGreaterThanOrEqual(2);
    dialogues.forEach((d) => {
      const lines = (d.content?.lines as DialogueLineItem[] | undefined) ?? [];
      expect(lines.length).toBeGreaterThanOrEqual(4);
      lines.forEach((line) => {
        expect(line.traditional).toBeTruthy();
        expect(line.pinyin).toBeTruthy();
        expect(line.clozeWord).toBeTruthy();
        expect(line.text).toContain(line.clozeWord!);
      });
    });

    // 3. Vocabulary 2.0 (10+ words with Simplified, Traditional, Pinyin, Zhuyin, tonePattern, radicals, Taiwan variants)
    const vocab = extractVocabSpotlightWords(blocks);
    expect(vocab.length).toBeGreaterThanOrEqual(10);
    vocab.forEach((w) => {
      expect(w.simplified).toBeTruthy();
      expect(w.traditional).toBeTruthy();
      expect(w.pronunciation).toBeTruthy();
      expect(w.zhuyin).toBeTruthy();
      expect(w.tonePattern).toBeTruthy();
      expect(w.radicalBreakdownVi).toBeTruthy();
      expect(w.strokeCount).toBeGreaterThan(0);
      expect(w.relatedWords?.length).toBeGreaterThanOrEqual(1);
      expect(w.examplePinyin).toBeTruthy();
      expect(w.exampleTranslationVi).toBeTruthy();
    });
    expect(vocab.filter((w) => Boolean(w.taiwanVariant)).length).toBeGreaterThanOrEqual(4);

    // 4. Interactive Grammar Lab 2.0 (SVO / 吗 / 什么 + Vietnamese learner common mistakes)
    const grammarBlock = blocks.find((b) => b.blockType === "grammar_breakdown");
    const variants = (grammarBlock?.content?.interactiveVariants as InteractiveGrammarVariant[]) ?? [];
    const mistakes = (grammarBlock?.content?.commonMistakes as GrammarCommonMistake[]) ?? [];
    expect(variants.length).toBeGreaterThanOrEqual(3);
    expect(mistakes.length).toBeGreaterThanOrEqual(3);

    // 5. Tone & Pronunciation Lab (audio block)
    const audioBlock = blocks.find((b) => b.blockType === "audio");
    const pronItems = (audioBlock?.content?.items as PronunciationLabItem[] | undefined) ?? [];
    expect(pronItems.length).toBeGreaterThanOrEqual(4);

    // 6. Exercise Embeds: first MC preserves trial-feedback invariant; sentence_builder follows
    const exercises = blocks.filter((b) => b.blockType === "exercise_embed");
    expect(exercises[0]?.content?.questionType).toBe("single_choice");
    expect(exercises[0]?.content?.correctAnswer).toBe("mā (Thanh 1 - ngang cao)");
    const sbBlock = exercises.find((b) => b.content?.questionType === "sentence_builder");
    expect(sbBlock).toBeDefined();
    expect(sbBlock?.content?.correctAnswer).toBe("你叫什么名字？");

    // 7. Real-Life Mission + Final No-Hint Recall + SM-2 Schedule + Valid Roleplay Deep Link
    const missionBlock = blocks.find((b) => b.blockType === "flashcard");
    const mission = missionBlock?.content?.mission as RealLifeMissionSpec | undefined;
    const recallCards = (missionBlock?.content?.recallCards as FinalRecallCardSpec[]) ?? [];
    const reviewSchedule = (missionBlock?.content?.reviewSchedule as ReviewScheduleMilestone[]) ?? [];
    expect(mission?.tasks.length).toBeGreaterThanOrEqual(3);
    expect(mission?.roleplayScenarioId).toBe("zh_milktea_order");
    expect(getRoleplayScenarioById(mission!.roleplayScenarioId!)?.languageCode).toBe("zh");
    expect(recallCards.length).toBeGreaterThanOrEqual(4);
    expect(recallCards.every((c) => Boolean(c.traditional))).toBe(true);
    expect(reviewSchedule.length).toBeGreaterThanOrEqual(4);
  });

  it("keeps strict German/Chinese separation and excludes sentence_builder from MC mastery quiz builders", () => {
    const deJson = JSON.stringify(deLesson);
    const zhJson = JSON.stringify(zhLesson);

    // No Chinese characters inside German lesson; no German Eszett inside Chinese lesson
    expect(/[\u4E00-\u9FFF]/.test(deJson)).toBe(false);
    expect(/ß/.test(zhJson)).toBe(false);

    // Mastery quiz & Learning Loop step builder skip sentence_builder cleanly
    const deQuiz = buildMasteryQuizItems(
      deLesson!.blocks ?? [],
      extractVocabSpotlightWords(deLesson!.blocks ?? [])
    );
    const zhQuiz = buildMasteryQuizItems(
      zhLesson!.blocks ?? [],
      extractVocabSpotlightWords(zhLesson!.blocks ?? [])
    );
    expect(deQuiz.every((q) => q.options.length >= 2)).toBe(true);
    expect(zhQuiz.every((q) => q.options.length >= 2)).toBe(true);

    const deLoop = buildPayloadFromLesson(deLesson!, "de");
    const zhLoop = buildPayloadFromLesson(zhLesson!, "zh");
    expect(deLoop.practice.questions.length).toBeGreaterThanOrEqual(2);
    expect(zhLoop.practice.questions.length).toBeGreaterThanOrEqual(2);
    expect(deLoop.practice.questions.every((q) => q.options.length >= 2)).toBe(true);
    expect(zhLoop.practice.questions.every((q) => q.options.length >= 2)).toBe(true);
  });

  it("protects v2.0 flagship lessons from being downgraded by stale v1.0 DB overlay rows while letting v2.0+ CMS edits win", () => {
    const staleDbDe = {
      ...deLesson!,
      titleVi: "Bài 1 cũ (v1.0)",
      contentVersion: undefined,
      blocks: deLesson!.blocks!.slice(0, 5),
    };
    const mergedPreserved = mergeLessonWithOverlay(deLesson, staleDbDe);
    expect(mergedPreserved?.contentVersion).toBe("2.0");
    expect(mergedPreserved?.blocks?.length).toBe(deLesson!.blocks!.length);

    const mergedCollection = mergeCatalogCollections([deLesson!], [staleDbDe]);
    expect(mergedCollection[0]?.contentVersion).toBe("2.0");
    expect(mergedCollection[0]?.blocks?.length).toBe(deLesson!.blocks!.length);

    const cmsUpdatedV2 = {
      ...deLesson!,
      titleVi: "Bài 1 CMS cập nhật 2.1",
      contentVersion: "2.1",
    };
    const mergedCmsWins = mergeLessonWithOverlay(deLesson, cmsUpdatedV2);
    expect(mergedCmsWins?.titleVi).toBe("Bài 1 CMS cập nhật 2.1");
    expect(mergedCmsWins?.contentVersion).toBe("2.1");
  });
});
