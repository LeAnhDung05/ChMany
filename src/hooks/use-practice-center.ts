"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  PRACTICE_MODES,
  evaluatePracticeAnswer,
  type GeneratedPracticeItem,
  type PracticeExerciseMode,
  type PracticeSkillFilter,
} from "@/lib/practice/practice-types";
import {
  buildSessionSummaryStats,
  computePracticeAnalytics,
  filterPracticeModes,
  getPracticeLevelOptions,
  isValidPracticeMode,
  isValidPracticeSkillFilter,
  type PracticeHistoryRow,
  type PracticeResultEntry,
  type PracticeStatusFilter,
} from "@/lib/practice/practice-selectors";
import type { VocabularyDifficultyTier } from "@/types";

export interface PracticeTopicCount {
  topic: string;
  count: number;
}

export function usePracticeCenter() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();

  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [selectedSkill, setSelectedSkill] = useState<PracticeSkillFilter>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<VocabularyDifficultyTier | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PracticeStatusFilter>("all");
  const [selectedMode, setSelectedMode] = useState<PracticeExerciseMode>("mixed");
  const [questionCount, setQuestionCount] = useState<number>(10);

  // Active session runner state
  const [phase, setPhase] = useState<"setup" | "running" | "summary">("setup");
  const [questions, setQuestions] = useState<GeneratedPracticeItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [textAnswer, setTextAnswer] = useState("");
  const [submittedAnswer, setSubmittedAnswer] = useState<string | null>(null);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(null);
  const [resultsLog, setResultsLog] = useState<PracticeResultEntry[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const sessionIdRef = useRef<string>("");

  // Remote topics, history & persistence feedback
  const [history, setHistory] = useState<PracticeHistoryRow[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [availableTopics, setAvailableTopics] = useState<PracticeTopicCount[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [startingSession, setStartingSession] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [savingResult, setSavingResult] = useState(false);
  const [savedXpMessage, setSavedXpMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const isGerman = activeLanguage === "de";
  const levelOptions = useMemo(() => getPracticeLevelOptions(activeLanguage), [activeLanguage]);

  // Reset filters cleanly on language switch, hydrating optional URL params
  useEffect(() => {
    const querySkill = searchParams.get("skill");
    const queryMode = searchParams.get("mode");
    const queryTopic = searchParams.get("topic");
    const queryLevel = searchParams.get("level");

    const validLevels = new Set(getPracticeLevelOptions(activeLanguage).map((o) => o.value));
    setSelectedLevel(queryLevel && validLevels.has(queryLevel) ? queryLevel : "all");
    setSelectedTopic(queryTopic?.trim() ? queryTopic.trim() : "all");
    setSelectedSkill(isValidPracticeSkillFilter(querySkill) ? querySkill : "all");
    setSelectedMode(isValidPracticeMode(queryMode) ? queryMode : "mixed");
    setSelectedDifficulty("all");
    setStatusFilter("all");
    setStartError(null);
    setPhase("setup");
  }, [activeLanguage, searchParams]);

  // Fetch available topics for current language + level
  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingTopics(true);
    const params = new URLSearchParams({
      lang: activeLanguage,
      level: selectedLevel,
    });

    fetch(`/api/practice/generate?${params.toString()}`, {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { topics?: PracticeTopicCount[] } | null) => {
        if (json?.topics) {
          setAvailableTopics(json.topics);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingTopics(false);
        }
      });

    return () => controller.abort();
  }, [activeLanguage, selectedLevel]);

  // Load user's real practice history for current language
  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      setHistoryError(null);
      setIsLoadingHistory(false);
      return;
    }

    setIsLoadingHistory(true);
    setHistoryError(null);
    try {
      const res = await fetch(`/api/practice/sessions?language=${activeLanguage}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setHistoryError("Không thể tải lịch sử luyện tập lúc này.");
        return;
      }
      const json = (await res.json()) as { sessions?: PracticeHistoryRow[] };
      setHistory(json.sessions ?? []);
    } catch {
      setHistoryError("Lỗi kết nối khi tải lịch sử luyện tập.");
    } finally {
      setIsLoadingHistory(false);
    }
  }, [user, activeLanguage]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  // Live timer while running
  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      setElapsedSeconds((sec) => sec + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const analytics = useMemo(() => computePracticeAnalytics(history), [history]);

  const filteredModes = useMemo(
    () =>
      filterPracticeModes(PRACTICE_MODES, {
        selectedSkill,
        statusFilter,
        completedModeSet: analytics.completedModeSet,
        weakModeSet: analytics.weakModeSet,
      }),
    [selectedSkill, statusFilter, analytics.completedModeSet, analytics.weakModeSet]
  );

  const startSession = useCallback(
    async (override?: {
      topic?: string;
      mode?: PracticeExerciseMode;
      skill?: PracticeSkillFilter;
      prioritizeWeak?: boolean;
    }) => {
      if (startingSession) return;

      const activeTopic = override?.topic ?? selectedTopic;
      const activeMode = override?.mode ?? selectedMode;
      const activeSkill = override?.skill ?? selectedSkill;

      if (override?.topic !== undefined) setSelectedTopic(override.topic);
      if (override?.mode !== undefined) setSelectedMode(override.mode);
      if (override?.skill !== undefined) setSelectedSkill(override.skill);

      setStartingSession(true);
      setStartError(null);
      try {
        const res = await fetch("/api/practice/generate", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: activeLanguage,
            levelCode: selectedLevel,
            mode: activeMode,
            count: questionCount,
            topic: activeTopic,
            skill: activeSkill,
            difficulty: selectedDifficulty,
            prioritizeTopics:
              override?.prioritizeWeak || statusFilter === "review"
                ? analytics.weakTopics
                : [],
          }),
        });
        const json = (await res.json().catch(() => ({}))) as {
          items?: GeneratedPracticeItem[];
          error?: string;
        };

        if (!res.ok) {
          setStartError(json.error || "Không thể tạo bộ đề luyện tập lúc này.");
          return;
        }

        const generated = json.items ?? [];
        if (generated.length === 0) {
          setStartError("Không tìm thấy bài tập phù hợp với bộ lọc hiện tại.");
          return;
        }

        sessionIdRef.current = `prac_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        setQuestions(generated);
        setCurrentIndex(0);
        setResultsLog([]);
        setTextAnswer("");
        setSubmittedAnswer(null);
        setIsCurrentCorrect(null);
        setElapsedSeconds(0);
        setSavedXpMessage(null);
        setSaveError(null);
        setPhase("running");
      } catch {
        setStartError("Lỗi kết nối máy chủ khi tạo bộ đề luyện tập.");
      } finally {
        setStartingSession(false);
      }
    },
    [
      startingSession,
      selectedTopic,
      selectedMode,
      selectedSkill,
      activeLanguage,
      selectedLevel,
      questionCount,
      selectedDifficulty,
      statusFilter,
      analytics.weakTopics,
    ]
  );

  const startMissedRetrySession = useCallback((missedItems: GeneratedPracticeItem[]) => {
    if (missedItems.length === 0) return;
    sessionIdRef.current = `prac_retry_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setQuestions(missedItems);
    setCurrentIndex(0);
    setResultsLog([]);
    setTextAnswer("");
    setSubmittedAnswer(null);
    setIsCurrentCorrect(null);
    setElapsedSeconds(0);
    setSavedXpMessage(null);
    setSaveError(null);
    setPhase("running");
  }, []);

  const currentQuestion = questions[currentIndex] ?? null;

  const submitAnswer = useCallback(
    (rawAns: string) => {
      if (!currentQuestion || submittedAnswer !== null) return;
      const isRight = evaluatePracticeAnswer(currentQuestion, rawAns);
      setSubmittedAnswer(rawAns);
      setIsCurrentCorrect(isRight);
      if (!isRight) {
        useMistakeNotebookStore.getState().recordMistake({
          languageCode: activeLanguage,
          prompt: currentQuestion.promptVi,
          correctAnswer: currentQuestion.correctAnswer,
          userWrongAnswer: rawAns,
          explanationVi: currentQuestion.explanationVi,
          source: "practice",
        });
      }
      setResultsLog((prev) => [
        ...prev,
        { item: currentQuestion, userAnswer: rawAns, isCorrect: isRight },
      ]);
    },
    [activeLanguage, currentQuestion, submittedAnswer]
  );

  const finishAndSaveSession = useCallback(
    async (finalLog: PracticeResultEntry[]) => {
      setPhase("summary");
      if (!user || finalLog.length === 0) return;

      setSavingResult(true);
      setSaveError(null);
      try {
        const stats = buildSessionSummaryStats(finalLog);
        const modeMeta = PRACTICE_MODES.find((m) => m.id === selectedMode);

        const res = await fetch("/api/practice/sessions", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: sessionIdRef.current,
            languageCode: activeLanguage,
            frameworkId: isGerman ? "cefr" : "hsk_legacy",
            levelCode: selectedLevel === "all" ? (isGerman ? "A1" : "HSK 1") : selectedLevel,
            skill: modeMeta?.skill || "mixed",
            exerciseMode: selectedMode,
            totalQuestions: stats.totalCount,
            correctCount: stats.correctCount,
            durationSeconds: elapsedSeconds,
            weakTopics: stats.weakTopics,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { session?: { xpAwarded?: number } };
          setSavedXpMessage(
            `Đã lưu kết quả luyện tập lên tài khoản và cộng +${json.session?.xpAwarded ?? 10} XP!`
          );
          void loadHistory();
        } else {
          setSaveError("Không thể đồng bộ kết quả lên máy chủ lúc này.");
        }
      } catch {
        setSaveError("Lỗi kết nối khi lưu kết quả phiên luyện tập.");
      } finally {
        setSavingResult(false);
      }
    },
    [user, selectedMode, activeLanguage, isGerman, selectedLevel, elapsedSeconds, loadHistory]
  );

  const handleNextQuestion = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((idx) => idx + 1);
      setTextAnswer("");
      setSubmittedAnswer(null);
      setIsCurrentCorrect(null);
    } else {
      void finishAndSaveSession(resultsLog);
    }
  }, [currentIndex, questions.length, finishAndSaveSession, resultsLog]);

  const summaryStats = useMemo(() => buildSessionSummaryStats(resultsLog), [resultsLog]);

  return {
    user,
    activeLanguage,
    setActiveLanguage,
    isGerman,
    levelOptions,
    // Filters
    selectedLevel,
    setSelectedLevel,
    selectedTopic,
    setSelectedTopic,
    selectedSkill,
    setSelectedSkill,
    selectedDifficulty,
    setSelectedDifficulty,
    statusFilter,
    setStatusFilter,
    selectedMode,
    setSelectedMode,
    questionCount,
    setQuestionCount,
    // Data & Analytics
    availableTopics,
    isLoadingTopics,
    history,
    isLoadingHistory,
    historyError,
    reloadHistory: loadHistory,
    analytics,
    filteredModes,
    // Session Runner
    phase,
    setPhase,
    questions,
    currentIndex,
    currentQuestion,
    textAnswer,
    setTextAnswer,
    submittedAnswer,
    isCurrentCorrect,
    resultsLog,
    summaryStats,
    elapsedSeconds,
    startingSession,
    startError,
    savingResult,
    savedXpMessage,
    saveError,
    // Actions
    startSession,
    startMissedRetrySession,
    submitAnswer,
    handleNextQuestion,
  };
}
