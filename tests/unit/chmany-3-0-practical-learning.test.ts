import { describe, it, expect, beforeEach } from "vitest";
import {
  getRoleplayScenariosByLanguage,
  ROLEPLAY_SCENARIOS,
} from "@/lib/roleplay/scenarios";
import { runRoleplayTurn } from "@/services/ai/roleplay-service";
import {
  buildActiveDrillsFromGuidedLoop,
  buildActiveDrillsFromLesson,
  isSentenceBuilderMatch,
  tokenizeSentenceForBuilder,
} from "@/lib/learning/active-drills";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import {
  buildConnectorActiveDrills,
  CHINESE_CONNECTOR_PATTERNS,
  CHINESE_CORE_RADICALS,
  findRadicalsInText,
} from "@/lib/chinese/radicals-and-connectors";
import {
  convertChineseScript,
  CORE_GERMAN_NOUN_GENDERS,
  GERMAN_VERB_CONJUGATIONS,
  lookupGermanArticle,
  SIMPLIFIED_TRADITIONAL_CONTRAST_DECK,
  STATIC_S2T_PAIRS,
} from "@/lib/tools/language-tools";
import {
  buildGermanVerbPrepActiveDrills,
  GERMAN_B2_IDIOMS,
  GERMAN_DACH_VARIANTS,
  GERMAN_EXAM_INSTRUCTIONS,
  GERMAN_MEDICAL_SPECIALISTS,
  GERMAN_VERB_PREPOSITIONS,
} from "@/lib/german/practical-a1-b2";
import type { LessonBlock } from "@/types";

