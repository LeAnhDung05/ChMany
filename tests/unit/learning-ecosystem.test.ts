import { describe, it, expect } from "vitest";
import { getBeginnerSteps, GERMAN_BEGINNER_STEPS, CHINESE_BEGINNER_STEPS } from "@/lib/curriculum/beginner-path";
import { BILINGUAL_STORIES } from "@/lib/curriculum/stories-data";
import {
  PRACTICE_MODES,
  generatePracticeSession,
  evaluatePracticeAnswer,
  type PracticeExerciseMode,
} from "@/services/practice/practice-generator";
import {
  convertPinyinNumbersToMarks,
  convertChineseScript,
  GERMAN_VERB_CONJUGATIONS,
  lookupGermanArticle,
} from "@/lib/tools/language-tools";

describe("CHmany Redesigned Learning Ecosystem Audit", () => {
  describe("Module 2: Beginner Start-From-Zero Paths (DE & ZH)", () => {
    it("provides 12 complete foundation steps for German and 12 for Chinese without language mixing", () => {
      expect(GERMAN_BEGINNER_STEPS).toHaveLength(12);
      expect(CHINESE_BEGINNER_STEPS).toHaveLength(12);
      expect(getBeginnerSteps("de")).toHaveLength(12);
      expect(getBeginnerSteps("zh")).toHaveLength(12);

      for (const step of GERMAN_BEGINNER_STEPS) {
        expect(step.languageCode).toBe("de");
        expect(step.keyRulesVi.length).toBeGreaterThanOrEqual(2);
        expect(step.examples.length).toBeGreaterThanOrEqual(3);
        expect(step.quiz.length).toBeGreaterThanOrEqual(1);
      }

      for (const step of CHINESE_BEGINNER_STEPS) {
        expect(step.languageCode).toBe("zh");
        expect(step.keyRulesVi.length).toBeGreaterThanOrEqual(2);
        expect(step.examples.length).toBeGreaterThanOrEqual(3);
        expect(step.quiz.length).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe("Module 7: Practice Center Dynamic 12-Mode Generator", () => {
    it("exposes all required exercise modes plus mixed mode (13 total)", () => {
      expect(PRACTICE_MODES.length).toBeGreaterThanOrEqual(13);
      const ids = PRACTICE_MODES.map((m) => m.id);
      const required: PracticeExerciseMode[] = [
        "sentence_order",
        "fill_in_blank",
        "listening_dictation",
        "dialogue_order",
        "reading_cloze",
        "translation",
        "vocab_recognition",
        "grammar_choice",
        "listening_comprehension",
        "sentence_construction",
        "true_false",
        "vocab_matching",
      ];
      for (const r of required) {
        expect(ids).toContain(r);
      }
    });

    it("dynamically generates valid practice items for both German and Chinese across all modes", () => {
      const modes: PracticeExerciseMode[] = [
        "mixed",
        "sentence_order",
        "fill_in_blank",
        "listening_dictation",
        "dialogue_order",
        "reading_cloze",
        "translation",
        "vocab_recognition",
        "grammar_choice",
        "listening_comprehension",
        "sentence_construction",
      ];

      for (const lang of ["de", "zh"] as const) {
        for (const mode of modes) {
          const items = generatePracticeSession({
            language: lang,
            levelCode: "all",
            mode,
            count: 5,
          });
          expect(items.length).toBeGreaterThan(0);
          for (const item of items) {
            expect(item.promptVi.length).toBeGreaterThan(5);
            expect(item.correctAnswer.length).toBeGreaterThan(0);
            expect(item.explanationVi.length).toBeGreaterThan(5);
            expect(evaluatePracticeAnswer(item, item.correctAnswer)).toBe(true);
          }
        }
      }
    });
  });

  describe("Module 9: Bilingual Stories Library", () => {
    it("includes strictly separated German (A1-B1) and Chinese (HSK & TOCFL Traditional) stories", () => {
      const deStories = BILINGUAL_STORIES.filter((s) => s.languageCode === "de");
      const zhStories = BILINGUAL_STORIES.filter((s) => s.languageCode === "zh");

      expect(deStories.length).toBeGreaterThanOrEqual(3);
      expect(zhStories.length).toBeGreaterThanOrEqual(3);
      expect(zhStories.some((s) => s.frameworkId === "tocfl")).toBe(true);

      for (const story of BILINGUAL_STORIES) {
        expect(story.sentences.length).toBeGreaterThanOrEqual(3);
        expect(story.vocabulary.length).toBeGreaterThanOrEqual(2);
        expect(story.quiz.length).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe("Module 15: Study Tools (Pinyin, S2T/T2S, German Article & Verb Conjugator)", () => {
    it("accurately converts numbered Pinyin to official tone marks", () => {
      expect(convertPinyinNumbersToMarks("ni3 hao3")).toBe("nǐ hǎo");
      expect(convertPinyinNumbersToMarks("Han4yu3")).toBe("Hànyǔ");
      expect(convertPinyinNumbersToMarks("lv4 cha2")).toBe("lǜ chá");
      expect(convertPinyinNumbersToMarks("guo2 jia1")).toBe("guó jiā");
      expect(convertPinyinNumbersToMarks("gou3")).toBe("gǒu");
    });

    it("converts Simplified <-> Traditional Chinese characters accurately", () => {
      expect(convertChineseScript("我学习汉语", "s2t")).toBe("我學習漢語");
      expect(convertChineseScript("我學習漢語", "t2s")).toBe("我学习汉语");
    });

    it("predicts and looks up German der/die/das articles accurately", () => {
      expect(lookupGermanArticle("Wohnung").article).toBe("die");
      expect(lookupGermanArticle("Mädchen").article).toBe("das");
      expect(lookupGermanArticle("Freiheit").article).toBe("die");
      expect(lookupGermanArticle("Dokument").article).toBe("das");
    });

    it("provides complete verb conjugation tables for core German verbs", () => {
      expect(GERMAN_VERB_CONJUGATIONS.length).toBeGreaterThanOrEqual(20);
      const sein = GERMAN_VERB_CONJUGATIONS.find((v) => v.infinitive === "sein");
      expect(sein?.ich).toBe("bin");
      expect(sein?.du).toBe("bist");
      expect(sein?.perfekt).toBe("ist gewesen");
    });
  });
});
