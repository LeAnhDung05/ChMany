"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import type {
  ReviewRating,
  VocabularyDifficultyTier,
  VocabularyItem,
  VocabularyReview,
} from "@/types";
import { computeVocabularyInventoryStats } from "@/lib/vocabulary/vocab-quality-validator";
import {
  evaluateVietnameseMeaning,
  generateNextFlashcardSession,
  type MeaningGradeResult,
} from "@/services/srs/smart-flashcard-engine";
import { prefetchSpeech } from "@/lib/speech";
import { isUserPro } from "@/lib/subscription";
import {
  getChineseScriptForFramework,
  resolveVocabularyRouteSelection,
  type ChineseVocabularyFramework,
} from "@/lib/vocabulary-routing";
import {
  computeVocabularyOverviewMetrics,
  filterDictionaryItems,
  getSrsIntervalPreviews,
  getVocabularyDisplayWord,
  getVocabularyLevelOptions,
  type DictionaryCollectionFilter,
} from "@/lib/vocabulary/srs-selectors";

export type FlashcardStudyMode =
  | "word_to_meaning"
  | "meaning_to_word"
  | "fill_in_blank"
  | "audio_to_word";

export interface SrsSessionOutcome {
  exact: number;
  partial: number;
  wrong: number;
  reviewed: number;
  missedItems: VocabularyItem[];
}

export interface FillCheckFeedback {
  isChecked: boolean;
  isCorrect: boolean;
  message: string;
  guidance: string;
}

