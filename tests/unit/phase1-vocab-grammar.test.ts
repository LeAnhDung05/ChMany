import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ALL_CENTRAL_PUBLISHED_VOCABULARY,
  CENTRAL_IMPORT_BATCHES,
  CENTRAL_SOURCE_DOCUMENTS,
  PHASE1_EXPANSION_VOCABULARY,
} from "@/lib/db/central-vocabulary-data";
import { SEED_GRAMMAR } from "@/lib/db/seed-data";
import {
  computeVocabularyInventoryStats,
  inferVocabularyDifficultyTier,
  validateVocabularyBatch,
} from "@/lib/vocabulary/vocab-quality-validator";
import {
  evaluateVietnameseMeaning,
  generateNextFlashcardSession,
} from "@/services/srs/smart-flashcard-engine";
import { repository } from "@/lib/db/repository";
import type { VocabularyItem, VocabularyReview } from "@/types";

describe("Phase 1: Vocabulary Expansion & Quality Validation Pipeline", () => {
  it("validates ALL 1,600 published central + Phase 1 vocabulary entries with ZERO errors and ZERO duplicates", () => {
    expect(PHASE1_EXPANSION_VOCABULARY).toHaveLength(200);
    expect(ALL_CENTRAL_PUBLISHED_VOCABULARY).toHaveLength(1600);

    const report = validateVocabularyBatch(ALL_CENTRAL_PUBLISHED_VOCABULARY);
    expect(report.duplicateCount).toBe(0);
    expect(report.errorCount).toBe(0);
    expect(report.validCount).toBe(ALL_CENTRAL_PUBLISHED_VOCABULARY.length);

    // Ensure genuine same-POS duplicates are still caught by the validator
    const dupCheck = validateVocabularyBatch([
      ALL_CENTRAL_PUBLISHED_VOCABULARY[0],
      { ...ALL_CENTRAL_PUBLISHED_VOCABULARY[0], id: "dup_probe_001" },
    ]);
    expect(dupCheck.duplicateCount).toBe(1);
    expect(dupCheck.errorCount).toBe(1);
  });

  it("verifies German B2 expansion completeness (articles, plurals, Partizip II verb forms, IPA, collocations)", () => {
    const deB2 = PHASE1_EXPANSION_VOCABULARY.filter(
      (v) => v.languageCode === "de" && v.levelCode === "B2"
    );
    expect(deB2).toHaveLength(100);

    const nouns = deB2.filter((v) => v.partOfSpeech === "noun");
    const verbs = deB2.filter((v) => v.partOfSpeech === "verb");
    expect(nouns.length).toBeGreaterThanOrEqual(40);
    expect(verbs.length).toBeGreaterThanOrEqual(30);

    for (const noun of nouns) {
      expect(noun.deArticle, `Missing deArticle for ${noun.id}`).toMatch(/^(der|die|das)$/);
      expect(noun.dePlural?.trim().length, `Missing dePlural for ${noun.id}`).toBeGreaterThan(0);
    }

    for (const verb of verbs) {
      expect(verb.deVerbForms?.partizip2?.trim().length, `Missing Partizip II for ${verb.id}`).toBeGreaterThan(0);
      expect(verb.deVerbForms?.auxiliary, `Missing auxiliary for ${verb.id}`).toMatch(/^(haben|sein)$/);
    }

    for (const item of deB2) {
      expect(item.pronunciationIpa?.trim().length).toBeGreaterThan(0);
      expect(item.deCollocation?.trim().length).toBeGreaterThan(0);
      expect(item.acceptedMeaningsVi?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(item.exampleSentence?.trim().length).toBeGreaterThan(0);
      expect(item.exampleTranslationVi?.trim().length).toBeGreaterThan(0);
    }
  });

  it("verifies Chinese HSK 3-4 & TOCFL Band B expansion completeness (Simplified/Traditional, Pinyin, Zhuyin, Example Pinyin, Classifiers)", () => {
    const zhP1 = PHASE1_EXPANSION_VOCABULARY.filter((v) => v.languageCode === "zh");
    expect(zhP1).toHaveLength(100);

    const hsk3 = zhP1.filter((v) => v.frameworkId === "hsk_3_0" && v.levelCode === "3");
    const hsk4 = zhP1.filter((v) => v.frameworkId === "hsk_3_0" && v.levelCode === "4");
    const tocflB = zhP1.filter((v) => v.frameworkId === "tocfl" && v.levelCode.includes("Band B"));
    expect(hsk3).toHaveLength(50);
    expect(hsk4).toHaveLength(30);
    expect(tocflB).toHaveLength(20);

    for (const item of zhP1) {
      expect(item.zhSimplified?.trim().length).toBeGreaterThan(0);
      expect(item.zhTraditional?.trim().length).toBeGreaterThan(0);
      expect(item.zhPinyin?.trim().length).toBeGreaterThan(0);
      expect(item.zhZhuyin?.trim().length).toBeGreaterThan(0);
      expect(item.zhExamplePinyin?.trim().length).toBeGreaterThan(0);
      expect(item.acceptedMeaningsVi?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(item.relatedWords).toBeDefined();
    }

    const withClassifier = zhP1.filter((v) => Boolean(v.zhClassifier?.trim())).length;
    expect(withClassifier).toBeGreaterThanOrEqual(40);
  });

  it("computes accurate inventory statistics and records provenance/versioning for all Phase 1 batches", async () => {
    const stats = computeVocabularyInventoryStats(ALL_CENTRAL_PUBLISHED_VOCABULARY);
    expect(stats.total).toBe(1600);
    expect(stats.byLanguage.de).toBe(891);
    expect(stats.byLanguage.zh).toBe(709);
    expect(stats.byDifficultyTier.easy).toBeGreaterThan(0);
    expect(stats.byDifficultyTier.medium).toBeGreaterThan(0);
    expect(stats.byDifficultyTier.hard).toBeGreaterThan(0);
    expect(stats.byDifficultyTier.advanced).toBeGreaterThan(0);
    expect(stats.coverage.deVerbsWithForms).toBeGreaterThanOrEqual(35);
    expect(stats.coverage.zhWithClassifier).toBeGreaterThanOrEqual(40);

    expect(CENTRAL_SOURCE_DOCUMENTS.some((d) => d.id === "src_doc_phase1_german_b2")).toBe(true);
    expect(CENTRAL_SOURCE_DOCUMENTS.some((d) => d.id === "src_doc_phase1_chinese_hsk3_4")).toBe(true);
    expect(CENTRAL_SOURCE_DOCUMENTS.some((d) => d.id === "src_doc_phase1_chinese_tocfl_band_b")).toBe(true);
    expect(CENTRAL_IMPORT_BATCHES.some((b) => b.id === "batch_phase1_de_b2_001")).toBe(true);

    // Live repository serves the expanded DE B2 and ZH HSK 3-4 catalog
    const repoDeB2 = await repository.getVocabulary({ language: "de", levelCode: "B2" });
    expect(repoDeB2.length).toBeGreaterThanOrEqual(100);
    const repoZhHsk3 = await repository.getVocabulary({
      language: "zh",
      frameworkId: "hsk_3_0",
      levelCode: "3",
    });
    expect(repoZhHsk3.length).toBeGreaterThanOrEqual(50);
  });
});

describe("Phase 1: Smart Flashcard 3-Tier Meaning Grading & Next-Session Engine", () => {
  const sampleDe: VocabularyItem = {
    id: "voc_test_de_1",
    languageCode: "de",
    levelCode: "B2",
    frameworkId: "cefr",
    word: "die Nachhaltigkeit",
    lemma: "Nachhaltigkeit",
    deArticle: "die",
    dePlural: "(không có số nhiều)",
    translationVi: "tính bền vững",
    acceptedMeaningsVi: ["sự bền vững", "phát triển bền vững", "bền vững"],
    partOfSpeech: "noun",
    topic: "Môi Trường & Khí Hậu",
    deCollocation: "auf Nachhaltigkeit achten",
    exampleSentence: "Nachhaltigkeit spielt in der Wirtschaft eine große Rolle.",
    exampleTranslationVi: "Tính bền vững đóng vai trò lớn trong nền kinh tế.",
  };

  it("distinguishes exact, partial, and wrong meanings and never marks mastered on preview/wrong", () => {
    // Exact primary meaning -> auto-advance enabled
    const exact1 = evaluateVietnameseMeaning("tính bền vững", sampleDe);
    expect(exact1.verdict).toBe("exact");
    expect(exact1.score).toBe(1);
    expect(exact1.shouldAutoAdvance).toBe(true);
    expect(exact1.shouldMarkMastered).toBe(false);

    // Exact configured equivalent meaning
    const exact2 = evaluateVietnameseMeaning("phát triển bền vững", sampleDe);
    expect(exact2.verdict).toBe("exact");
    expect(exact2.shouldAutoAdvance).toBe(true);

    // Partial (missing Vietnamese diacritics) -> no auto-advance
    const partial1 = evaluateVietnameseMeaning("tinh ben vung", sampleDe);
    expect(partial1.verdict).toBe("partial");
    expect(partial1.score).toBe(0.5);
    expect(partial1.shouldAutoAdvance).toBe(false);
    expect(partial1.shouldMarkMastered).toBe(false);

    // Wrong -> clear explanation, no auto-advance, never marked mastered
    const wrong = evaluateVietnameseMeaning("cái bàn", sampleDe);
    expect(wrong.verdict).toBe("wrong");
    expect(wrong.score).toBe(0);
    expect(wrong.shouldAutoAdvance).toBe(false);
    expect(wrong.shouldMarkMastered).toBe(false);
    expect(wrong.explanationVi).toContain("die Nachhaltigkeit");
  });

  it("generates non-overlapping next sessions with difficulty escalation and respects daily goal cap", () => {
    const deItems = ALL_CENTRAL_PUBLISHED_VOCABULARY.filter((v) => v.languageCode === "de");
    const firstSessionIds = deItems.slice(0, 8).map((v) => v.id);
    const dueReview: VocabularyReview = {
      id: "due_1",
      userId: "u1",
      vocabularyId: deItems[20].id,
      repetitionCount: 1,
      intervalDays: 1,
      easeFactor: 2.5,
      nextReviewAt: new Date(Date.now() - 60_000).toISOString(),
      status: "reviewing",
      vocabulary: deItems[20],
    };

    const nextPlan = generateNextFlashcardSession({
      allItems: deItems,
      dueReviews: [dueReview],
      previousSessionIds: firstSessionIds,
      missedIds: [deItems[30].id],
      masteredIds: [deItems[40].id],
      language: "de",
      sessionSize: 8,
      previousAccuracyPercent: 90,
      sessionsCompletedToday: 1,
      dailyGoalMinutes: 20,
      sessionNumber: 2,
    });

    expect(nextPlan.dailyCapReached).toBe(false);
    expect(nextPlan.cards).toHaveLength(8);
    // Zero overlap with previousSessionIds and masteredIds
    const nextIds = new Set(nextPlan.cards.map((c) => c.vocabularyId));
    for (const prevId of firstSessionIds) {
      expect(nextIds.has(prevId)).toBe(false);
    }
    expect(nextIds.has(deItems[40].id)).toBe(false);
    // Includes missed word + due SRS card + fresh new words
    expect(nextPlan.composition.missedCount).toBe(1);
    expect(nextPlan.composition.dueCount).toBe(1);
    expect(nextPlan.composition.newCount).toBe(6);
    // Difficulty escalates when accuracy >= 85%
    expect(["hard", "advanced"]).toContain(nextPlan.targetDifficulty);

    // Enforces daily goal cap (no infinite sessions!)
    const cappedPlan = generateNextFlashcardSession({
      allItems: deItems,
      dueReviews: [],
      previousSessionIds: firstSessionIds,
      missedIds: [],
      masteredIds: [],
      language: "de",
      sessionsCompletedToday: nextPlan.dailySessionsCap,
      dailyGoalMinutes: 20,
      sessionNumber: 5,
    });
    expect(cappedPlan.dailyCapReached).toBe(true);
    expect(cappedPlan.remainingSessionsToday).toBe(0);
  });

  it("infers difficulty tiers cleanly per language without mixing DE and ZH scales", () => {
    expect(inferVocabularyDifficultyTier({ languageCode: "de", levelCode: "A1", word: "Haus" })).toBe("easy");
    expect(inferVocabularyDifficultyTier({ languageCode: "de", levelCode: "B2", word: "Nachhaltigkeit" })).toBe("advanced");
    expect(inferVocabularyDifficultyTier({ languageCode: "zh", levelCode: "1", word: "爱" })).toBe("easy");
    expect(inferVocabularyDifficultyTier({ languageCode: "zh", levelCode: "3", word: "环境" })).toBe("hard");
  });
});

describe("Phase 1: Expanded Grammar Curriculum & Migration 021", () => {
  it("contains 12 new deeply authored German A1-B2 and Chinese HSK 2-4/TOCFL grammar topics with practice items", () => {
    const newIds = [
      "gram_de_a1_perfekt",
      "gram_de_a2_nebensatz",
      "gram_de_a2_modalverben",
      "gram_de_b1_relativsatz",
      "gram_de_b2_verben_praepositionen",
      "gram_de_b2_nominalisierung",
      "gram_zh_hsk2_le_vs_guo",
      "gram_zh_hsk3_shi_de",
      "gram_zh_hsk3_result_complement",
      "gram_zh_hsk4_bujin_erqie",
      "gram_zh_hsk4_lian_dou",
      "gram_zh_tocfl_b_jishi_ye",
    ];

    for (const id of newIds) {
      const topic = SEED_GRAMMAR.find((g) => g.id === id);
      expect(topic, `Missing Phase 1 grammar topic ${id}`).toBeDefined();
      expect(topic?.formula?.trim().length).toBeGreaterThan(0);
      expect(topic?.commonErrorsVi?.trim().length).toBeGreaterThan(0);
      expect(topic?.practiceItem).toBeDefined();
      expect(topic?.practiceItem?.options).toContain(topic?.practiceItem?.answer);
    }
  });

  it("verifies Migration 021 is additive, idempotent, reloads PostgREST schema, and documents rollback", () => {
    const sql = fs.readFileSync(
      path.join(process.cwd(), "supabase/migrations/021_phase1_vocab_grammar_enrichment.sql"),
      "utf8"
    );
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS difficulty_tier");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS de_verb_forms");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS zh_example_pinyin");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS related_words");
    expect(sql).toContain("ADD COLUMN IF NOT EXISTS accepted_meanings_vi");
    expect(sql).toContain("idx_vocab_items_lang_fw_level_diff");
    expect(sql).toContain("NOTIFY pgrst, 'reload schema';");
    expect(sql).toContain("ROLLBACK GUIDE");

    // Also verify Migration 022 seeds all 200 Phase 1 vocabulary items with deterministic UUIDs for SRS FK integrity
    const seedSql = fs.readFileSync(
      path.join(process.cwd(), "supabase/migrations/022_seed_phase1_vocabulary_items.sql"),
      "utf8"
    );
    expect(seedSql).toContain("src_doc_phase1_german_b2");
    expect(seedSql).toContain("src_doc_phase1_chinese_hsk3_4");
    expect(seedSql).toContain("src_doc_phase1_chinese_tocfl_band_b");
    expect(seedSql).toContain("voc_de_b2_p1_0001");
    expect(seedSql).toContain("voc_de_b2_p1_0100");
    expect(seedSql).toContain("voc_zh_hsk3_p1_0001");
    expect(seedSql).toContain("voc_zh_tocfl_b_p1_0020");
    expect(seedSql).toContain("ON CONFLICT (id) DO UPDATE");
  });
});
