"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  PRACTICE_MODES,
  evaluatePracticeAnswer,
  type PracticeExerciseMode,
  type PracticeSkillFilter,
  type GeneratedPracticeItem,
} from "@/lib/practice/practice-types";
import type { VocabularyDifficultyTier } from "@/types";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { SentenceReorderWidget } from "@/components/shared/SentenceReorderWidget";
import {
  extractWordOrderTokens,
  getGermanAcceptedPreviewVariants,
} from "@/lib/grammar/german-word-order";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  Sparkles,
  ArrowRight,
  History,
  ListChecks,
  AlertTriangle,
} from "lucide-react";

interface PracticeHistoryRow {
  id: string;
  languageCode: "de" | "zh";
  levelCode: string;
  skill: string;
  exerciseMode: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  xpAwarded: number;
  weakTopics: string[];
  createdAt: string;
}

const DE_UMLAUTS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"];

export default function PracticeCenterPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();

  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [selectedSkill, setSelectedSkill] = useState<PracticeSkillFilter>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<VocabularyDifficultyTier | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unfinished" | "completed" | "review">("all");
  const [selectedMode, setSelectedMode] = useState<PracticeExerciseMode>("mixed");
  const [questionCount, setQuestionCount] = useState<number>(10);

  // Active session state
  const [phase, setPhase] = useState<"setup" | "running" | "summary">("setup");
  const [questions, setQuestions] = useState<GeneratedPracticeItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [textAnswer, setTextAnswer] = useState("");
  const [submittedAnswer, setSubmittedAnswer] = useState<string | null>(null);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(null);
  const [resultsLog, setResultsLog] = useState<
    { item: GeneratedPracticeItem; userAnswer: string; isCorrect: boolean }[]
  >([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const sessionIdRef = useRef<string>("");

  // Persistence & history
  const [history, setHistory] = useState<PracticeHistoryRow[]>([]);
  const [availableTopics, setAvailableTopics] = useState<{ topic: string; count: number }[]>([]);
  const [startingSession, setStartingSession] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [savingResult, setSavingResult] = useState(false);
  const [savedXpMessage, setSavedXpMessage] = useState<string | null>(null);

  const isGerman = activeLanguage === "de";
  const levelOptions = isGerman
    ? [
        { value: "all", label: "Tất cả trình độ (A1–B2)" },
        { value: "A1", label: "CEFR A1" },
        { value: "A2", label: "CEFR A2" },
        { value: "B1", label: "CEFR B1" },
        { value: "B2", label: "CEFR B2" },
      ]
    : [
        { value: "all", label: "Tất cả trình độ (HSK & TOCFL)" },
        { value: "1", label: "HSK 1 / HSK 3.0 Cấp 1" },
        { value: "2", label: "HSK 2 / HSK 3.0 Cấp 2" },
        { value: "3", label: "HSK 3 / HSK 3.0 Cấp 3" },
        { value: "4", label: "HSK 4 / HSK 3.0 Cấp 4" },
        { value: "Band A", label: "TOCFL Band A (Level 1-2)" },
        { value: "Band B", label: "TOCFL Band B (Level 3-4)" },
      ];

  useEffect(() => {
    const controller = new AbortController();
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
      .then((json: { topics?: { topic: string; count: number }[] } | null) => {
        if (json?.topics) setAvailableTopics(json.topics);
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, [activeLanguage, selectedLevel]);

  const completedModeSet = useMemo(() => {
    const s = new Set<string>();
    history.forEach((h) => {
      if (h.scorePercent >= 70) s.add(h.exerciseMode);
    });
    return s;
  }, [history]);

  const weakModeSet = useMemo(() => {
    const s = new Set<string>();
    history.forEach((h) => {
      if (h.scorePercent < 70) s.add(h.exerciseMode);
    });
    return s;
  }, [history]);

  const weakTopicsFromHistory = useMemo(() => {
    const counts = new Map<string, number>();
    history.forEach((h) => {
      (h.weakTopics || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([t]) => t);
  }, [history]);

  const skillProgressSummary = useMemo(() => {
    const map = new Map<string, { sessions: number; avgScore: number }>();
    const grouped = new Map<string, number[]>();
    history.forEach((h) => {
      const key = h.skill || "mixed";
      const arr = grouped.get(key) || [];
      arr.push(h.scorePercent);
      grouped.set(key, arr);
    });
    grouped.forEach((scores, key) => {
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      map.set(key, { sessions: scores.length, avgScore: avg });
    });
    return Array.from(map.entries());
  }, [history]);

  const filteredModes = useMemo(() => {
    return PRACTICE_MODES.filter((m) => {
      if (selectedSkill !== "all" && m.skill !== "mixed" && m.skill !== selectedSkill) {
        return false;
      }
      if (statusFilter === "completed") return completedModeSet.has(m.id);
      if (statusFilter === "unfinished") return !completedModeSet.has(m.id);
      if (statusFilter === "review") return weakModeSet.has(m.id) || m.id === "mixed";
      return true;
    });
  }, [selectedSkill, statusFilter, completedModeSet, weakModeSet]);

  useEffect(() => {
    setSelectedLevel("all");
    setSelectedTopic("all");
    setSelectedSkill("all");
    setSelectedDifficulty("all");
    setStatusFilter("all");
    setPhase("setup");
  }, [activeLanguage]);

  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      return;
    }
    try {
      const res = await fetch(`/api/practice/sessions?language=${activeLanguage}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = (await res.json()) as { sessions?: PracticeHistoryRow[] };
      setHistory(json.sessions || []);
    } catch {
      // ignore
    }
  }, [user, activeLanguage]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  // Live timer during session
  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const startSession = async (override?: { topic?: string; mode?: PracticeExerciseMode }) => {
    if (startingSession) return;
    const activeTopic = override?.topic ?? selectedTopic;
    const activeMode = override?.mode ?? selectedMode;
    if (override?.topic) setSelectedTopic(override.topic);
    if (override?.mode) setSelectedMode(override.mode);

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
          skill: selectedSkill,
          difficulty: selectedDifficulty,
          prioritizeTopics: statusFilter === "review" ? weakTopicsFromHistory : [],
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
      setPhase("running");
    } catch {
      setStartError("Lỗi kết nối máy chủ khi tạo bộ đề luyện tập.");
    } finally {
      setStartingSession(false);
    }
  };

  const currentQuestion = questions[currentIndex] ?? null;

  const submitAnswer = (rawAns: string) => {
    if (!currentQuestion || submittedAnswer !== null) return;
    const isRight = evaluatePracticeAnswer(currentQuestion, rawAns);
    setSubmittedAnswer(rawAns);
    setIsCurrentCorrect(isRight);
    setResultsLog((prev) => [...prev, { item: currentQuestion, userAnswer: rawAns, isCorrect: isRight }]);
  };

  const finishAndSaveSession = async (
    finalLog: { item: GeneratedPracticeItem; userAnswer: string; isCorrect: boolean }[]
  ) => {
    setPhase("summary");
    if (!user) return;
    setSavingResult(true);
    try {
      const correctCount = finalLog.filter((r) => r.isCorrect).length;
      const weakTopics = Array.from(
        new Set(finalLog.filter((r) => !r.isCorrect).map((r) => r.item.topicLabel))
      );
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
          totalQuestions: finalLog.length,
          correctCount,
          durationSeconds: elapsedSeconds,
          weakTopics,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { session?: { xpAwarded?: number } };
        setSavedXpMessage(
          `Đã lưu kết quả luyện tập lên tài khoản và cộng +${json.session?.xpAwarded ?? 10} XP!`
        );
        void loadHistory();
      }
    } finally {
      setSavingResult(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setTextAnswer("");
      setSubmittedAnswer(null);
      setIsCurrentCorrect(null);
    } else {
      void finishAndSaveSession(resultsLog);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6 pb-10">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-primary mb-1.5">
            <ListChecks className="h-3.5 w-3.5" />
            <span>Trung Tâm Luyện Tập Tổng Hợp · 12 Dạng Bài · Đa Bộ Lọc</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Luyện Tập Chủ Động {isGerman ? "Tiếng Đức (CEFR)" : "Tiếng Trung (HSK / TOCFL)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Sinh đề mới tự động từ ngân hàng từ vựng, ngữ pháp và hội thoại của ChMany. Chấm điểm tức thì và lưu lịch sử thực tế.
          </p>
        </div>

        <div className="flex lg:hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveLanguage("de")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
              isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>🇩🇪</span>
            <span>Tiếng Đức</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveLanguage("zh")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
              !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>🇨🇳</span>
            <span>Tiếng Trung</span>
          </button>
        </div>
      </div>

      {/* PHASE 1: SETUP */}
      {phase === "setup" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            {/* Quick Topic Picker Strip */}
            <Card className="border-slate-200 shadow-2xs bg-white">
              <CardHeader className="p-4 pb-2.5 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Chọn nhanh chủ đề để luyện ngay ({availableTopics.length} chủ đề)
                </CardTitle>
                <div className="flex items-center gap-1.5">
                  <Link href={`/vocabulary?lang=${activeLanguage}`}>
                    <Badge variant="outline" className="text-[10px] hover:bg-indigo-50 cursor-pointer">
                      Flashcard SRS
                    </Badge>
                  </Link>
                  <Link href={`/speed-quiz?lang=${activeLanguage}`}>
                    <Badge variant="outline" className="text-[10px] hover:bg-amber-50 cursor-pointer">
                      Phản xạ 60s
                    </Badge>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-1.5" data-testid="practice-topic-chips">
                  <button
                    type="button"
                    onClick={() => setSelectedTopic("all")}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition-all ${
                      selectedTopic === "all"
                        ? "bg-primary text-white border-primary"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Tất cả chủ đề
                  </button>
                  {availableTopics.slice(0, 14).map((t) => {
                    const isWeak = weakTopicsFromHistory.includes(t.topic);
                    const isSelected = selectedTopic === t.topic;
                    return (
                      <button
                        key={t.topic}
                        type="button"
                        onClick={() => setSelectedTopic(t.topic)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition-all inline-flex items-center gap-1 ${
                          isSelected
                            ? "bg-primary text-white border-primary"
                            : isWeak
                              ? "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <span>{t.topic}</span>
                        <span className={`text-[10px] ${isSelected ? "text-indigo-100" : "text-slate-400"}`}>
                          ({t.count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-2xs bg-white">
              <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-slate-900">
                  1. Chọn dạng bài luyện tập ({filteredModes.length}/{PRACTICE_MODES.length} dạng)
                </CardTitle>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: "all", label: "Tất cả" },
                      { id: "unfinished", label: "Chưa xong" },
                      { id: "completed", label: "Đã đạt" },
                      { id: "review", label: "Cần ôn" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        statusFilter === tab.id
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredModes.length === 0 ? (
                  <p className="text-xs text-slate-500 sm:col-span-2 py-4 text-center">
                    Chưa có dạng bài nào khớp bộ lọc trạng thái hiện tại. Hãy chọn &ldquo;Tất cả&rdquo; để xem toàn bộ 12 dạng bài.
                  </p>
                ) : (
                  filteredModes.map((m) => {
                    const isActive = selectedMode === m.id;
                    const isDone = completedModeSet.has(m.id);
                    const needsReview = weakModeSet.has(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMode(m.id)}
                        className={`text-left rounded-xl border p-3.5 transition-all ${
                          isActive
                            ? "border-primary bg-indigo-50/70 ring-1 ring-primary"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold ${isActive ? "text-primary" : "text-slate-900"}`}>
                            {m.titleVi}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {isDone && (
                              <Badge variant="success" className="text-[9px] px-1.5 py-0">
                                Đã đạt
                              </Badge>
                            )}
                            {!isDone && needsReview && (
                              <Badge variant="warning" className="text-[9px] px-1.5 py-0">
                                Cần ôn
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-[10px] capitalize">
                              {m.skill}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          {m.descriptionVi}
                        </p>
                      </button>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <Card className="border-slate-200 shadow-xs bg-white">
              <CardHeader className="p-5 pb-3 border-b border-slate-100">
                <CardTitle className="text-sm font-bold text-slate-900">
                  2. Thiết lập bộ lọc phiên luyện
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Cấp độ kiến thức
                  </label>
                  <select
                    data-testid="practice-level-select"
                    value={selectedLevel}
                    onChange={(e) => {
                      setSelectedLevel(e.target.value);
                      setSelectedTopic("all");
                    }}
                    className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800"
                  >
                    {levelOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Chủ đề trọng tâm
                  </label>
                  <select
                    data-testid="practice-topic-select"
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800"
                  >
                    <option value="all">Tất cả chủ đề ({availableTopics.length})</option>
                    {availableTopics.map((t) => (
                      <option key={t.topic} value={t.topic}>
                        {t.topic} ({t.count} từ)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Kỹ năng
                    </label>
                    <select
                      data-testid="practice-skill-select"
                      value={selectedSkill}
                      onChange={(e) => setSelectedSkill(e.target.value as PracticeSkillFilter)}
                      className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
                    >
                      <option value="all">Tất cả kỹ năng</option>
                      <option value="vocabulary">Từ vựng</option>
                      <option value="grammar">Ngữ pháp</option>
                      <option value="reading">Đọc hiểu</option>
                      <option value="listening">Nghe hiểu</option>
                      <option value="writing">Viết & Dịch</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Độ khó
                    </label>
                    <select
                      data-testid="practice-difficulty-select"
                      value={selectedDifficulty}
                      onChange={(e) => setSelectedDifficulty(e.target.value as VocabularyDifficultyTier | "all")}
                      className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
                    >
                      <option value="all">Mọi độ khó</option>
                      <option value="easy">Dễ</option>
                      <option value="medium">Trung bình</option>
                      <option value="hard">Khó</option>
                      <option value="advanced">Nâng cao</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Số lượng câu & Thời lượng ước tính
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { cnt: 5, mins: "~5p" },
                      { cnt: 10, mins: "~10p" },
                      { cnt: 15, mins: "~15p" },
                    ].map(({ cnt, mins }) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuestionCount(cnt)}
                        className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                          questionCount === cnt
                            ? "bg-primary text-white border-primary"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {cnt} câu <span className="font-normal opacity-80">({mins})</span>
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  data-testid="practice-start-btn"
                  disabled={startingSession}
                  onClick={() => void startSession()}
                  className="w-full gap-2 text-xs font-bold py-5"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    {startingSession ? "Đang tạo đề luyện tập..." : "Tạo đề mới & Bắt đầu luyện tập"}
                  </span>
                </Button>
                {startError && (
                  <p className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {startError}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* PER-SKILL PROGRESS SUMMARY */}
            {skillProgressSummary.length > 0 && (
              <Card className="border-slate-200 shadow-2xs bg-white">
                <CardHeader className="p-4 border-b border-slate-100">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Tiến độ theo kỹ năng
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-2.5">
                  {skillProgressSummary.map(([skillKey, metric]) => (
                    <div key={skillKey} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold capitalize text-slate-700">{skillKey}</span>
                        <span className="text-slate-500">
                          {metric.avgScore}% ({metric.sessions} phiên)
                        </span>
                      </div>
                      <Progress value={metric.avgScore} className="h-1.5" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* PRACTICE HISTORY */}
            <Card className="border-slate-200 shadow-2xs bg-white">
              <CardHeader className="p-4 border-b border-slate-100">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <History className="h-4 w-4 text-primary" />
                  <span>Lịch sử luyện tập gần đây</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2.5">
                {!user ? (
                  <p className="text-xs text-slate-500">
                    <Link href="/login" className="text-primary font-semibold hover:underline">
                      Đăng nhập
                    </Link>{" "}
                    để lưu lịch sử bài luyện và phân tích kỹ năng yếu.
                  </p>
                ) : history.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Chưa có phiên luyện tập nào. Hãy hoàn thành bài đầu tiên!
                  </p>
                ) : (
                  history.slice(0, 5).map((h) => (
                    <div
                      key={h.id}
                      className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">
                          {PRACTICE_MODES.find((m) => m.id === h.exerciseMode)?.titleVi || h.exerciseMode}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {h.correctCount}/{h.totalQuestions} câu ({h.scorePercent}%) · +{h.xpAwarded} XP
                        </div>
                      </div>
                      <Badge variant={h.scorePercent >= 70 ? "success" : "warning"} className="text-[10px]">
                        {h.scorePercent}%
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* PHASE 2: RUNNING */}
      {phase === "running" && currentQuestion && (
        <Card className="max-w-3xl mx-auto border-slate-200 shadow-sm bg-white overflow-hidden">
          <CardHeader className="p-5 bg-slate-50/80 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Badge variant={isGerman ? "german" : "chinese"}>
                  Câu {currentIndex + 1} / {questions.length}
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {currentQuestion.topicLabel}
                </Badge>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-slate-600 inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  {formatTimer(elapsedSeconds)}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPhase("setup")}
                  className="text-xs h-7 text-slate-500"
                >
                  Thoát
                </Button>
              </div>
            </div>
            <Progress value={Math.round(((currentIndex + 1) / questions.length) * 100)} className="h-2" />
          </CardHeader>

          <CardContent className="p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900 leading-relaxed">
              {currentQuestion.promptVi}
            </h2>

            {currentQuestion.passageText && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-800 leading-relaxed whitespace-pre-line">
                {currentQuestion.passageText}
              </div>
            )}

            {currentQuestion.audioText && (
              <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                <AudioPronounceButton
                  text={currentQuestion.audioText}
                  language={activeLanguage}
                  showSlowToggle={true}
                  size="md"
                  label="Nghe âm thanh mẫu"
                />
                <span className="text-xs text-slate-600">
                  Bạn có thể bấm nghe lại nhiều lần hoặc chọn tốc độ chậm (0.75x).
                </span>
              </div>
            )}

            {/* INPUT TYPE: CHOICE */}
            {currentQuestion.inputType === "choice" && currentQuestion.options && (
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isPicked = submittedAnswer === opt;
                  const isRightOpt = evaluatePracticeAnswer(currentQuestion, opt);
                  let style = "border-slate-200 bg-white text-slate-800 hover:border-primary/50";
                  if (submittedAnswer !== null) {
                    if (isRightOpt) {
                      style = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
                    } else if (isPicked && !isRightOpt) {
                      style = "border-rose-400 bg-rose-50 text-rose-900 font-semibold";
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={submittedAnswer !== null}
                      onClick={() => submitAnswer(opt)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 ${style}`}
                    >
                      <span>{opt}</span>
                      {submittedAnswer !== null && isRightOpt && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      )}
                      {submittedAnswer !== null && isPicked && !isRightOpt && (
                        <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* INPUT TYPE: TEXT (Fill in blank / Dictation) */}
            {currentQuestion.inputType === "text" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitAnswer(textAnswer);
                }}
                className="space-y-3"
              >
                {isGerman && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 mr-1">Ký tự Đức:</span>
                    {DE_UMLAUTS.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        disabled={submittedAnswer !== null}
                        onClick={() => setTextAnswer((prev) => prev + ch)}
                        className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    disabled={submittedAnswer !== null}
                    placeholder={
                      isGerman
                        ? "Nhập câu hoặc từ tiếng Đức..."
                        : "Nhập chữ Hán hoặc Pinyin..."
                    }
                    className="h-11 text-sm"
                  />
                  <Button
                    type="submit"
                    disabled={submittedAnswer !== null || !textAnswer.trim()}
                    className="px-5 text-xs font-bold"
                  >
                    Kiểm tra
                  </Button>
                </div>
              </form>
            )}

            {/* INPUT TYPE: TILES (Sentence order / Dialogue order / Sentence construction) */}
            {currentQuestion.inputType === "tiles" && (
              <SentenceReorderWidget
                questionId={currentQuestion.id}
                tokens={extractWordOrderTokens({
                  options: currentQuestion.tiles,
                  promptVi: currentQuestion.promptVi,
                  correctAnswer: currentQuestion.correctAnswer,
                  languageCode: activeLanguage,
                })}
                languageCode={activeLanguage}
                joinSeparator={
                  currentQuestion.mode === "dialogue_order"
                    ? " | "
                    : isGerman
                      ? " "
                      : ""
                }
                numbered={currentQuestion.mode === "dialogue_order"}
                disabled={submittedAnswer !== null}
                submitLabel="Kiểm tra đáp án"
                onSubmit={(assembled) => submitAnswer(assembled)}
                feedback={
                  submittedAnswer !== null
                    ? {
                        isCorrect: Boolean(isCurrentCorrect),
                        canonicalAnswer: currentQuestion.correctAnswer,
                        acceptedVariants:
                          isGerman && currentQuestion.mode !== "dialogue_order"
                            ? getGermanAcceptedPreviewVariants(currentQuestion.correctAnswer)
                            : undefined,
                        explanationVi: currentQuestion.explanationVi,
                      }
                    : null
                }
              />
            )}

            {submittedAnswer !== null && currentQuestion.inputType === "tiles" && (
              <div className="pt-1">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleNextQuestion}
                  className="gap-1.5 text-xs font-bold"
                >
                  <span>
                    {currentIndex + 1 < questions.length ? "Câu tiếp theo" : "Xem tổng kết kết quả"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}

            {/* FEEDBACK & EXPLANATION (for non-tile question modes; tiles render rich feedback inline) */}
            {submittedAnswer !== null && currentQuestion.inputType !== "tiles" && (
              <div
                className={`rounded-xl border p-4 space-y-2 text-xs leading-relaxed ${
                  isCurrentCorrect
                    ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                    : "border-amber-200 bg-amber-50 text-amber-950"
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {isCurrentCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Chính xác! Rất tốt.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-600" />
                      <span>Chưa chính xác. Đáp án đúng: {currentQuestion.correctAnswer}</span>
                    </>
                  )}
                </div>
                <p>{currentQuestion.explanationVi}</p>

                <div className="pt-2">
                  <Button type="button" size="sm" onClick={handleNextQuestion} className="gap-1.5 text-xs font-bold">
                    <span>
                      {currentIndex + 1 < questions.length ? "Câu tiếp theo" : "Xem tổng kết kết quả"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* PHASE 3: SUMMARY */}
      {phase === "summary" && (
        <Card className="max-w-3xl mx-auto border-slate-200 shadow-sm bg-white overflow-hidden">
          <CardHeader className="p-6 bg-slate-50/80 border-b border-slate-100 text-center space-y-2">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-100 text-primary flex items-center justify-center">
              <Award className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl font-extrabold text-slate-900">
              Hoàn Thành Phiên Luyện Tập!
            </CardTitle>
            <CardDescription className="text-xs">
              Kết quả: {resultsLog.filter((r) => r.isCorrect).length} / {resultsLog.length} câu đúng (
              {Math.round(
                (resultsLog.filter((r) => r.isCorrect).length / Math.max(1, resultsLog.length)) * 100
              )}
              %) · Thời gian: {formatTimer(elapsedSeconds)}
            </CardDescription>
            {savedXpMessage && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{savedXpMessage}</span>
              </div>
            )}
            {savingResult && (
              <p className="text-xs text-slate-500">Đang lưu lịch sử luyện tập lên máy chủ...</p>
            )}
          </CardHeader>

          <CardContent className="p-6 space-y-5">
            {resultsLog.some((r) => !r.isCorrect) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-1.5">
                <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  <span>Các điểm cần ôn tập lại:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(
                    new Set(resultsLog.filter((r) => !r.isCorrect).map((r) => r.item.topicLabel))
                  ).map((topic) => (
                    <Badge key={topic} variant="warning" className="text-[10px]">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              {resultsLog.map((entry, idx) => (
                <div
                  key={entry.item.id}
                  className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      Câu {idx + 1}: {entry.item.promptVi}
                    </span>
                    <Badge variant={entry.isCorrect ? "success" : "destructive"} className="text-[10px]">
                      {entry.isCorrect ? "Đúng" : "Sai"}
                    </Badge>
                  </div>
                  <div className="text-slate-600">
                    Đáp án của bạn: <strong>{entry.userAnswer}</strong> · Đáp án chuẩn:{" "}
                    <strong className="text-emerald-700">{entry.item.correctAnswer}</strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                disabled={startingSession}
                onClick={() => void startSession()}
                className="gap-1.5 text-xs font-bold"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Tạo bộ đề mới cùng chế độ</span>
              </Button>
              <Button variant="outline" onClick={() => setPhase("setup")} className="text-xs font-semibold">
                Chọn dạng bài khác
              </Button>
              <Link href="/dashboard">
                <Button variant="ghost" className="text-xs font-semibold">
                  Về Bàn học
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