export function useVocabularySrs() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();

  const initialTab = searchParams.get("tab") === "dictionary" ? "dictionary" : "srs";
  const [activeTab, setActiveTab] = useState<"srs" | "dictionary">(initialTab);

  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [srsQueue, setSrsQueue] = useState<VocabularyReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Catalog & Dictionary filters
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<VocabularyDifficultyTier | "all">("all");
  const [selectedPos, setSelectedPos] = useState<string>("all");
  const [collectionFilter, setCollectionFilter] = useState<DictionaryCollectionFilter>("all");
  const [chineseScript, setChineseScriptState] = useState<"simplified" | "traditional">(
    user?.preferredChineseScript === "traditional" ? "traditional" : "simplified"
  );
  const manualScriptOverrideRef = useRef(false);
  const [selectedFramework, setSelectedFramework] = useState<string>("hsk_3_0");
  const [selectedLevelCode, setSelectedLevelCode] = useState("");
  const [flashcardMode, setFlashcardMode] = useState<FlashcardStudyMode>("word_to_meaning");

  const setChineseScript = useCallback((script: "simplified" | "traditional") => {
    manualScriptOverrideRef.current = true;
    setChineseScriptState(script);
  }, []);

  // Smart Flashcard 3-tier meaning recall, auto-advance & multi-session state
  const [meaningInput, setMeaningInput] = useState("");
  const [meaningHintStage, setMeaningHintStage] = useState(0);
  const [meaningGrade, setMeaningGrade] = useState<MeaningGradeResult | null>(null);
  const [autoAdvanceEnabled, setAutoAdvanceEnabled] = useState(true);
  const [autoAdvancePending, setAutoAdvancePending] = useState(false);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [sessionNumber, setSessionNumber] = useState(1);
  const [sessionsCompletedToday, setSessionsCompletedToday] = useState(0);
  const [previousSessionIds, setPreviousSessionIds] = useState<string[]>([]);
  const [missedVocabIds, setMissedVocabIds] = useState<string[]>([]);
  const [dueReviewsSnapshot, setDueReviewsSnapshot] = useState<VocabularyReview[]>([]);
  const [sessionOutcome, setSessionOutcome] = useState<SrsSessionOutcome>({
    exact: 0,
    partial: 0,
    wrong: 0,
    reviewed: 0,
    missedItems: [],
  });

  // Fill-in-the-blank state
  const [fillInput, setFillInput] = useState("");
  const [hintStage, setHintStage] = useState(0);
  const [checkFeedback, setCheckFeedback] = useState<FillCheckFeedback | null>(null);

  // Dictionary interactive state
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [selectedDetailItem, setSelectedDetailItem] = useState<VocabularyItem | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(36);

  // Bookmarks, mastery & persistence status
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [srsStatus, setSrsStatus] = useState<PersistenceStatusInfo>({ state: "idle" });
  const [isRecordingReview, setIsRecordingReview] = useState(false);
  const srsSessionNonceRef = useRef<string>(`srs_${Date.now()}`);

  const hasPro = isUserPro(user);

  // Sync preferred Chinese script from profile unless user manually toggled it or TOCFL forces traditional
  useEffect(() => {
    if (
      !manualScriptOverrideRef.current &&
      user?.preferredChineseScript &&
      selectedFramework !== "tocfl"
    ) {
      setChineseScriptState(user.preferredChineseScript);
    }
  }, [user?.preferredChineseScript, selectedFramework]);

  // Debounce dictionary search input so typing doesn't spam catalog API
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  // Hydrate framework, level, script, and optional tab from URL params
  useEffect(() => {
    const selection = resolveVocabularyRouteSelection(
      activeLanguage,
      searchParams.get("track"),
      searchParams.get("level")
    );
    setSelectedFramework(selection.frameworkId);
    setSelectedLevelCode(selection.levelCode);
    setSelectedTopic("all");
    setSelectedDifficulty("all");
    setSelectedPos("all");
    setCollectionFilter("all");
    setVisibleLimit(36);
    if (activeLanguage === "zh") {
      manualScriptOverrideRef.current = false;
      setChineseScriptState(
        getChineseScriptForFramework(selection.frameworkId as ChineseVocabularyFramework)
      );
    }
    if (searchParams.get("tab") === "dictionary") {
      setActiveTab("dictionary");
    } else if (searchParams.get("tab") === "srs") {
      setActiveTab("srs");
    }
  }, [activeLanguage, searchParams]);

  // Load vocabulary catalog, SRS queue & bookmarks
  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      setItems([]);
      setSrsQueue([]);
      try {
        const frameworkId = activeLanguage === "de" ? "cefr" : selectedFramework;
        const vocabPromise = browserCatalogClient.getVocabulary({
          language: activeLanguage,
          frameworkId,
          level: selectedLevelCode || undefined,
        });

        let allVocab: VocabularyItem[] = [];
        let queue: VocabularyReview[] = [];
        if (user) {
          const [fetchedVocab, fetchedQueue, bookmarks] = await Promise.all([
            vocabPromise,
            browserLearningClient.getSrsQueue(
              activeLanguage,
              frameworkId,
              selectedLevelCode || undefined
            ),
            browserLearningClient.getVocabularyBookmarks(activeLanguage).catch(() => []),
          ]);
          allVocab = fetchedVocab;
          queue = fetchedQueue;
          if (isCurrent) {
            setBookmarkedIds(
              new Set(bookmarks.filter((b) => b.isBookmarked).map((b) => b.vocabularyId))
            );
            setMasteredIds(
              new Set(bookmarks.filter((b) => b.isMastered).map((b) => b.vocabularyId))
            );
          }
        } else {
          allVocab = await vocabPromise;
          // Guest demo cards from real catalog so visitors can try SRS immediately
          queue = allVocab.slice(0, 8).map((vocab) => ({
            id: `guest_rev_${vocab.id}`,
            userId: "guest",
            vocabularyId: vocab.id,
            repetitionCount: 0,
            intervalDays: 1,
            easeFactor: 2.5,
            nextReviewAt: new Date().toISOString(),
            lastReviewedAt: new Date().toISOString(),
            status: "new" as const,
            vocabulary: vocab,
          }));
        }

        if (!isCurrent) return;
        srsSessionNonceRef.current = `srs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        setItems(allVocab);
        setDueReviewsSnapshot(queue);
        setSrsQueue(queue);
        setCurrentIndex(0);
        setIsFlipped(false);
        setMeaningInput("");
        setMeaningHintStage(0);
        setMeaningGrade(null);
        setFillInput("");
        setHintStage(0);
        setCheckFeedback(null);
        setSessionOutcome({ exact: 0, partial: 0, wrong: 0, reviewed: 0, missedItems: [] });
      } catch (err) {
        if (!isCurrent) return;
        setItems([]);
        setSrsQueue([]);
        setLoadError(
          err instanceof Error
            ? err.message
            : "Không thể tải dữ liệu từ vựng. Vui lòng thử tải lại trang."
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [user, activeLanguage, selectedFramework, selectedLevelCode, reloadNonce]);

  const currentReview = srsQueue[currentIndex];

  // Pre-warm audio for active & next flashcard
  useEffect(() => {
    if (!currentReview?.vocabulary) return;
    const variant =
      activeLanguage === "zh" && chineseScript === "traditional" ? "taiwan" : "standard";

    const currentWord = getVocabularyDisplayWord(
      currentReview.vocabulary,
      activeLanguage,
      chineseScript
    );
    if (currentWord) {
      prefetchSpeech(currentWord, activeLanguage, { variant });
    }

    const nextVocab = srsQueue[currentIndex + 1]?.vocabulary;
    const nextWord = getVocabularyDisplayWord(nextVocab, activeLanguage, chineseScript);
    if (!nextWord) return;
    const timer = window.setTimeout(() => {
      prefetchSpeech(nextWord, activeLanguage, { variant });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [activeLanguage, chineseScript, currentIndex, currentReview, srsQueue]);

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setAutoAdvancePending(false);
  }, []);

  useEffect(() => {
    return () => clearAutoAdvanceTimer();
  }, [clearAutoAdvanceTimer]);

  const toggleBookmark = useCallback(
    async (id: string, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      const nextValue = !bookmarkedIds.has(id);
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (nextValue) next.add(id);
        else next.delete(id);
        return next;
      });
      if (!user) return;
      try {
        await browserLearningClient.toggleVocabularyBookmark(id, { isBookmarked: nextValue });
      } catch (err) {
        setBookmarkedIds((prev) => {
          const revert = new Set(prev);
          if (nextValue) revert.delete(id);
          else revert.add(id);
          return revert;
        });
        setSrsStatus(classifyPersistenceError(err));
      }
    },
    [bookmarkedIds, user]
  );

  const toggleMastered = useCallback(
    async (id: string, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      const nextValue = !masteredIds.has(id);
      setMasteredIds((prev) => {
        const next = new Set(prev);
        if (nextValue) next.add(id);
        else next.delete(id);
        return next;
      });
      if (!user) return;
      try {
        await browserLearningClient.toggleVocabularyBookmark(id, { isMastered: nextValue });
      } catch (err) {
        setMasteredIds((prev) => {
          const revert = new Set(prev);
          if (nextValue) revert.delete(id);
          else revert.add(id);
          return revert;
        });
        setSrsStatus(classifyPersistenceError(err));
      }
    },
    [masteredIds, user]
  );

  const handleRate = useCallback(
    async (rating: ReviewRating) => {
      clearAutoAdvanceTimer();
      if (!currentReview || isRecordingReview) return;

      if (rating === "again" && currentReview.vocabulary) {
        useMistakeNotebookStore.getState().recordMistake({
          languageCode: activeLanguage,
          prompt: `Ôn thẻ SRS: "${currentReview.vocabulary.translationVi}"`,
          correctAnswer: currentReview.vocabulary.word,
          explanationVi: currentReview.vocabulary.exampleSentence || undefined,
          source: "srs",
        });
      }

      if (user) {
        setIsRecordingReview(true);
        setSrsStatus({ state: "saving", message: "Đang lưu tiến độ ôn tập SRS..." });
        try {
          await browserLearningClient.recordSrsReview(
            currentReview.vocabularyId,
            rating,
            `${srsSessionNonceRef.current}:${currentReview.vocabularyId}:${currentIndex}:${currentReview.repetitionCount}:${rating}`
          );
          setSrsStatus({
            state: "saved",
            message: "Đã lưu lịch sử SRS và cộng +5 XP lên máy chủ.",
            updatedAt: new Date().toISOString(),
          });
        } catch (err) {
          setSrsStatus(classifyPersistenceError(err));
          setIsRecordingReview(false);
          return;
        } finally {
          setIsRecordingReview(false);
        }
      }

      if (rating === "again" && currentReview.vocabulary) {
        const vocabItem = currentReview.vocabulary;
        setMissedVocabIds((prev) =>
          prev.includes(vocabItem.id) ? prev : [...prev, vocabItem.id]
        );
        setSessionOutcome((prev) => ({
          ...prev,
          reviewed: prev.reviewed + 1,
          wrong: prev.wrong + (meaningGrade ? 0 : 1),
          missedItems: prev.missedItems.some((m) => m.id === vocabItem.id)
            ? prev.missedItems
            : [...prev.missedItems, vocabItem],
        }));
      } else {
        setSessionOutcome((prev) => ({
          ...prev,
          reviewed: prev.reviewed + 1,
        }));
      }

      setIsFlipped(false);
      setFillInput("");
      setHintStage(0);
      setCheckFeedback(null);
      setMeaningInput("");
      setMeaningHintStage(0);
      setMeaningGrade(null);

      if (currentIndex + 1 < srsQueue.length) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setPreviousSessionIds(srsQueue.map((card) => card.vocabularyId));
        setSessionsCompletedToday((prev) => prev + 1);
        setCurrentIndex(srsQueue.length);
      }
    },
    [
      activeLanguage,
      clearAutoAdvanceTimer,
      currentIndex,
      currentReview,
      isRecordingReview,
      meaningGrade,
      srsQueue,
      user,
    ]
  );

  const handleRequestMeaningHint = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setMeaningHintStage((prev) => Math.min(prev + 1, 2));
  }, []);

  const handleCheckMeaning = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!currentReview?.vocabulary) return;
      clearAutoAdvanceTimer();

      const vocab = currentReview.vocabulary;
      const grade = evaluateVietnameseMeaning(meaningInput, vocab);
      setMeaningGrade(grade);

      if (grade.verdict === "exact") {
        setSessionOutcome((prev) => ({ ...prev, exact: prev.exact + 1 }));
        if (autoAdvanceEnabled) {
          setAutoAdvancePending(true);
          autoAdvanceTimerRef.current = setTimeout(() => {
            setAutoAdvancePending(false);
            void handleRate("good");
          }, 1200);
        }
      } else if (grade.verdict === "partial") {
        setSessionOutcome((prev) => ({ ...prev, partial: prev.partial + 1 }));
      } else {
        setSessionOutcome((prev) => ({
          ...prev,
          wrong: prev.wrong + 1,
          missedItems: prev.missedItems.some((m) => m.id === vocab.id)
            ? prev.missedItems
            : [...prev.missedItems, vocab],
        }));
        setMissedVocabIds((prev) => (prev.includes(vocab.id) ? prev : [...prev, vocab.id]));
        if (meaningHintStage === 0) {
          setMeaningHintStage(1);
        }
      }
    },
    [autoAdvanceEnabled, clearAutoAdvanceTimer, currentReview, handleRate, meaningHintStage, meaningInput]
  );

  const handleRetryMeaning = useCallback(() => {
    clearAutoAdvanceTimer();
    setMeaningInput("");
    setMeaningGrade(null);
  }, [clearAutoAdvanceTimer]);

  const handleNextCardAfterCorrect = useCallback(() => {
    void handleRate("good");
  }, [handleRate]);

  const handleRequestHint = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setHintStage((prev) => (prev === 0 ? 1 : prev === 1 ? 2 : prev));
  }, []);

  const handleCheckFillIn = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!currentReview?.vocabulary) return;
      const targetWord = currentReview.vocabulary.word.trim();
      const cleanTarget = targetWord.toLowerCase().replace(/^(der|die|das)\s+/i, "").trim();
      const cleanInput = fillInput.toLowerCase().replace(/^(der|die|das)\s+/i, "").trim();

      const isMatch = cleanInput === cleanTarget || cleanInput === targetWord.toLowerCase();

      if (isMatch) {
        setCheckFeedback({
          isChecked: true,
          isCorrect: true,
          message: `Chính xác! Từ chuẩn là: "${targetWord}".`,
          guidance: currentReview.vocabulary.exampleSentence
            ? `Ngữ cảnh: "${currentReview.vocabulary.exampleSentence}" (${currentReview.vocabulary.exampleTranslationVi || ""})`
            : `Nghĩa: "${currentReview.vocabulary.translationVi}". Bạn đã ghi nhớ từ này rất vững!`,
        });
      } else {
        const guidance =
          activeLanguage === "de"
            ? `${
                currentReview.vocabulary.deArticle
                  ? `Mạo từ: "${currentReview.vocabulary.deArticle}". `
                  : ""
              }Lưu ý cấu trúc âm tiết, đuôi từ hoặc biến âm Umlaut. Hãy gõ lại một lần nữa để ghi nhớ sâu!`
            : `Phiên âm: "${currentReview.vocabulary.pronunciation || ""}". Hãy chú ý thanh điệu và số nét chữ Hán.`;

        setCheckFeedback({
          isChecked: true,
          isCorrect: false,
          message: `Chưa chính xác (Bạn đã nhập: "${fillInput || "(trống)"}").`,
          guidance,
        });
      }
    },
    [activeLanguage, currentReview, fillInput]
  );

  const toggleRevealMeaning = useCallback((id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const topics = useMemo(
    () => Array.from(new Set(items.map((i) => i.topic).filter(Boolean) as string[])).sort(),
    [items]
  );

  const posList = useMemo(
    () => Array.from(new Set(items.map((i) => i.partOfSpeech).filter(Boolean) as string[])).sort(),
    [items]
  );

  const inventoryStats = useMemo(() => computeVocabularyInventoryStats(items), [items]);

  const filteredItems = useMemo(() => {
    const base = filterDictionaryItems(items, {
      topic: selectedTopic,
      difficulty: selectedDifficulty,
      partOfSpeech: selectedPos,
      collectionFilter,
      bookmarkedIds,
      masteredIds,
    });
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        Boolean(item.lemma?.toLowerCase().includes(q)) ||
        item.translationVi.toLowerCase().includes(q) ||
        Boolean(item.zhPinyin?.toLowerCase().includes(q)) ||
        Boolean(item.zhTraditional?.includes(debouncedSearch.trim())) ||
        Boolean(item.zhSimplified?.includes(debouncedSearch.trim()))
    );
  }, [
    items,
    debouncedSearch,
    selectedTopic,
    selectedDifficulty,
    selectedPos,
    collectionFilter,
    bookmarkedIds,
    masteredIds,
  ]);

  const levelOptions = useMemo(
    () => getVocabularyLevelOptions(activeLanguage, selectedFramework),
    [activeLanguage, selectedFramework]
  );

  const overviewMetrics = useMemo(
    () =>
      computeVocabularyOverviewMetrics({
        items,
        srsQueue,
        currentIndex,
        bookmarkedIds,
        masteredIds,
      }),
    [items, srsQueue, currentIndex, bookmarkedIds, masteredIds]
  );

  const intervalPreviews = useMemo(
    () => getSrsIntervalPreviews(currentReview),
    [currentReview]
  );

  const sessionAccuracyPercent = useMemo(() => {
    const gradedTotal = sessionOutcome.exact + sessionOutcome.partial + sessionOutcome.wrong;
    if (gradedTotal === 0) return null;
    return Math.round(((sessionOutcome.exact + sessionOutcome.partial * 0.5) / gradedTotal) * 100);
  }, [sessionOutcome]);

  const nextSessionPlan = useMemo(
    () =>
      generateNextFlashcardSession({
        allItems: items,
        dueReviews: dueReviewsSnapshot,
        previousSessionIds,
        missedIds: missedVocabIds,
        masteredIds: Array.from(masteredIds),
        language: activeLanguage,
        levelCode: selectedLevelCode || "all",
        topic: selectedTopic,
        difficulty: selectedDifficulty,
        partOfSpeech: selectedPos,
        sessionSize: 8,
        previousAccuracyPercent: sessionAccuracyPercent,
        sessionsCompletedToday,
        dailyGoalMinutes: 20,
        sessionNumber: sessionNumber + 1,
      }),
    [
      items,
      dueReviewsSnapshot,
      previousSessionIds,
      missedVocabIds,
      masteredIds,
      activeLanguage,
      selectedLevelCode,
      selectedTopic,
      selectedDifficulty,
      selectedPos,
      sessionAccuracyPercent,
      sessionsCompletedToday,
      sessionNumber,
    ]
  );

  const handleStartNextSmartSession = useCallback(() => {
    if (nextSessionPlan.dailyCapReached || nextSessionPlan.cards.length === 0) return;
    clearAutoAdvanceTimer();
    srsSessionNonceRef.current = `srs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setSessionNumber((prev) => prev + 1);
    setSrsQueue(nextSessionPlan.cards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setMeaningInput("");
    setMeaningHintStage(0);
    setMeaningGrade(null);
    setFillInput("");
    setHintStage(0);
    setCheckFeedback(null);
    setSessionOutcome({ exact: 0, partial: 0, wrong: 0, reviewed: 0, missedItems: [] });
  }, [clearAutoAdvanceTimer, nextSessionPlan]);

  const handleReviewMissedNow = useCallback(() => {
    if (sessionOutcome.missedItems.length === 0) return;
    clearAutoAdvanceTimer();
    const missedCards: VocabularyReview[] = sessionOutcome.missedItems.map((vocab) => ({
      id: `retry_missed_${Date.now()}_${vocab.id}`,
      userId: user?.id || "guest",
      vocabularyId: vocab.id,
      repetitionCount: 0,
      intervalDays: 1,
      easeFactor: 2.3,
      nextReviewAt: new Date().toISOString(),
      status: "learning",
      vocabulary: vocab,
    }));
    srsSessionNonceRef.current = `srs_missed_${Date.now()}`;
    setSrsQueue(missedCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setMeaningInput("");
    setMeaningHintStage(0);
    setMeaningGrade(null);
    setFillInput("");
    setHintStage(0);
    setCheckFeedback(null);
    setSessionOutcome({ exact: 0, partial: 0, wrong: 0, reviewed: 0, missedItems: [] });
  }, [clearAutoAdvanceTimer, sessionOutcome.missedItems, user?.id]);

  const handleReplayCurrentList = useCallback(() => {
    clearAutoAdvanceTimer();
    setCurrentIndex(0);
    setIsFlipped(false);
    setMeaningInput("");
    setMeaningHintStage(0);
    setMeaningGrade(null);
    setFillInput("");
    setHintStage(0);
    setCheckFeedback(null);
  }, [clearAutoAdvanceTimer]);

  const handleSelectFramework = useCallback((framework: ChineseVocabularyFramework) => {
    setSelectedFramework(framework);
    setSelectedLevelCode("");
    setVisibleLimit(36);
    manualScriptOverrideRef.current = false;
    setChineseScriptState(getChineseScriptForFramework(framework));
  }, []);

  const handleSelectLevel = useCallback((level: string) => {
    setSelectedLevelCode(level);
    setVisibleLimit(36);
  }, []);

  const retryLoad = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return {
    user,
    hasPro,
    activeLanguage,
    setActiveLanguage,
    activeTab,
    setActiveTab,
    // Catalog & loading
    items,
    srsQueue,
    currentIndex,
    currentReview,
    isLoading,
    loadError,
    retryLoad,
    // Selectors & overview
    levelOptions,
    overviewMetrics,
    intervalPreviews,
    inventoryStats,
    topics,
    posList,
    filteredItems,
    // Language / Framework / Script
    selectedFramework,
    handleSelectFramework,
    selectedLevelCode,
    handleSelectLevel,
    chineseScript,
    setChineseScript,
    // SRS Flashcard state
    flashcardMode,
    setFlashcardMode,
    isFlipped,
    setIsFlipped,
    meaningInput,
    setMeaningInput,
    meaningHintStage,
    meaningGrade,
    autoAdvanceEnabled,
    setAutoAdvanceEnabled,
    autoAdvancePending,
    clearAutoAdvanceTimer,
    sessionNumber,
    sessionsCompletedToday,
    missedVocabIds,
    sessionOutcome,
    nextSessionPlan,
    srsStatus,
    isRecordingReview,
    // Fill-in-blank
    fillInput,
    setFillInput,
    hintStage,
    checkFeedback,
    setCheckFeedback,
    // SRS actions
    handleRate,
    handleRequestMeaningHint,
    handleCheckMeaning,
    handleRetryMeaning,
    handleNextCardAfterCorrect,
    handleRequestHint,
    handleCheckFillIn,
    handleStartNextSmartSession,
    handleReviewMissedNow,
    handleReplayCurrentList,
    // Dictionary filters & actions
    searchTerm,
    setSearchTerm,
    selectedTopic,
    setSelectedTopic,
    selectedDifficulty,
    setSelectedDifficulty,
    selectedPos,
    setSelectedPos,
    collectionFilter,
    setCollectionFilter,
    hideMeanings,
    setHideMeanings,
    revealedIds,
    toggleRevealMeaning,
    visibleLimit,
    setVisibleLimit,
    selectedDetailItem,
    setSelectedDetailItem,
    bookmarkedIds,
    masteredIds,
    toggleBookmark,
    toggleMastered,
  };
}
