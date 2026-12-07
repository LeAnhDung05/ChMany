import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  PRACTICE_MODES,
  type GeneratedPracticeItem,
} from "@/lib/practice/practice-types";
import {
  buildSessionSummaryStats,
  computePracticeAnalytics,
  filterPracticeModes,
  formatDurationClock,
  getPracticeLevelOptions,
  getPracticeSkillLabelVi,
  type PracticeHistoryRow,
} from "@/lib/practice/practice-selectors";
import {
  computeVocabularyOverviewMetrics,
  filterDictionaryItems,
  formatSrsIntervalVi,
  getSrsIntervalPreviews,
  getVocabularyDisplayWord,
} from "@/lib/vocabulary/srs-selectors";
import { calculateSM2 } from "@/services/srs/sm2";
import type { VocabularyItem, VocabularyReview } from "@/types";

describe("Practice Center 2.0 Selectors", () => {
  const sampleHistory: PracticeHistoryRow[] = [
    {
      id: "h1",
      languageCode: "de",
      levelCode: "A1",
      skill: "grammar",
      exerciseMode: "sentence_order",
      totalQuestions: 10,
      correctCount: 5,
      scorePercent: 50,
      durationSeconds: 180,
      xpAwarded: 15,
      weakTopics: ["Gia đình", "Trật tự từ V2"],
      createdAt: "2026-12-06T10:00:00Z",
    },
    {
      id: "h2",
      languageCode: "de",
      levelCode: "A1",
      skill: "vocabulary",
      exerciseMode: "true_false",
      totalQuestions: 10,
      correctCount: 9,
      scorePercent: 90,
      durationSeconds: 120,
      xpAwarded: 23,
      weakTopics: ["Gia đình"],
      createdAt: "2026-12-07T08:00:00Z",
    },
  ];

  it("derives real analytics, ranks weak topics, and sorts skills by lowest score first", () => {
    const summary = computePracticeAnalytics(sampleHistory);
    expect(summary.totalSessions).toBe(2);
    expect(summary.averageScore).toBe(70);
    expect(summary.totalQuestionsAnswered).toBe(20);
    expect(summary.totalXpEarned).toBe(38);
    expect(summary.completedModeSet.has("true_false")).toBe(true);
    expect(summary.weakModeSet.has("sentence_order")).toBe(true);
    expect(summary.weakTopics[0]).toBe("Gia đình");
    expect(summary.recommendedTopic).toBe("Gia đình");
    expect(summary.recommendedMode).toBe("sentence_order");
    expect(summary.skillBreakdown[0]).toEqual({
      skill: "grammar",
      labelVi: "Ngữ pháp",
      sessions: 1,
      avgScore: 50,
    });
    expect(summary.skillBreakdown[1].labelVi).toBe("Từ vựng");
  });

  it("returns honest empty analytics without fabricating defaults when history is empty", () => {
    const empty = computePracticeAnalytics([]);
    expect(empty.totalSessions).toBe(0);
    expect(empty.averageScore).toBeNull();
    expect(empty.weakTopics).toEqual([]);
    expect(empty.recommendedTopic).toBeNull();
    expect(empty.recommendedMode).toBeNull();
    expect(empty.skillBreakdown).toEqual([]);
  });

  it("filters practice modes accurately by skill and completion status", () => {
    const summary = computePracticeAnalytics(sampleHistory);
    const completed = filterPracticeModes(PRACTICE_MODES, {
      selectedSkill: "all",
      statusFilter: "completed",
      completedModeSet: summary.completedModeSet,
      weakModeSet: summary.weakModeSet,
    });
    expect(completed.map((m) => m.id)).toEqual(["true_false"]);

    const reviewModes = filterPracticeModes(PRACTICE_MODES, {
      selectedSkill: "grammar",
      statusFilter: "review",
      completedModeSet: summary.completedModeSet,
      weakModeSet: summary.weakModeSet,
    });
    expect(reviewModes.map((m) => m.id)).toEqual(["mixed", "sentence_order"]);
  });

  it("computes session summary stats with missed items for immediate retry", () => {
    const q1: GeneratedPracticeItem = {
      id: "q1",
      mode: "true_false",
      skill: "reading",
      topicLabel: "Chào hỏi",
      promptVi: "Câu 1",
      inputType: "choice",
      options: ["Đúng", "Sai"],
      correctAnswer: "Đúng",
      explanationVi: "Giải thích 1",
    };
    const q2: GeneratedPracticeItem = {
      id: "q2",
      mode: "true_false",
      skill: "reading",
      topicLabel: "Quán từ",
      promptVi: "Câu 2",
      inputType: "choice",
      options: ["Đúng", "Sai"],
      correctAnswer: "Sai",
      explanationVi: "Giải thích 2",
    };

    const stats = buildSessionSummaryStats([
      { item: q1, userAnswer: "Đúng", isCorrect: true },
      { item: q2, userAnswer: "Đúng", isCorrect: false },
    ]);

    expect(stats.correctCount).toBe(1);
    expect(stats.totalCount).toBe(2);
    expect(stats.scorePercent).toBe(50);
    expect(stats.weakTopics).toEqual(["Quán từ"]);
    expect(stats.missedItems).toHaveLength(1);
    expect(stats.missedItems[0].id).toBe("q2");
  });

  it("isolates German CEFR and Chinese HSK/TOCFL level options and formats clock cleanly", () => {
    const deOpts = getPracticeLevelOptions("de");
    const zhOpts = getPracticeLevelOptions("zh");
    expect(deOpts.some((o) => o.value === "A1")).toBe(true);
    expect(deOpts.some((o) => o.value === "Band A")).toBe(false);
    expect(zhOpts.some((o) => o.value === "Band A")).toBe(true);
    expect(zhOpts.some((o) => o.value === "A1")).toBe(false);
    expect(getPracticeSkillLabelVi("listening")).toBe("Nghe hiểu");
    expect(formatDurationClock(0)).toBe("00:00");
    expect(formatDurationClock(125)).toBe("02:05");
  });
});

