import { calculateSM2 } from "@/services/srs/sm2";
import { inferVocabularyDifficultyTier } from "@/lib/vocabulary/vocab-quality-validator";
import type {
  LanguageCode,
  ReviewRating,
  VocabularyDifficultyTier,
  VocabularyItem,
  VocabularyReview,
} from "@/types";

export type DictionaryCollectionFilter = "all" | "bookmarked" | "mastered" | "unmastered";

export interface SrsIntervalPreview {
  days: number;
  labelVi: string;
  status: "new" | "learning" | "reviewing" | "mastered";
}

export interface VocabularyOverviewMetrics {
  dueRemaining: number;
  totalInQueue: number;
  catalogCount: number;
  bookmarkedInCatalog: number;
  masteredInCatalog: number;
  totalBookmarked: number;
  totalMastered: number;
}

export function formatSrsIntervalVi(days: number): string {
  const safeDays = Math.max(1, Math.round(days));
  if (safeDays === 1) return "1 ngày";
  if (safeDays < 30) return `${safeDays} ngày`;
  if (safeDays < 365) {
    const months = Math.max(1, Math.round(safeDays / 30));
    return `${months} tháng`;
  }
  const years = (safeDays / 365).toFixed(1).replace(/\.0$/, "");
  return `${years} năm`;
}

/**
 * Computes honest next-interval previews directly from the real SM-2 engine
 * without altering scheduling or hardcoding fake intervals.
 */
export function getSrsIntervalPreviews(
  review: Pick<VocabularyReview, "repetitionCount" | "intervalDays" | "easeFactor"> | null | undefined,
  now: Date = new Date()
): Record<ReviewRating, SrsIntervalPreview> {
  const base = {
    repetitionCount: review?.repetitionCount ?? 0,
    intervalDays: review?.intervalDays ?? 1,
    easeFactor: review?.easeFactor ?? 2.5,
  };

  const ratings: ReviewRating[] = ["again", "hard", "good", "easy"];
  const previews = {} as Record<ReviewRating, SrsIntervalPreview>;

  for (const rating of ratings) {
    const result = calculateSM2(base, rating, now);
    previews[rating] = {
      days: result.intervalDays,
      labelVi:
        rating === "again"
          ? `Ôn lại · ${formatSrsIntervalVi(result.intervalDays)}`
          : formatSrsIntervalVi(result.intervalDays),
      status: result.status,
    };
  }

  return previews;
}

export function getVocabularyDisplayWord(
  item: VocabularyItem | null | undefined,
  language: LanguageCode,
  chineseScript: "simplified" | "traditional"
): string {
  if (!item) return "";
  if (language === "zh") {
    return chineseScript === "traditional"
      ? item.zhTraditional || item.word
      : item.zhSimplified || item.word;
  }
  return item.word;
}

export function getVocabularyLevelOptions(
  language: LanguageCode,
  framework: string
): Array<{ val: string; label: string }> {
  if (language === "de") {
    return [
      { val: "A1", label: "A1 - Mới bắt đầu" },
      { val: "A2", label: "A2 - Sơ cấp" },
      { val: "B1", label: "B1 - Trung cấp" },
      { val: "B2", label: "B2 - Trung cao cấp" },
    ];
  }

  if (framework === "hsk_3_0") {
    return [
      { val: "1", label: "HSK 1 (Sơ cấp - 500 từ)" },
      { val: "2", label: "HSK 2 (Sơ cấp - 772 từ)" },
      { val: "3", label: "HSK 3 (Sơ cấp - 973 từ)" },
      { val: "4", label: "HSK 4 (Trung cấp - 1000 từ)" },
      { val: "5", label: "HSK 5 (Trung cấp - 1071 từ)" },
      { val: "6", label: "HSK 6 (Trung cấp - 1140 từ)" },
      { val: "7-9", label: "HSK 7-9 (Cao cấp - 5636 từ)" },
    ];
  }

  if (framework === "hsk_legacy") {
    return ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"].map((level) => ({
      val: level,
      label: level,
    }));
  }

  return [
    { val: "1", label: "TOCFL Cấp 1" },
    { val: "2", label: "TOCFL Cấp 2" },
    { val: "Band A (Level 1-2)", label: "Band A (Cấp 1-2)" },
    { val: "Band B (Level 3-4)", label: "Band B (Cấp 3-4)" },
  ];
}

export function filterDictionaryItems(
  items: VocabularyItem[],
  params: {
    topic: string;
    difficulty: VocabularyDifficultyTier | "all";
    partOfSpeech: string;
    collectionFilter: DictionaryCollectionFilter;
    bookmarkedIds: Set<string>;
    masteredIds: Set<string>;
  }
): VocabularyItem[] {
  const {
    topic,
    difficulty,
    partOfSpeech,
    collectionFilter,
    bookmarkedIds,
    masteredIds,
  } = params;

  return items.filter((item) => {
    if (topic !== "all" && item.topic !== topic) return false;
    if (difficulty !== "all" && inferVocabularyDifficultyTier(item) !== difficulty) return false;
    if (
      partOfSpeech !== "all" &&
      (item.partOfSpeech || "").toLowerCase() !== partOfSpeech.toLowerCase()
    ) {
      return false;
    }
    if (collectionFilter === "bookmarked" && !bookmarkedIds.has(item.id)) return false;
    if (collectionFilter === "mastered" && !masteredIds.has(item.id)) return false;
    if (collectionFilter === "unmastered" && masteredIds.has(item.id)) return false;
    return true;
  });
}

export function computeVocabularyOverviewMetrics(params: {
  items: VocabularyItem[];
  srsQueue: VocabularyReview[];
  currentIndex: number;
  bookmarkedIds: Set<string>;
  masteredIds: Set<string>;
}): VocabularyOverviewMetrics {
  const { items, srsQueue, currentIndex, bookmarkedIds, masteredIds } = params;
  let bookmarkedInCatalog = 0;
  let masteredInCatalog = 0;

  for (const item of items) {
    if (bookmarkedIds.has(item.id)) bookmarkedInCatalog += 1;
    if (masteredIds.has(item.id)) masteredInCatalog += 1;
  }

  return {
    dueRemaining: Math.max(0, srsQueue.length - currentIndex),
    totalInQueue: srsQueue.length,
    catalogCount: items.length,
    bookmarkedInCatalog,
    masteredInCatalog,
    totalBookmarked: bookmarkedIds.size,
    totalMastered: masteredIds.size,
  };
}
