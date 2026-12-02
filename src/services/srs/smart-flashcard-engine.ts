import type {
  LanguageCode,
  VocabularyDifficultyTier,
  VocabularyItem,
  VocabularyReview,
} from "@/types";
import { inferVocabularyDifficultyTier } from "@/lib/vocabulary/vocab-quality-validator";

export type MeaningGradeVerdict = "exact" | "partial" | "wrong";

export interface MeaningGradeResult {
  verdict: MeaningGradeVerdict;
  score: 1 | 0.5 | 0;
  matchedMeaning?: string;
  allAcceptedMeanings: string[];
  feedbackVi: string;
  explanationVi: string;
  shouldAutoAdvance: boolean;
  /** Strictly false on preview/wrong/partial; never mark mastered just by seeing the answer */
  shouldMarkMastered: boolean;
}

export interface SmartFlashcardSessionOptions {
  allItems: VocabularyItem[];
  dueReviews: VocabularyReview[];
  previousSessionIds: string[];
  missedIds: string[];
  masteredIds: string[];
  language: LanguageCode;
  levelCode?: string;
  topic?: string;
  difficulty?: VocabularyDifficultyTier | "all";
  partOfSpeech?: string;
  sessionSize?: number;
  /** Accuracy percentage (0-100) from the just-completed session for gradual difficulty ramp */
  previousAccuracyPercent?: number | null;
  sessionsCompletedToday?: number;
  dailyGoalMinutes?: number;
  /** Seed for deterministic ordering in tests */
  sessionNumber?: number;
}

export interface SmartFlashcardSessionPlan {
  cards: VocabularyReview[];
  composition: {
    missedCount: number;
    dueCount: number;
    newCount: number;
  };
  targetDifficulty: VocabularyDifficultyTier;
  targetDifficultyLabelVi: string;
  dailySessionsCap: number;
  remainingSessionsToday: number;
  dailyCapReached: boolean;
  excludedFromPreviousCount: number;
}

const DIFFICULTY_RANK: Record<VocabularyDifficultyTier, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
  advanced: 3,
};

export const DIFFICULTY_LABEL_VI: Record<VocabularyDifficultyTier, string> = {
  easy: "Dễ (Cơ bản)",
  medium: "Trung bình (Tình huống)",
  hard: "Khó (Trừu tượng & cụm từ)",
  advanced: "Nâng cao (Học thuật & chuyên ngành)",
};

export function normalizeVietnameseText(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFC")
    .trim()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'…“”‘’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripVietnameseClassifiers(str: string): string {
  return str
    .replace(
      /^(sự|việc|cái|con|chiếc|người|quyển|cuốn|căn|ngôi|bức|cây|củ|quả|trái|bạn|một)\s+/i,
      ""
    )
    .trim();
}

function stripVietnameseDiacritics(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFC");
}

