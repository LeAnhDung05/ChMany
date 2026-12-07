import { describe, it, expect } from "vitest";
import { toCatalogUuid, isUuid } from "@/lib/db/slug-uuid";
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
import {
  formatPartOfSpeechVi,
  formatSourceDocLabel,
  getDisplayPronunciation,
  maskVocabularyInSentence,
} from "@/lib/vocabulary/vocabulary-ui-helpers";
import type { VocabularyItem } from "@/types";

describe("Phase 3: Grammar UUIDs, Decomposed Seed Barrel & Vocabulary UI Helpers", () => {
  it("generates deterministic UUIDv5 for grammar slugs and preserves Wave 1 UUIDv4 unchanged", () => {
    const wave1Id = "66000000-0000-4000-8000-000000000001";
    expect(toCatalogUuid("grammar", wave1Id)).toBe(wave1Id);

    const slugUuid1 = toCatalogUuid("grammar", "gram_de_1");
    const slugUuid2 = toCatalogUuid("grammar", "gram_de_1");
    expect(isUuid(slugUuid1)).toBe(true);
    expect(slugUuid1).toBe(slugUuid2);
    expect(slugUuid1).not.toBe(toCatalogUuid("grammar", "gram_zh_1"));
  });

  it("preserves complete decomposed seed-data barrel integrity and strict DE/ZH separation", () => {
    expect(SEED_LEVELS.length).toBeGreaterThan(0);
    expect(SEED_COURSES.length).toBeGreaterThan(0);
    expect(SEED_UNITS.length).toBeGreaterThan(0);
    expect(SEED_LESSONS.length).toBeGreaterThan(30);
    expect(SEED_VOCABULARY.length).toBe(42);
    expect(SEED_GRAMMAR.length).toBe(33);
    expect(SEED_QUESTIONS.length).toBeGreaterThan(20);
    expect(SEED_EXAMINATIONS.length).toBeGreaterThan(0);

    const deGrammar = SEED_GRAMMAR.filter((g) => g.languageCode === "de");
    const zhGrammar = SEED_GRAMMAR.filter((g) => g.languageCode === "zh");
    expect(deGrammar.length).toBeGreaterThan(0);
    expect(zhGrammar.length).toBeGreaterThan(0);
    expect(deGrammar.length + zhGrammar.length).toBe(SEED_GRAMMAR.length);
  });

  it("formats pronunciation, POS, source labels, and cloze masks accurately for DE and ZH", () => {
    const deVerb: VocabularyItem = {
      id: "v_de_test",
      languageCode: "de",
      levelCode: "A1",
      word: "lernen",
      partOfSpeech: "verb",
      pronunciationIpa: "/ˈlɛʁnən/",
      translationVi: "học",
      sourceDocId: "src_doc_german_5555_a1_b1",
    };

    const zhWord: VocabularyItem = {
      id: "v_zh_test",
      languageCode: "zh",
      levelCode: "HSK 1",
      word: "学习",
      zhSimplified: "学习",
      zhTraditional: "學習",
      zhPinyin: "xuéxí",
      partOfSpeech: "动",
      translationVi: "học tập",
      sourceDocId: "src_doc_chinese_ctihsk_1_9",
    };

    expect(getDisplayPronunciation(deVerb)).toBe("/ˈlɛʁnən/");
    expect(getDisplayPronunciation(zhWord)).toBe("xuéxí");
    expect(formatPartOfSpeechVi("verb")).toBe("Động từ");
    expect(formatPartOfSpeechVi("动")).toBe("Động từ (动)");
    expect(formatSourceDocLabel(deVerb.sourceDocId)).toContain("CEFR A1–B1");
    expect(formatSourceDocLabel(zhWord.sourceDocId)).toContain("HSK 3.0");

    expect(maskVocabularyInSentence("Ich lerne heute Deutsch.", deVerb, "simplified")).toBe(
      "Ich _____ heute Deutsch."
    );
    expect(maskVocabularyInSentence("我在學習中文。", zhWord, "traditional")).toBe(
      "我在_____中文。"
    );
  });
});
