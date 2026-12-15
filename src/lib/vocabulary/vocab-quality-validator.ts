import type { LanguageCode, VocabularyDifficultyTier, VocabularyItem } from "@/types";

export interface VocabularyValidationIssue {
  id: string;
  word: string;
  languageCode: LanguageCode;
  severity: "error" | "warning";
  code:
    | "DUPLICATE_ENTRY"
    | "MISSING_TRANSLATION"
    | "MISSING_EXAMPLE"
    | "MISSING_PRONUNCIATION"
    | "DE_NOUN_MISSING_ARTICLE"
    | "DE_NOUN_MISSING_PLURAL"
    | "ZH_MISSING_TRADITIONAL"
    | "ZH_MISSING_PINYIN"
    | "ZH_MISSING_ZHUYIN"
    | "PLACEHOLDER_TEXT";
  message: string;
}

export interface VocabularyValidationReport {
  totalChecked: number;
  validCount: number;
  duplicateCount: number;
  errorCount: number;
  warningCount: number;
  issues: VocabularyValidationIssue[];
}

export interface VocabularyInventoryStats {
  total: number;
  byLanguage: Record<LanguageCode, number>;
  byFramework: Record<string, number>;
  byLevel: Record<string, number>;
  byTopic: Record<string, number>;
  byPartOfSpeech: Record<string, number>;
  byDifficultyTier: Record<VocabularyDifficultyTier, number>;
  coverage: {
    withExamples: number;
    withPronunciation: number;
    deNounsWithArticleAndPlural: number;
    deVerbsWithForms: number;
    zhWithTraditionalAndZhuyin: number;
    zhWithClassifier: number;
    withRelatedWords: number;
  };
}

const PLACEHOLDER_REGEX = /^(todo|tbd|placeholder|test|dummy|n\/a|xxx|\?\?\?)$/i;

/**
 * Deterministically assigns a learner-facing difficulty tier (`easy` / `medium` / `hard` / `advanced`)
 * without mixing German CEFR and Chinese HSK/TOCFL scales.
 */
export function inferVocabularyDifficultyTier(
  item: Pick<VocabularyItem, "languageCode" | "levelCode" | "partOfSpeech" | "difficultyTier" | "word">
): VocabularyDifficultyTier {
  if (item.difficultyTier) return item.difficultyTier;

  const level = (item.levelCode || "").trim().toUpperCase();
  const pos = (item.partOfSpeech || "").trim().toLowerCase();

  if (item.languageCode === "de") {
    if (level === "A1") return pos === "phrase" ? "medium" : "easy";
    if (level === "A2") return pos === "phrase" ? "hard" : "medium";
    if (level === "B1") return "hard";
    if (level === "B2" || level === "C1" || level === "C2") return "advanced";
    return "medium";
  }

  // Chinese (HSK 2.0 / HSK 3.0 / TOCFL)
  if (level === "1" || level === "HSK 1" || level === "LEVEL 1") return "easy";
  if (level === "2" || level === "HSK 2" || level === "LEVEL 2" || level.includes("BAND A")) {
    return item.word.length >= 4 ? "hard" : "medium";
  }
  if (
    level === "3" ||
    level === "4" ||
    level === "HSK 3" ||
    level === "HSK 4" ||
    level.includes("BAND B")
  ) {
    return "hard";
  }
  if (
    level === "5" ||
    level === "6" ||
    level === "7-9" ||
    level === "HSK 5" ||
    level === "HSK 6" ||
    level.includes("BAND C")
  ) {
    return "advanced";
  }
  return "medium";
}

export function normalizeDedupeKey(
  item: Pick<VocabularyItem, "languageCode" | "frameworkId" | "word" | "lemma" | "partOfSpeech">
): string {
  const fw = (item.frameworkId || (item.languageCode === "de" ? "cefr" : "hsk_3_0")).toLowerCase();
  const pos = (item.partOfSpeech || "other").trim().toLowerCase();
  const raw = (item.lemma || item.word || "")
    .normalize("NFC")
    .trim()
    .replace(/^(der|die|das)\s+/i, "")
    .replace(/\s+/g, " ");
  // Preserve German formal pronoun "Sie" vs 3rd-person "sie" as distinct dictionary entries
  const base =
    item.languageCode === "de" && pos === "pronoun" && raw === "Sie"
      ? "Sie"
      : raw.toLowerCase();
  return `${item.languageCode}|${fw}|${pos}|${base}`;
}