function splitMeaningCandidates(raw: string): string[] {
  return raw
    .split(/[/,;·•]|\s+hoặc\s+|\s+hay\s+/i)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Extracts all configured equivalent Vietnamese meanings for a vocabulary item:
 * primary `translationVi` variants + `acceptedMeaningsVi` + clean Vietnamese parts of `additionalMeanings`.
 */
export function collectAcceptedVietnameseMeanings(item: VocabularyItem): string[] {
  const rawList: string[] = [];
  if (item.translationVi) {
    rawList.push(item.translationVi);
    rawList.push(...splitMeaningCandidates(item.translationVi));
  }
  if (Array.isArray(item.acceptedMeaningsVi)) {
    for (const m of item.acceptedMeaningsVi) {
      if (m && m.trim()) {
        rawList.push(m.trim());
        rawList.push(...splitMeaningCandidates(m));
      }
    }
  }
  if (Array.isArray(item.additionalMeanings)) {
    for (const m of item.additionalMeanings) {
      if (!m || !m.trim()) continue;
      // Handle polyphone entries like "dì: đất, mặt đất" -> extract Vietnamese gloss after ':'
      const afterColon = m.includes(":") ? m.split(":").slice(1).join(":").trim() : m.trim();
      if (afterColon) {
        rawList.push(...splitMeaningCandidates(afterColon));
      }
    }
  }

  const deduped = new Map<string, string>();
  for (const cand of rawList) {
    const norm = normalizeVietnameseText(cand);
    if (norm && !deduped.has(norm)) {
      deduped.set(norm, cand.trim());
    }
  }
  return Array.from(deduped.values());
}

export function buildLinguisticExplanationVi(item: VocabularyItem): string {
  const parts: string[] = [];

  if (item.languageCode === "de") {
    if (item.deArticle && item.dePlural) {
      parts.push(`Danh từ: ${item.word} · Số nhiều: ${item.dePlural}.`);
    }
    if (item.deVerbForms) {
      const vf = item.deVerbForms;
      const forms = [vf.present3rd, vf.preterite, vf.partizip2].filter(Boolean).join(" / ");
      if (forms) {
        parts.push(
          `Chia động từ: ${forms}${vf.auxiliary ? ` (Perfekt với ${vf.auxiliary})` : ""}${
            vf.prepositionCase ? ` · Giới từ: ${vf.prepositionCase}` : ""
          }.`
        );
      }
    }
    if (item.deCollocation) {
      parts.push(`Cụm hay dùng: "${item.deCollocation}".`);
    }
  } else {
    const zhMeta = [
      item.zhPinyin ? `Pinyin: ${item.zhPinyin}` : null,
      item.zhZhuyin ? `Chú âm: ${item.zhZhuyin}` : null,
      item.zhClassifier ? `Lượng từ: ${item.zhClassifier}` : null,
    ].filter(Boolean);
    if (zhMeta.length > 0) {
      parts.push(zhMeta.join(" · ") + ".");
    }
    if (item.relatedWords?.synonyms?.length) {
      parts.push(`Đồng nghĩa: ${item.relatedWords.synonyms.join(", ")}.`);
    }
    if (item.relatedWords?.antonyms?.length) {
      parts.push(`Trái nghĩa: ${item.relatedWords.antonyms.join(", ")}.`);
    }
  }

  if (item.exampleSentence) {
    parts.push(
      `Ví dụ: "${item.exampleSentence}"${
        item.zhExamplePinyin ? ` (${item.zhExamplePinyin})` : ""
      }${item.exampleTranslationVi ? ` — ${item.exampleTranslationVi}` : ""}`
    );
  }

  return parts.join(" ");
}

/**
 * 3-tier Vietnamese meaning evaluator for Smart Flashcards:
 * - `exact` (Đúng hoàn toàn): exact match against primary or configured equivalent meanings -> auto-advances.
 * - `partial` (Đúng một phần): matches without diacritics, overlaps core keyword (>= 50% token match),
 *   or only captures a narrow fragment of a compound meaning -> gives nuance feedback, lets user retry or proceed.
 * - `wrong` (Sai): shows canonical answer & explanation, queues into missed-words review list, lets user retry.
 */
export function evaluateVietnameseMeaning(
  userInput: string,
  item: VocabularyItem
): MeaningGradeResult {
  const allAcceptedMeanings = collectAcceptedVietnameseMeanings(item);
  const explanationVi = buildLinguisticExplanationVi(item);
  const normInput = normalizeVietnameseText(userInput);

  if (!normInput) {
    return {
      verdict: "wrong",
      score: 0,
      allAcceptedMeanings,
      feedbackVi: "Vui lòng nhập nghĩa tiếng Việt trước khi kiểm tra.",
      explanationVi,
      shouldAutoAdvance: false,
      shouldMarkMastered: false,
    };
  }

  const strippedInput = stripVietnameseClassifiers(normInput);
  const asciiInput = stripVietnameseDiacritics(strippedInput || normInput);
  const inputTokens = (strippedInput || normInput).split(" ").filter(Boolean);

  // 1. Exact check (with diacritics, allowing optional Vietnamese classifier like "con/cái/người/sự")
  for (const meaning of allAcceptedMeanings) {
    const normCand = normalizeVietnameseText(meaning);
    const strippedCand = stripVietnameseClassifiers(normCand);
    if (
      normInput === normCand ||
      strippedInput === normCand ||
      normInput === strippedCand ||
      (strippedInput && strippedInput === strippedCand)
    ) {
      return {
        verdict: "exact",
        score: 1,
        matchedMeaning: meaning,
        allAcceptedMeanings,
        feedbackVi: `Đúng hoàn toàn! "${item.word}" nghĩa là "${item.translationVi}".`,
        explanationVi,
        shouldAutoAdvance: true,
        shouldMarkMastered: false,
      };
    }
  }

  // 2. Partial check:
  //    a) Matched meaning when diacritics are omitted (typo / missing Vietnamese tone marks)
  //    b) Strong token overlap (>= 50% content tokens) or substantial substring (>= 50% length)
  for (const meaning of allAcceptedMeanings) {
    const normCand = normalizeVietnameseText(meaning);
    const strippedCand = stripVietnameseClassifiers(normCand);
    const asciiCand = stripVietnameseDiacritics(strippedCand || normCand);

    if (asciiInput.length >= 2 && asciiInput === asciiCand) {
      return {
        verdict: "partial",
        score: 0.5,
        matchedMeaning: meaning,
        allAcceptedMeanings,
        feedbackVi: `Đúng một phần (thiếu/sai dấu tiếng Việt). Nghĩa chuẩn là: "${item.translationVi}".`,
        explanationVi,
        shouldAutoAdvance: false,
        shouldMarkMastered: false,
      };
    }

    const candTokens = (strippedCand || normCand).split(" ").filter(Boolean);
    if (candTokens.length > 0 && inputTokens.length > 0) {
      const candSet = new Set(candTokens);
      const overlap = inputTokens.filter((t) => candSet.has(t)).length;
      const recallRatio = overlap / candTokens.length;
      const precisionRatio = overlap / inputTokens.length;

      if (overlap >= 1 && (recallRatio >= 0.5 || precisionRatio >= 0.6)) {
        return {
          verdict: "partial",
          score: 0.5,
          matchedMeaning: meaning,
          allAcceptedMeanings,
          feedbackVi: `Đúng một phần! Bạn đã nắm được ý chính; nghĩa đầy đủ là "${item.translationVi}".`,
          explanationVi,
          shouldAutoAdvance: false,
          shouldMarkMastered: false,
        };
      }
    }

    if (
      normCand.length >= 4 &&
      normInput.length >= 3 &&
      (normCand.includes(normInput) || normInput.includes(normCand))
    ) {
      const ratio =
        Math.min(normInput.length, normCand.length) /
        Math.max(normInput.length, normCand.length);
      if (ratio >= 0.45) {
        return {
          verdict: "partial",
          score: 0.5,
          matchedMeaning: meaning,
          allAcceptedMeanings,
          feedbackVi: `Đúng một phần! Nghĩa chuẩn đầy đủ là "${item.translationVi}".`,
          explanationVi,
          shouldAutoAdvance: false,
          shouldMarkMastered: false,
        };
      }
    }
  }

  // 3. Wrong
  return {
    verdict: "wrong",
    score: 0,
    allAcceptedMeanings,
    feedbackVi: `Chưa chính xác (bạn nhập: "${userInput.trim()}"). Đáp án đúng: "${item.translationVi}".`,
    explanationVi,
    shouldAutoAdvance: false,
    shouldMarkMastered: false,
  };
}

/**
 * Generates the next Smart Flashcard session:
 * - Never repeats words from `previousSessionIds` unnecessarily.
 * - Combines missed words + due SRS reviews + fresh unseen words.
 * - Escalates difficulty smoothly when the learner maintains high accuracy.
 * - Enforces a sane daily session cap aligned to `dailyGoalMinutes` so sessions
 *   never auto-launch infinitely past the user's daily learning target.
 */
export function generateNextFlashcardSession(
  options: SmartFlashcardSessionOptions
): SmartFlashcardSessionPlan {
  const {
    allItems,
    dueReviews,
    previousSessionIds,
    missedIds,
    masteredIds,
    language,
    levelCode,
    topic,
    difficulty = "all",
    partOfSpeech = "all",
    sessionSize = 8,
    previousAccuracyPercent = null,
    sessionsCompletedToday = 0,
    dailyGoalMinutes = 20,
    sessionNumber = 1,
  } = options;

  const safeSize = Math.max(4, Math.min(20, sessionSize));
  const dailySessionsCap = Math.max(2, Math.min(8, Math.ceil(dailyGoalMinutes / 5)));
  const remainingSessionsToday = Math.max(0, dailySessionsCap - sessionsCompletedToday);
  const dailyCapReached = remainingSessionsToday === 0;

  // Determine target difficulty escalation based on session progression & accuracy
  const tierOrder: VocabularyDifficultyTier[] = ["easy", "medium", "hard", "advanced"];
  let targetTierIndex = Math.min(3, Math.max(0, sessionNumber - 1));
  if (previousAccuracyPercent !== null) {
    if (previousAccuracyPercent >= 85) {
      targetTierIndex = Math.min(3, targetTierIndex + 1);
    } else if (previousAccuracyPercent < 60) {
      targetTierIndex = Math.max(0, targetTierIndex - 1);
    }
  }
  const targetDifficulty: VocabularyDifficultyTier =
    difficulty !== "all" ? difficulty : tierOrder[targetTierIndex];

  const prevSet = new Set(previousSessionIds);
  const masteredSet = new Set(masteredIds);
  const missedSet = new Set(missedIds);
  const dueByVocabId = new Map<string, VocabularyReview>();
  for (const rev of dueReviews) {
    if (rev.vocabulary?.languageCode === language || !rev.vocabulary) {
      dueByVocabId.set(rev.vocabularyId, rev);
    }
  }

  // Filter catalog cleanly by language, level, topic, difficulty, part of speech
  const eligibleItems = allItems.filter((item) => {
    if (item.languageCode !== language) return false;
    if (item.isPublished === false) return false;
    if (levelCode && levelCode !== "all" && item.levelCode !== levelCode) return false;
    if (topic && topic !== "all" && item.topic !== topic) return false;
    if (difficulty !== "all" && inferVocabularyDifficultyTier(item) !== difficulty) return false;
    if (
      partOfSpeech &&
      partOfSpeech !== "all" &&
      (item.partOfSpeech || "").toLowerCase() !== partOfSpeech.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const eligibleById = new Map(eligibleItems.map((i) => [i.id, i]));
  const selectedIds = new Set<string>();
  const cards: VocabularyReview[] = [];
  let missedCount = 0;
  let dueCount = 0;
  let newCount = 0;
  let excludedFromPreviousCount = 0;

  const toReviewCard = (item: VocabularyItem): VocabularyReview => {
    const existing = dueByVocabId.get(item.id);
    if (existing) {
      return { ...existing, vocabulary: item };
    }
    return {
      id: `smart_${sessionNumber}_${item.id}`,
      userId: "smart_session",
      vocabularyId: item.id,
      repetitionCount: 0,
      intervalDays: 1,
      easeFactor: 2.5,
      nextReviewAt: new Date().toISOString(),
      status: "new",
      vocabulary: item,
    };
  };

  // 1. Prioritize missed words NOT in just-finished session first (unless user had very few total words)
  const missedQuota = Math.max(1, Math.floor(safeSize * 0.3));
  for (const id of missedSet) {
    if (cards.length >= missedQuota) break;
    const item = eligibleById.get(id);
    if (!item || selectedIds.has(id)) continue;
    if (prevSet.has(id)) {
      excludedFromPreviousCount += 1;
      continue;
    }
    selectedIds.add(id);
    cards.push(toReviewCard(item));
    missedCount += 1;
  }

  // 2. Mix due SRS reviews (excluding previousSessionIds so next session always feels fresh)
  const dueQuota = Math.max(2, Math.floor(safeSize * 0.45));
  for (const rev of dueReviews) {
    if (dueCount >= dueQuota || cards.length >= safeSize) break;
    const item = eligibleById.get(rev.vocabularyId) ?? rev.vocabulary;
    if (!item || item.languageCode !== language || !eligibleById.has(item.id)) continue;
    if (selectedIds.has(item.id)) continue;
    if (prevSet.has(item.id)) {
      excludedFromPreviousCount += 1;
      continue;
    }
    selectedIds.add(item.id);
    cards.push({ ...rev, vocabulary: item });
    dueCount += 1;
  }

  // 3. Fill remaining slots with fresh unseen & non-mastered words ranked by proximity to targetDifficulty
  const freshCandidates = eligibleItems
    .filter((item) => {
      if (selectedIds.has(item.id)) return false;
      if (prevSet.has(item.id)) {
        excludedFromPreviousCount += 1;
        return false;
      }
      if (masteredSet.has(item.id)) return false;
      return true;
    })
    .sort((a, b) => {
      const tierA = DIFFICULTY_RANK[inferVocabularyDifficultyTier(a)];
      const tierB = DIFFICULTY_RANK[inferVocabularyDifficultyTier(b)];
      const distA = Math.abs(tierA - DIFFICULTY_RANK[targetDifficulty]);
      const distB = Math.abs(tierB - DIFFICULTY_RANK[targetDifficulty]);
      if (distA !== distB) return distA - distB;
      return a.id.localeCompare(b.id);
    });

  for (const item of freshCandidates) {
    if (cards.length >= safeSize) break;
    selectedIds.add(item.id);
    cards.push(toReviewCard(item));
    newCount += 1;
  }

  // 4. Only if the filtered pool is tiny (< safeSize), carefully backfill missed words (not mastered)
  if (cards.length < safeSize) {
    for (const id of missedSet) {
      if (cards.length >= safeSize) break;
      const item = eligibleById.get(id);
      if (!item || selectedIds.has(id)) continue;
      selectedIds.add(id);
      cards.push(toReviewCard(item));
      missedCount += 1;
    }
  }

  // Order session cards cleanly from easier -> harder so learner builds momentum within the session
  cards.sort((a, b) => {
    const rankA = a.vocabulary ? DIFFICULTY_RANK[inferVocabularyDifficultyTier(a.vocabulary)] : 1;
    const rankB = b.vocabulary ? DIFFICULTY_RANK[inferVocabularyDifficultyTier(b.vocabulary)] : 1;
    return rankA - rankB;
  });

  return {
    cards,
    composition: {
      missedCount,
      dueCount,
      newCount,
    },
    targetDifficulty,
    targetDifficultyLabelVi: DIFFICULTY_LABEL_VI[targetDifficulty],
    dailySessionsCap,
    remainingSessionsToday,
    dailyCapReached,
    excludedFromPreviousCount,
  };
}