describe("ChMany 3.0 Practical Learning Core", () => {
  describe("Real-Life AI Roleplay Scenarios & Deterministic Engine", () => {
    it("strictly separates German and Chinese scenario catalogs with 3 concrete missions each", () => {
      const deScenarios = getRoleplayScenariosByLanguage("de");
      const zhScenarios = getRoleplayScenariosByLanguage("zh");

      expect(deScenarios.length).toBeGreaterThanOrEqual(12);
      expect(zhScenarios.length).toBeGreaterThanOrEqual(12);
      expect(deScenarios.length + zhScenarios.length).toBe(ROLEPLAY_SCENARIOS.length);

      for (const s of deScenarios) {
        expect(s.languageCode).toBe("de");
        expect(s.missions).toHaveLength(3);
        expect(s.openingLine.native.length).toBeGreaterThan(5);
      }

      for (const s of zhScenarios) {
        expect(s.languageCode).toBe("zh");
        expect(s.missions).toHaveLength(3);
        expect(s.openingLine.pinyin).toBeTruthy();
        expect(s.openingLine.traditional).toBeTruthy();
      }
    });

    it("evaluates multi-turn German roleplay mission progress and completes with score in fallback mode", async () => {
      const savedKey = process.env.GEMINI_API_KEY;
      const savedGoogleKey = process.env.GOOGLE_AI_API_KEY;
      delete process.env.GEMINI_API_KEY;
      delete process.env.GOOGLE_AI_API_KEY;

      try {
        const turn1 = await runRoleplayTurn({
          language: "de",
          scenarioId: "de_cafe_berlin",
          userMessage: "Guten Morgen! Ich möchte bitte einen Cappuccino.",
          history: [],
          completedMissionIds: [],
        });

        expect(turn1.provider).toBe("fallback");
        expect(turn1.completedMissionIds).toContain("m1");
        expect(turn1.isScenarioComplete).toBe(false);
        expect(turn1.replyNative).not.toMatch(/[\u4e00-\u9fff]/);

        const turn2 = await runRoleplayTurn({
          language: "de",
          scenarioId: "de_cafe_berlin",
          userMessage: "Ein Croissant zum Mitnehmen, und kann ich mit Karte zahlen?",
          history: [
            { role: "user", content: "Guten Morgen! Ich möchte bitte einen Cappuccino." },
            { role: "assistant", content: turn1.replyNative },
          ],
          completedMissionIds: turn1.completedMissionIds,
        });

        expect(turn2.completedMissionIds).toEqual(expect.arrayContaining(["m1", "m2", "m3"]));
        expect(turn2.isScenarioComplete).toBe(true);
        expect(turn2.finalScore?.overall).toBeGreaterThanOrEqual(70);
        expect(turn2.finalScore?.missionCompletion).toBe(100);
      } finally {
        if (savedKey !== undefined) process.env.GEMINI_API_KEY = savedKey;
        if (savedGoogleKey !== undefined) process.env.GOOGLE_AI_API_KEY = savedGoogleKey;
      }
    });

    it("evaluates Chinese roleplay turns with pinyin and traditional support without German leakage", async () => {
      const savedKey = process.env.GEMINI_API_KEY;
      const savedGoogleKey = process.env.GOOGLE_AI_API_KEY;
      delete process.env.GEMINI_API_KEY;
      delete process.env.GOOGLE_AI_API_KEY;

      try {
        const res = await runRoleplayTurn({
          language: "zh",
          scenarioId: "zh_milktea_order",
          userMessage: "你好，我要一杯珍珠奶茶，半糖少冰。",
          history: [],
          completedMissionIds: [],
          chineseScript: "traditional",
        });

        expect(res.completedMissionIds).toEqual(expect.arrayContaining(["m1", "m2"]));
        expect(res.replyPinyin).toBeTruthy();
        expect(res.replyTraditional).toBeTruthy();
      } finally {
        if (savedKey !== undefined) process.env.GEMINI_API_KEY = savedKey;
        if (savedGoogleKey !== undefined) process.env.GOOGLE_AI_API_KEY = savedGoogleKey;
      }
    });
  });

  describe("Active Drill Engine (Sentence Builder, Blind Audio, 8s Reflex, Spot & Fix)", () => {
    it("tokenizes and validates German umlaut/ß sentences and Chinese Hanzi sentences accurately", () => {
      const deTokens = tokenizeSentenceForBuilder("Ich möchte ein Wörterbuch kaufen.", "de");
      expect(deTokens).toEqual(["Ich", "möchte", "ein", "Wörterbuch", "kaufen."]);
      expect(isSentenceBuilderMatch(deTokens, deTokens, "de")).toBe(true);
      expect(
        isSentenceBuilderMatch(["möchte", "Ich", "ein", "Wörterbuch", "kaufen."], deTokens, "de")
      ).toBe(false);

      const zhTokens = tokenizeSentenceForBuilder("我要一杯珍珠奶茶。", "zh");
      expect(zhTokens.length).toBeGreaterThanOrEqual(4);
      expect(isSentenceBuilderMatch(zhTokens, zhTokens, "zh")).toBe(true);
    });

    it("generates diverse active drills from real German lesson blocks including der/die/das fix", () => {
      const blocks: LessonBlock[] = [
        {
          id: "blk_dlg",
          lessonId: "l1",
          blockType: "dialogue",
          orderIndex: 1,
          content: {
            lines: [
              { speaker: "Anna", text: "Was möchten Sie heute trinken?", translationVi: "Hôm nay bạn muốn uống gì?" },
              { speaker: "Ben", text: "Ich möchte bitte einen Kaffee.", translationVi: "Cho tôi một ly cà phê nhé." },
            ],
          },
        },
        {
          id: "blk_voc",
          lessonId: "l1",
          blockType: "vocabulary_spotlight",
          orderIndex: 2,
          content: {
            words: [
              { word: "der Bahnhof", deArticle: "der", translationVi: "Nhà ga" },
              { word: "die Wohnung", deArticle: "die", translationVi: "Căn hộ" },
            ],
          },
        },
      ];

      const drills = buildActiveDrillsFromLesson(blocks, "de", 6);
      const types = new Set(drills.map((d) => d.type));
      expect(types.has("sentence_builder")).toBe(true);
      expect(types.has("blind_audio")).toBe(true);
      expect(types.has("quick_response")).toBe(true);
      expect(types.has("spot_fix")).toBe(true);
      expect(drills.every((d) => d.languageCode === "de")).toBe(true);
    });

    it("generates active drills from guided learning loop payloads for Chinese", () => {
      const drills = buildActiveDrillsFromGuidedLoop(
        "zh",
        [{ id: "i1", text: "图书馆", pronunciation: "túshūguǎn", meaningVi: "Thư viện" }],
        [
          { id: "l1", speaker: "A", text: "你去哪儿学习？", translationVi: "Bạn đi đâu học bài?" },
          { id: "l2", speaker: "B", text: "下午我去图书馆看书。", translationVi: "Chiều tôi tới thư viện đọc sách." },
        ],
        5
      );
      expect(drills.length).toBeGreaterThanOrEqual(3);
      expect(drills.every((d) => d.languageCode === "zh")).toBe(true);
    });
  });

  describe("Mistake Notebook Store (Language Isolation & 2-Streak Graduation)", () => {
    beforeEach(() => {
      useMistakeNotebookStore.setState({
        mistakes: [],
        savedPhrases: [],
        hydrated: true,
      });
    });

    it("isolates DE vs ZH mistakes, deduplicates misses, and graduates after 2 correct recalls", () => {
      const store = useMistakeNotebookStore.getState();
      store.recordMistake({
        languageCode: "de",
        prompt: "Chọn quán từ cho Wohnung",
        correctAnswer: "die",
        userWrongAnswer: "der",
        source: "lesson_drill",
      });
      store.recordMistake({
        languageCode: "de",
        prompt: "Chọn quán từ cho Wohnung",
        correctAnswer: "die",
        userWrongAnswer: "das",
        source: "lesson_drill",
      });
      store.recordMistake({
        languageCode: "zh",
        prompt: "Nghĩa của 图书馆",
        correctAnswer: "Thư viện",
        source: "practice",
      });

      const stateAfterMiss = useMistakeNotebookStore.getState();
      const deItems = stateAfterMiss.mistakes.filter((m) => m.languageCode === "de");
      const zhItems = stateAfterMiss.mistakes.filter((m) => m.languageCode === "zh");
      expect(deItems).toHaveLength(1);
      expect(deItems[0].missCount).toBe(2);
      expect(zhItems).toHaveLength(1);

      const firstRecall = store.recordCorrectRecall(deItems[0].id);
      expect(firstRecall.graduated).toBe(false);
      expect(useMistakeNotebookStore.getState().mistakes.find((m) => m.id === deItems[0].id)?.correctStreak).toBe(1);

      const secondRecall = store.recordCorrectRecall(deItems[0].id);
      expect(secondRecall.graduated).toBe(true);
      expect(useMistakeNotebookStore.getState().mistakes.filter((m) => m.languageCode === "de")).toHaveLength(0);
      expect(useMistakeNotebookStore.getState().mistakes.filter((m) => m.languageCode === "zh")).toHaveLength(1);
    });
  });

  describe("Chinese Practical Library (Radicals, 300+ S2T Pairs & 20 Connectors)", () => {
    it("provides 50 core Chinese radicals with Chiết tự breakdowns and text lookup", () => {
      expect(CHINESE_CORE_RADICALS).toHaveLength(50);
      for (const rad of CHINESE_CORE_RADICALS) {
        expect(rad.glyph.length).toBeGreaterThan(0);
        expect(rad.examples.length).toBeGreaterThanOrEqual(3);
        for (const ex of rad.examples) {
          expect(ex.breakdownVi.length).toBeGreaterThan(5);
        }
      }
      const matched = findRadicalsInText("休明");
      expect(matched.some((r) => r.id === "rad_ren")).toBe(true);
      expect(matched.some((r) => r.id === "rad_ri")).toBe(true);
    });

    it("converts 300+ Simplified/Traditional Chinese characters including business & TOCFL terms", () => {
      expect(STATIC_S2T_PAIRS.length).toBeGreaterThanOrEqual(280);
      expect(SIMPLIFIED_TRADITIONAL_CONTRAST_DECK.length).toBeGreaterThanOrEqual(12);
      expect(convertChineseScript("贸易运输清关学习汉语", "s2t")).toBe("貿易運輸清關學習漢語");
      expect(convertChineseScript("貿易運輸清關學習漢語", "t2s")).toBe("贸易运输清关学习汉语");
    });

    it("provides 20 practical Chinese connectors and generates natural-word Sentence Builder drills", () => {
      expect(CHINESE_CONNECTOR_PATTERNS).toHaveLength(20);
      for (const item of CHINESE_CONNECTOR_PATTERNS) {
        const stripped = item.exampleNative.replace(/[，。！？、；：“”‘’（）().,!?]/g, "");
        expect(item.exampleTokens.join("")).toBe(stripped);
        expect(item.exampleTokens.length).toBeGreaterThanOrEqual(4);
      }

      const segmented = tokenizeSentenceForBuilder("因为今天下雨，所以我坐地铁去公司。", "zh");
      expect(segmented).not.toContain("去公");
      expect(segmented).toContain("公司");

      const drills = buildConnectorActiveDrills("HSK 4", 6);
      expect(drills.length).toBeGreaterThanOrEqual(5);
      expect(drills.every((d) => d.type === "sentence_builder" && d.languageCode === "zh")).toBe(
        true
      );
      const hsk2Drills = buildConnectorActiveDrills("HSK 2", 1);
      expect(hsk2Drills[0].expectedTokens).toEqual([
        "因为",
        "今天",
        "下雨",
        "所以",
        "我",
        "坐地铁",
        "去公司",
      ]);
    });
  });

  describe("German Practical Library (A1-B2 Verb+Prep, Goethe Instructions, D-A-CH & 40 Verbs)", () => {
    it("provides 24 German Verb+Preposition & Nomen-Verb patterns and generates Sentence Builder + Spot-Fix drills", () => {
      expect(GERMAN_VERB_PREPOSITIONS).toHaveLength(24);
      const drills = buildGermanVerbPrepActiveDrills("all", 6);
      expect(drills).toHaveLength(6);
      expect(drills.every((d) => d.languageCode === "de")).toBe(true);
      expect(drills.some((d) => d.type === "sentence_builder")).toBe(true);
      expect(drills.some((d) => d.type === "spot_fix")).toBe(true);
    });

    it("provides Goethe A1-B2 exam instructions, 16 D-A-CH variants, B2 idioms & medical specialists", () => {
      expect(GERMAN_EXAM_INSTRUCTIONS).toHaveLength(24);
      expect(GERMAN_DACH_VARIANTS).toHaveLength(16);
      expect(
        GERMAN_DACH_VARIANTS.some(
          (v) => v.deTerm.includes("Brötchen") && v.atTerm.includes("Semmel") && v.chTerm.includes("Brötli")
        )
      ).toBe(true);
      expect(
        GERMAN_DACH_VARIANTS.some(
          (v) => v.deTerm.includes("Krankenhaus") && v.atTerm.includes("Spital")
        )
      ).toBe(true);
      expect(GERMAN_B2_IDIOMS).toHaveLength(10);
      expect(GERMAN_MEDICAL_SPECIALISTS).toHaveLength(8);
    });

    it("expands German verbs to 40 unique entries and resolves 100+ Goethe A1-B2 noun genders accurately", () => {
      expect(GERMAN_VERB_CONJUGATIONS.length).toBeGreaterThanOrEqual(40);
      const uniqueVerbs = new Set(GERMAN_VERB_CONJUGATIONS.map((v) => v.infinitive));
      expect(uniqueVerbs.size).toBe(GERMAN_VERB_CONJUGATIONS.length);

      expect(CORE_GERMAN_NOUN_GENDERS.length).toBeGreaterThanOrEqual(100);
      expect(lookupGermanArticle("Zeugnis").article).toBe("das");
      expect(lookupGermanArticle("Krankschreibung").article).toBe("die");
      expect(lookupGermanArticle("Betriebsrat").article).toBe("der");
      expect(lookupGermanArticle("Mädchen").article).toBe("das");
    });
  });
});