/**
 * Audits a vocabulary batch for duplicates, missing mandatory fields, and placeholder noise.
 * Strictly separates German (der/die/das + plural + IPA) and Chinese (Simplified/Traditional/Pinyin/Zhuyin).
 */
export function validateVocabularyBatch(items: VocabularyItem[]): VocabularyValidationReport {
  const issues: VocabularyValidationIssue[] = [];
  const seenKeys = new Map<string, string>();
  const invalidIds = new Set<string>();

  for (const item of items) {
    const key = normalizeDedupeKey(item);
    const existingId = seenKeys.get(key);
    if (existingId && existingId !== item.id) {
      invalidIds.add(item.id);
      issues.push({
        id: item.id,
        word: item.word,
        languageCode: item.languageCode,
        severity: "error",
        code: "DUPLICATE_ENTRY",
        message: `Trùng mục từ "${item.word}" với bản ghi ${existingId} trong cùng khung ${item.frameworkId || "default"}.`,
      });
    } else {
      seenKeys.set(key, item.id);
    }

    if (!item.translationVi?.trim() || PLACEHOLDER_REGEX.test(item.translationVi.trim())) {
      invalidIds.add(item.id);
      issues.push({
        id: item.id,
        word: item.word,
        languageCode: item.languageCode,
        severity: "error",
        code: item.translationVi?.trim() ? "PLACEHOLDER_TEXT" : "MISSING_TRANSLATION",
        message: `Thiếu hoặc chứa nghĩa tiếng Việt giả cho "${item.word}".`,
      });
    }

    if (!item.exampleSentence?.trim() || !item.exampleTranslationVi?.trim()) {
      invalidIds.add(item.id);
      issues.push({
        id: item.id,
        word: item.word,
        languageCode: item.languageCode,
        severity: "error",
        code: "MISSING_EXAMPLE",
        message: `Thiếu câu ví dụ hoặc bản dịch ví dụ cho "${item.word}".`,
      });
    }

    if (item.languageCode === "de") {
      if (!item.pronunciationIpa?.trim() && !item.pronunciation?.trim()) {
        issues.push({
          id: item.id,
          word: item.word,
          languageCode: "de",
          severity: "warning",
          code: "MISSING_PRONUNCIATION",
          message: `Thiếu phiên âm IPA cho từ tiếng Đức "${item.word}".`,
        });
      }
      if ((item.partOfSpeech || "").toLowerCase() === "noun") {
        if (!item.deArticle) {
          invalidIds.add(item.id);
          issues.push({
            id: item.id,
            word: item.word,
            languageCode: "de",
            severity: "error",
            code: "DE_NOUN_MISSING_ARTICLE",
            message: `Danh từ tiếng Đức "${item.word}" thiếu mạo từ der/die/das.`,
          });
        }
        if (!item.dePlural?.trim()) {
          invalidIds.add(item.id);
          issues.push({
            id: item.id,
            word: item.word,
            languageCode: "de",
            severity: "error",
            code: "DE_NOUN_MISSING_PLURAL",
            message: `Danh từ tiếng Đức "${item.word}" thiếu dạng số nhiều.`,
          });
        }
      }
    } else if (item.languageCode === "zh") {
      if (!item.zhTraditional?.trim()) {
        invalidIds.add(item.id);
        issues.push({
          id: item.id,
          word: item.word,
          languageCode: "zh",
          severity: "error",
          code: "ZH_MISSING_TRADITIONAL",
          message: `Từ tiếng Trung "${item.word}" thiếu chữ Phồn thể.`,
        });
      }
      if (!item.zhPinyin?.trim()) {
        invalidIds.add(item.id);
        issues.push({
          id: item.id,
          word: item.word,
          languageCode: "zh",
          severity: "error",
          code: "ZH_MISSING_PINYIN",
          message: `Từ tiếng Trung "${item.word}" thiếu Pinyin.`,
        });
      }
      if (!item.zhZhuyin?.trim()) {
        issues.push({
          id: item.id,
          word: item.word,
          languageCode: "zh",
          severity: "warning",
          code: "ZH_MISSING_ZHUYIN",
          message: `Từ tiếng Trung "${item.word}" thiếu Chú âm Zhuyin.`,
        });
      }
    }
  }

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const duplicateCount = issues.filter((i) => i.code === "DUPLICATE_ENTRY").length;

  return {
    totalChecked: items.length,
    validCount: items.length - invalidIds.size,
    duplicateCount,
    errorCount,
    warningCount,
    issues,
  };
}