describe("Vocabulary & SRS 2.0 Selectors", () => {
  const deWord: VocabularyItem = {
    id: "v_de_1",
    languageCode: "de",
    levelCode: "A1",
    word: "das Haus",
    deArticle: "das",
    translationVi: "ngôi nhà",
    topic: "Nhà ở",
    partOfSpeech: "noun",
    difficultyTier: "easy",
    isPublished: true,
  };

  const zhWord: VocabularyItem = {
    id: "v_zh_1",
    languageCode: "zh",
    levelCode: "3",
    word: "决定",
    zhSimplified: "决定",
    zhTraditional: "決定",
    zhPinyin: "juédìng",
    translationVi: "quyết định",
    topic: "Công việc",
    partOfSpeech: "verb",
    difficultyTier: "medium",
    isPublished: true,
  };

  it("computes honest SM-2 interval previews matching calculateSM2 exactly", () => {
    const fixedNow = new Date("2026-12-07T00:00:00Z");

    // New card (rep=0)
    const rep0 = getSrsIntervalPreviews(
      { repetitionCount: 0, intervalDays: 1, easeFactor: 2.5 },
      fixedNow
    );
    expect(rep0.again.days).toBe(calculateSM2({ repetitionCount: 0, intervalDays: 1, easeFactor: 2.5 }, "again", fixedNow).intervalDays);
    expect(rep0.again.labelVi).toBe("Ôn lại · 1 ngày");
    expect(rep0.hard.labelVi).toBe("1 ngày");
    expect(rep0.good.labelVi).toBe("1 ngày");
    expect(rep0.easy.labelVi).toBe("3 ngày");

    // Second review (rep=1)
    const rep1 = getSrsIntervalPreviews(
      { repetitionCount: 1, intervalDays: 1, easeFactor: 2.5 },
      fixedNow
    );
    expect(rep1.hard.days).toBe(4);
    expect(rep1.hard.labelVi).toBe("4 ngày");
    expect(rep1.good.days).toBe(6);
    expect(rep1.good.labelVi).toBe("6 ngày");

    // Mature review (rep=3, interval=12, ef=2.5)
    const rep3 = getSrsIntervalPreviews(
      { repetitionCount: 3, intervalDays: 12, easeFactor: 2.5 },
      fixedNow
    );
    expect(rep3.hard.days).toBe(14);
    expect(rep3.good.days).toBe(30);
    expect(rep3.good.labelVi).toBe("1 tháng");
    expect(formatSrsIntervalVi(365)).toBe("1 năm");
  });

  it("filters dictionary items by collection status (bookmarked / mastered / unmastered)", () => {
    const items = [deWord, zhWord];
    const bookmarkedIds = new Set(["v_de_1"]);
    const masteredIds = new Set(["v_zh_1"]);

    expect(
      filterDictionaryItems(items, {
        topic: "all",
        difficulty: "all",
        partOfSpeech: "all",
        collectionFilter: "bookmarked",
        bookmarkedIds,
        masteredIds,
      }).map((i) => i.id)
    ).toEqual(["v_de_1"]);

    expect(
      filterDictionaryItems(items, {
        topic: "all",
        difficulty: "all",
        partOfSpeech: "all",
        collectionFilter: "mastered",
        bookmarkedIds,
        masteredIds,
      }).map((i) => i.id)
    ).toEqual(["v_zh_1"]);

    expect(
      filterDictionaryItems(items, {
        topic: "all",
        difficulty: "all",
        partOfSpeech: "all",
        collectionFilter: "unmastered",
        bookmarkedIds,
        masteredIds,
      }).map((i) => i.id)
    ).toEqual(["v_de_1"]);
  });

  it("resolves DE and ZH Simplified/Traditional display words and overview metrics accurately", () => {
    expect(getVocabularyDisplayWord(deWord, "de", "simplified")).toBe("das Haus");
    expect(getVocabularyDisplayWord(zhWord, "zh", "simplified")).toBe("决定");
    expect(getVocabularyDisplayWord(zhWord, "zh", "traditional")).toBe("決定");

    const queue: VocabularyReview[] = [
      {
        id: "r1",
        userId: "u1",
        vocabularyId: "v_de_1",
        repetitionCount: 0,
        intervalDays: 1,
        easeFactor: 2.5,
        nextReviewAt: "2026-12-07T00:00:00Z",
        status: "new",
        vocabulary: deWord,
      },
      {
        id: "r2",
        userId: "u1",
        vocabularyId: "v_de_2",
        repetitionCount: 1,
        intervalDays: 1,
        easeFactor: 2.5,
        nextReviewAt: "2026-12-07T00:00:00Z",
        status: "learning",
      },
    ];

    const metrics = computeVocabularyOverviewMetrics({
      items: [deWord],
      srsQueue: queue,
      currentIndex: 1,
      bookmarkedIds: new Set(["v_de_1"]),
      masteredIds: new Set(),
    });
    expect(metrics.dueRemaining).toBe(1);
    expect(metrics.catalogCount).toBe(1);
    expect(metrics.bookmarkedInCatalog).toBe(1);
    expect(metrics.masteredInCatalog).toBe(0);
  });
});

describe("Practice & Vocabulary 2.0 Structural & Accessibility Guards", () => {
  it("uses proper heading hierarchy (no duplicate <h1>) and avoids server-only imports", () => {
    const files = [
      "src/app/(student)/practice/page.tsx",
      "src/app/(student)/vocabulary/page.tsx",
      "src/components/practice/PracticeHeaderBanner.tsx",
      "src/components/practice/PracticeSessionSummary.tsx",
      "src/components/vocabulary/VocabularyHeaderBar.tsx",
      "src/components/vocabulary/SrsSessionSummary.tsx",
    ];

    for (const rel of files) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
      expect(content, `${rel} must not render duplicate <h1>`).not.toMatch(/<h1[\s>]/);
      expect(content, `${rel} must not nest <Button> inside <Link>`).not.toMatch(
        /<Link[^>]*>\s*<Button/
      );
      expect(content, `${rel} must not import practice-generator`).not.toContain(
        "@/services/practice/practice-generator"
      );
      expect(content, `${rel} must not import repository`).not.toContain("@/lib/db/repository");
    }
  });
});
