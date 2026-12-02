"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  PRACTICE_MODES,
  generatePracticeSession,
  evaluatePracticeAnswer,
  type PracticeExerciseMode,
  type GeneratedPracticeItem,
} from "@/services/practice/practice-generator";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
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
  const [selectedMode, setSelectedMode] = useState<PracticeExerciseMode>("mixed");
  const [questionCount, setQuestionCount] = useState<number>(5);

  // Active session state
  const [phase, setPhase] = useState<"setup" | "running" | "summary">("setup");
  const [questions, setQuestions] = useState<GeneratedPracticeItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [textAnswer, setTextAnswer] = useState("");
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [submittedAnswer, setSubmittedAnswer] = useState<string | null>(null);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(null);
  const [resultsLog, setResultsLog] = useState<
    { item: GeneratedPracticeItem; userAnswer: string; isCorrect: boolean }[]
  >([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const sessionIdRef = useRef<string>("");

  // Persistence & history
  const [history, setHistory] = useState<PracticeHistoryRow[]>([]);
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
        { value: "HSK 1", label: "HSK 1" },
        { value: "HSK 2", label: "HSK 2" },
        { value: "HSK 3", label: "HSK 3" },
        { value: "HSK 4", label: "HSK 4" },
      ];

  useEffect(() => {
    setSelectedLevel("all");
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

  const startSession = () => {
    const generated = generatePracticeSession({
      language: activeLanguage,
      levelCode: selectedLevel,
      mode: selectedMode,
      count: questionCount,
    });
    if (generated.length === 0) return;

    sessionIdRef.current = `prac_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setQuestions(generated);
    setCurrentIndex(0);
    setResultsLog([]);
    setTextAnswer("");
    setSelectedTileIndices([]);
    setSubmittedAnswer(null);
    setIsCurrentCorrect(null);
    setElapsedSeconds(0);
    setSavedXpMessage(null);
    setPhase("running");
  };

  const currentQuestion = questions[currentIndex] ?? null;

  const submitAnswer = (rawAns: string) => {
    if (!currentQuestion || submittedAnswer !== null) return;
    const isRight = evaluatePracticeAnswer(currentQuestion, rawAns);
    setSubmittedAnswer(rawAns);
    setIsCurrentCorrect(isRight);
    setResultsLog((prev) => [...prev, { item: currentQuestion, userAnswer: rawAns, isCorrect: isRight }]);
  };

  const handleTileToggle = (tileIdx: number) => {
    if (submittedAnswer !== null) return;
    setSelectedTileIndices((prev) =>
      prev.includes(tileIdx) ? prev.filter((i) => i !== tileIdx) : [...prev, tileIdx]
    );
  };

  const assembledTilesText = currentQuestion?.tiles
    ? selectedTileIndices
        .map((i) => currentQuestion.tiles![i])
        .join(currentQuestion.mode === "dialogue_order" ? " | " : isGerman ? " " : "")
    : "";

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
      setSelectedTileIndices([]);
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
            <span>Trung Tâm Luyện Tập Tổng Hợp · 10 Dạng Bài</span>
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
            <Card className="border-slate-200 shadow-2xs bg-white">
              <CardHeader className="p-5 pb-3 border-b border-slate-100">
                <CardTitle className="text-sm font-bold text-slate-900">
                  1. Chọn dạng bài luyện tập (10 dạng chuẩn sư phạm)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRACTICE_MODES.map((m) => {
                  const isActive = selectedMode === m.id;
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
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {m.skill}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {m.descriptionVi}
                      </p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <Card className="border-slate-200 shadow-xs bg-white">
              <CardHeader className="p-5 pb-3 border-b border-slate-100">
                <CardTitle className="text-sm font-bold text-slate-900">
                  2. Thiết lập đề luyện
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Cấp độ kiến thức
                  </label>
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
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
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Số lượng câu hỏi
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[5, 10, 15].map((cnt) => (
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
                        {cnt} câu
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={startSession}
                  className="w-full gap-2 text-xs font-bold py-5"
                >
                  <Play className="h-4 w-4" />
                  <span>Tạo đề mới & Bắt đầu luyện tập</span>
                </Button>
              </CardContent>
            </Card>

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
            {currentQuestion.inputType === "tiles" && currentQuestion.tiles && (
              <div className="space-y-4">
                <div className="min-h-[68px] rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 p-3 flex flex-wrap items-center gap-2">
                  {selectedTileIndices.length === 0 ? (
                    <span className="text-xs text-slate-400">
                      Bấm lần lượt các thẻ bên dưới để sắp xếp theo đúng thứ tự...
                    </span>
                  ) : (
                    selectedTileIndices.map((tileIdx, orderIdx) => (
                      <button
                        key={`${tileIdx}-${orderIdx}`}
                        type="button"
                        disabled={submittedAnswer !== null}
                        onClick={() => handleTileToggle(tileIdx)}
                        className="rounded-lg bg-primary text-white px-3 py-1.5 text-xs font-bold shadow-2xs hover:bg-primary/90"
                      >
                        {currentQuestion.mode === "dialogue_order" && `${orderIdx + 1}. `}
                        {currentQuestion.tiles![tileIdx]}
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {currentQuestion.tiles.map((tile, idx) => {
                    const isUsed = selectedTileIndices.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={submittedAnswer !== null || isUsed}
                        onClick={() => handleTileToggle(idx)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                          isUsed
                            ? "border-slate-200 bg-slate-100 text-slate-300 cursor-not-allowed"
                            : "border-slate-200 bg-white text-slate-800 hover:border-primary hover:bg-indigo-50/50"
                        }`}
                      >
                        {tile}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    disabled={submittedAnswer !== null || selectedTileIndices.length === 0}
                    onClick={() => submitAnswer(assembledTilesText)}
                    className="text-xs font-bold"
                  >
                    Kiểm tra đáp án
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submittedAnswer !== null || selectedTileIndices.length === 0}
                    onClick={() => setSelectedTileIndices([])}
                    className="text-xs gap-1"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Xếp lại
                  </Button>
                </div>
              </div>
            )}

            {/* FEEDBACK & EXPLANATION */}
            {submittedAnswer !== null && (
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
              <Button onClick={startSession} className="gap-1.5 text-xs font-bold">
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