/**
 * Generates live inventory statistics grouped by language, framework, level, topic,
 * part of speech, difficulty tier, and linguistic enrichment coverage.
 */
export function computeVocabularyInventoryStats(items: VocabularyItem[]): VocabularyInventoryStats {
  const byLanguage: Record<LanguageCode, number> = { de: 0, zh: 0 };
  const byFramework: Record<string, number> = {};
  const byLevel: Record<string, number> = {};
  const byTopic: Record<string, number> = {};
  const byPartOfSpeech: Record<string, number> = {};
  const byDifficultyTier: Record<VocabularyDifficultyTier, number> = {
    easy: 0,
    medium: 0,
    hard: 0,
    advanced: 0,
  };

  let withExamples = 0;
  let withPronunciation = 0;
  let deNounsWithArticleAndPlural = 0;
  let deVerbsWithForms = 0;
  let zhWithTraditionalAndZhuyin = 0;
  let zhWithClassifier = 0;
  let withRelatedWords = 0;

  for (const item of items) {
    byLanguage[item.languageCode] = (byLanguage[item.languageCode] || 0) + 1;

    const fw = item.frameworkId || (item.languageCode === "de" ? "cefr" : "hsk_3_0");
    byFramework[fw] = (byFramework[fw] || 0) + 1;

    const lvlKey = `${item.languageCode.toUpperCase()} • ${fw} • ${item.levelCode}`;
    byLevel[lvlKey] = (byLevel[lvlKey] || 0) + 1;

    const topic = item.topic?.trim() || "Tổng hợp";
    byTopic[topic] = (byTopic[topic] || 0) + 1;

    const pos = item.partOfSpeech?.trim() || "other";
    byPartOfSpeech[pos] = (byPartOfSpeech[pos] || 0) + 1;

    const tier = inferVocabularyDifficultyTier(item);
    byDifficultyTier[tier] += 1;

    if (item.exampleSentence?.trim() && item.exampleTranslationVi?.trim()) {
      withExamples += 1;
    }
    if (item.pronunciationIpa?.trim() || item.zhPinyin?.trim() || item.pronunciation?.trim()) {
      withPronunciation += 1;
    }
    if (
      item.languageCode === "de" &&
      (item.partOfSpeech || "").toLowerCase() === "noun" &&
      item.deArticle &&
      item.dePlural?.trim()
    ) {
      deNounsWithArticleAndPlural += 1;
    }
    if (item.languageCode === "de" && item.deVerbForms?.partizip2) {
      deVerbsWithForms += 1;
    }
    if (
      item.languageCode === "zh" &&
      item.zhTraditional?.trim() &&
      item.zhZhuyin?.trim()
    ) {
      zhWithTraditionalAndZhuyin += 1;
    }
    if (item.languageCode === "zh" && item.zhClassifier?.trim()) {
      zhWithClassifier += 1;
    }
    if (
      item.relatedWords &&
      ((item.relatedWords.synonyms?.length ?? 0) > 0 ||
        (item.relatedWords.antonyms?.length ?? 0) > 0 ||
        (item.relatedWords.collocations?.length ?? 0) > 0)
    ) {
      withRelatedWords += 1;
    }
  }

  return {
    total: items.length,
    byLanguage,
    byFramework,
    byLevel,
    byTopic,
    byPartOfSpeech,
    byDifficultyTier,
    coverage: {
      withExamples,
      withPronunciation,
      deNounsWithArticleAndPlural,
      deVerbsWithForms,
      zhWithTraditionalAndZhuyin,
      zhWithClassifier,
      withRelatedWords,
    },
  };
}
