"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Gamepad2,
  Sparkles,
  Flame,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  Volume2,
  Play,
  Pause,
  Clock,
  Award,
  Trophy,
  Loader2,
  X,
  VolumeX,
} from "lucide-react";
import {
  GameSession,
  GameQuestion,
  GameEvaluationResult,
  GameSessionSummary,
} from "@/types/gamezone";

export default function GameSessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<GameSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);

  // Active Question State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [assembledWords, setAssembledWords] = useState<string[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [hintText, setHintText] = useState("");
  const [hintError, setHintError] = useState("");

  // Audio Player State (For Listening Detective)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [audioReplayCount, setAudioReplayCount] = useState(0);

  // Result & Feedback State
  const [evalResult, setEvalResult] = useState<GameEvaluationResult | null>(null);
  const [sessionSummary, setSessionSummary] = useState<GameSessionSummary | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Load session from server
  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await fetch(`/api/gamezone/session/${sessionId}`);
        if (res.ok) {
          const json = await res.json();
          const sess: GameSession = json.data;
          setSession(sess);
          setCurrentIdx(sess.currentQuestionIndex);
          initQuestionState(sess.questions[sess.currentQuestionIndex]);
        }
      } catch (err) {
        console.error("Error loading session:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSession();
  }, [sessionId]);

  const initQuestionState = (q?: GameQuestion) => {
    setSelectedOption("");
    setEvalResult(null);
    setShowHint(false);
    setHintText("");
    setHintError("");
    setIsPlayingAudio(false);

    if (q?.questionType === "sentence_order" && q.scrambledWords) {
      setAssembledWords([]);
      setAvailableWords([...q.scrambledWords]);
    }
  };

  const currentQ = session?.questions[currentIdx];

  // Sentence Builder helpers
  const handleSelectWord = (word: string, indexInAvailable: number) => {
    if (evalResult) return;
    setAssembledWords((prev) => [...prev, word]);
    setAvailableWords((prev) => prev.filter((_, i) => i !== indexInAvailable));
  };

  const handleRemoveWord = (word: string, indexInAssembled: number) => {
    if (evalResult) return;
    setAssembledWords((prev) => prev.filter((_, i) => i !== indexInAssembled));
    setAvailableWords((prev) => [...prev, word]);
  };

  const handleResetWords = () => {
    if (evalResult || !currentQ?.scrambledWords) return;
    setAssembledWords([]);
    setAvailableWords([...currentQ.scrambledWords]);
  };

  const handleRequestHint = async () => {
    if (!currentQ || showHint) return;
    setHintError("");
    try {
      const res = await fetch(`/api/gamezone/session/${sessionId}/hint`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: currentQ.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Không tải được gợi ý.");
      setHintText(data.data.hintVi);
      setShowHint(true);
    } catch (error) {
      setHintError(error instanceof Error ? error.message : "Không tải được gợi ý.");
    }
  };

  // Audio Playback simulation / speech synthesis
  const handlePlayAudio = () => {
    if (!currentQ) return;
    setIsPlayingAudio(true);
    setAudioReplayCount((prev) => prev + 1);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const textToSpeak = currentQ.transcriptOriginal || currentQ.prompt;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = currentQ.language === "de" ? "de-DE" : "zh-CN";
      utterance.rate = playbackSpeed;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsPlayingAudio(false), 3000);
    }
  };

  // Submit Answer to server
  const handleSubmitAnswer = async () => {
    if (!session || !currentQ || evaluating || evalResult) return;

    let answerPayload: string | string[] = selectedOption;
    if (currentQ.questionType === "sentence_order") {
      if (assembledWords.length === 0) return;
      answerPayload = assembledWords.join(" ");
    }

    if (!answerPayload && assembledWords.length === 0) return;

    setEvaluating(true);

    try {
      const res = await fetch(`/api/gamezone/session/${sessionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQ.id,
          studentAnswer: answerPayload,
          responseTimeMs: 2500,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        const evalData: GameEvaluationResult = json.data.evaluation;
        setEvalResult(evalData);

        // Update local session metrics
        setSession((prev) =>
          prev
            ? {
                ...prev,
                score: json.data.score,
                streakCount: json.data.streakCount,
                maxStreak: json.data.maxStreak,
              }
            : null
        );

        // If correct & high streak, trigger small confetti
        if (evalData.isCorrect && evalData.streakCount >= 3) {
          confetti({
            particleCount: 35,
            spread: 50,
            origin: { y: 0.8 },
          });
        }

        // If completed, trigger large confetti
        if (json.data.isCompleted && json.data.summary) {
          setSessionSummary(json.data.summary);
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.6 },
          });
        }
      }
    } catch (err) {
      console.error("Error submitting answer:", err);
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;
    const nextIdx = currentIdx + 1;
    if (nextIdx < session.totalQuestions) {
      setCurrentIdx(nextIdx);
      initQuestionState(session.questions[nextIdx]);
    }
  };

  if (loading) {
    return (
      <div className="container max-w-2xl px-4 py-24 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <span className="text-xs font-semibold text-slate-500">Đang khởi tạo sàn đấu GameZone...</span>
      </div>
    );
  }

  if (!session || !currentQ) {
    return (
      <div className="container max-w-2xl px-4 py-16 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Không tìm thấy phiên chơi</h2>
        <Link href="/gamezone">
          <Button size="sm">Quay về GameZone</Button>
        </Link>
      </div>
    );
  }

  const progressPct = Math.round(((currentIdx + 1) / session.totalQuestions) * 100);

  return (
    <div className="container max-w-3xl px-4 py-6 sm:px-6 space-y-6">
      {/* 1. TOP HEADER & TELEMETRY */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowExitConfirm(true)}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Thoát trò chơi"
          >
            <X className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                {session.gameId.replace("-", " ")}
              </span>
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-indigo-200 text-indigo-700">
                {session.targetLevel}
              </Badge>
              {session.frameworkId && (
                <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-slate-200 text-slate-600">
                  {session.frameworkId === "hsk_3_0" ? "HSK 3.0" : session.frameworkId === "hsk_legacy" ? "HSK Legacy" : session.frameworkId === "tocfl" ? "TOCFL" : "CEFR"}
                </Badge>
              )}
            </div>
            <div className="text-[11px] text-slate-400">
              Câu {currentIdx + 1} trên {session.totalQuestions}
            </div>
          </div>
        </div>

        {/* Live Score & Streak */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 border border-amber-200 text-amber-800 text-xs font-black shadow-2xs">
            <Flame className={`h-4 w-4 fill-amber-500 text-amber-500 ${session.streakCount >= 3 ? "animate-bounce" : ""}`} />
            <span>Combo x{session.streakCount}</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 border border-indigo-200 text-indigo-800 text-xs font-black shadow-2xs">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span>{session.score} Điểm</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <Progress value={progressPct} className="h-2 bg-slate-100" />
      </div>

      {/* 2. QUESTION CANVAS */}
      <Card className="border-slate-200/90 shadow-sm overflow-hidden rounded-2xl">
        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* Question Prompt */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100 border-none text-[10px]">
                {currentQ.topic}
              </Badge>
              {currentQ.hintAvailable && !showHint && (
                <button
                  type="button"
                  onClick={handleRequestHint}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-600 hover:text-amber-700 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Xem gợi ý (-20% điểm)</span>
                </button>
              )}
            </div>

            {hintError && <p role="alert" className="text-xs font-medium text-rose-700">{hintError}</p>}

            <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              {currentQ.prompt}
            </h2>

            {currentQ.promptVi && (
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                {currentQ.promptVi}
              </p>
            )}

            {currentQ.promptDetail && (
              <p className="text-xs text-indigo-600 font-mono">
                {currentQ.promptDetail}
              </p>
            )}

            {showHint && hintText && (
              <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-3 text-xs text-amber-900 animate-in fade-in flex items-start gap-2">
                <HelpCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{hintText}</span>
              </div>
            )}
          </div>

          {/* AUDIO CONTROLS (For Listening Detective) */}
          {currentQ.questionType === "listening_detect" && (
            <div className="rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 p-4 border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePlayAudio}
                  disabled={isPlayingAudio}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-700 text-white hover:bg-purple-800 shadow-md transition-transform active:scale-95 cursor-pointer shrink-0"
                >
                  {isPlayingAudio ? <Volume2 className="h-5 w-5 animate-pulse" /> : <Play className="h-5 w-5 fill-white ml-0.5" />}
                </button>
                <div>
                  <div className="font-bold text-xs text-slate-800">
                    {currentQ.speakerName || "Đoạn hội thoại bản xứ"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Đã nghe: {audioReplayCount} lượt • Tốc độ: {playbackSpeed}x
                  </div>
                </div>
              </div>

              {/* Speed Buttons */}
              <div className="flex items-center gap-1.5 self-end sm:self-auto">
                {[0.75, 1.0, 1.25].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                      playbackSpeed === spd
                        ? "bg-purple-700 text-white border-purple-700"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MODE A: SENTENCE BUILDER (WORD ORDERING CHIPS) */}
          {currentQ.questionType === "sentence_order" && (
            <div className="space-y-5">
              {/* Drop / Assemble Zone */}
              <div className="min-h-16 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 p-3.5 flex flex-wrap items-center gap-2 transition-all">
                {assembledWords.length === 0 ? (
                  <span className="text-xs text-slate-400 font-medium italic">
                    Chạm vào các từ bên dưới theo đúng thứ tự ngữ pháp để ghép thành câu...
                  </span>
                ) : (
                  assembledWords.map((word, wIdx) => (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => handleRemoveWord(word, wIdx)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-950 font-bold text-xs sm:text-sm shadow-xs hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all cursor-pointer animate-in zoom-in-95"
                    >
                      {word}
                    </button>
                  ))
                )}
              </div>

              {/* Available Words Zone */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase">
                  <span>Mảnh ghép từ vựng có sẵn:</span>
                  {assembledWords.length > 0 && !evalResult && (
                    <button
                      type="button"
                      onClick={handleResetWords}
                      className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer font-semibold"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Đặt lại</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {availableWords.map((word, aIdx) => (
                    <button
                      key={aIdx}
                      type="button"
                      onClick={() => handleSelectWord(word, aIdx)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-indigo-100 hover:text-indigo-900 border border-slate-200/80 text-slate-800 font-bold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 shadow-2xs"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODE B: MULTIPLE CHOICE (Word Master / Listening Detective / Grammar Boss) */}
          {currentQ.options && currentQ.questionType !== "sentence_order" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {currentQ.options.map((opt, oIdx) => {
                const isSelected = selectedOption === opt;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={Boolean(evalResult)}
                    onClick={() => setSelectedOption(opt)}
                    className={`p-4 rounded-xl text-left font-bold text-xs sm:text-sm transition-all border cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? "bg-indigo-700 text-white border-indigo-700 shadow-sm"
                        : "bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    } ${evalResult ? "cursor-default" : ""}`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`h-5 w-5 rounded-full border flex items-center justify-center text-[10px] shrink-0 ml-2 ${
                        isSelected
                          ? "border-white bg-white text-indigo-700 font-black"
                          : "border-slate-300 text-slate-400"
                      }`}
                    >
                      {oIdx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 3. EVALUATION RESULT & PEDAGOGICAL EXPLANATION BANNER */}
          {evalResult && (
            <div
              className={`rounded-2xl p-4 sm:p-5 text-xs sm:text-sm space-y-3 animate-in fade-in ${
                evalResult.isCorrect
                  ? "bg-emerald-50/90 border border-emerald-200 text-emerald-950"
                  : "bg-red-50/90 border border-red-200 text-red-950"
              }`}
            >
              <div className="flex items-center gap-2 font-black text-sm sm:text-base">
                {evalResult.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>{evalResult.feedbackVi}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                    <span>{evalResult.feedbackVi}</span>
                  </>
                )}
              </div>

              {/* Show Expected Answer if Wrong */}
              {!evalResult.isCorrect && (
                <div className="rounded-xl bg-white/80 p-3 border border-red-200 text-xs">
                  <span className="font-bold text-slate-500 block mb-0.5">Đáp án chuẩn ngữ pháp:</span>
                  <span className="font-black text-slate-900 text-sm">
                    {Array.isArray(evalResult.correctAnswer)
                      ? evalResult.correctAnswer.join(" ")
                      : evalResult.correctAnswer}
                  </span>
                </div>
              )}

              {/* Pedagogical Explanation */}
              <div className="rounded-xl bg-white/80 p-3 border border-slate-200/80 text-xs leading-relaxed text-slate-700">
                <span className="font-bold text-slate-900 block mb-0.5">Giải thích sư phạm & Quy tắc cốt lõi:</span>
                <p>{evalResult.detailedExplanationVi}</p>
              </div>

              {/* Transcript reveal for Listening Detective */}
              {currentQ.questionType === "listening_detect" && currentQ.transcriptOriginal && (
                <div className="rounded-xl bg-purple-50/80 p-3 border border-purple-200 text-xs space-y-1">
                  <span className="font-bold text-purple-900 block">Lời thoại gốc (Transcript):</span>
                  <p className="font-medium text-slate-800">{currentQ.transcriptOriginal}</p>
                  <p className="text-slate-500 italic">{currentQ.transcriptVi}</p>
                </div>
              )}
            </div>
          )}

          {/* 4. ACTION BAR */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium">
              ChMany Universal Game Engine v2.0
            </span>

            {!evalResult ? (
              <Button
                onClick={handleSubmitAnswer}
                disabled={
                  evaluating ||
                  (currentQ.questionType === "sentence_order"
                    ? assembledWords.length === 0
                    : !selectedOption)
                }
                className="h-10 px-5 bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs sm:text-sm cursor-pointer shadow-xs gap-1.5"
              >
                {evaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang chấm điểm...</span>
                  </>
                ) : (
                  <>
                    <span>Kiểm Tra Đáp Án</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            ) : !sessionSummary ? (
              <Button
                onClick={handleNextQuestion}
                className="h-10 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm cursor-pointer shadow-xs gap-1.5"
              >
                <span>Câu Tiếp Theo</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* 5. SESSION SUMMARY MODAL OVERLAY (UPON COMPLETION) */}
      {sessionSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 text-center animate-in zoom-in-95">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-amber-400 to-amber-500 text-white mx-auto shadow-lg">
              <Trophy className="h-8 w-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-900">
                Chúc Mừng Hoàn Thành!
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {sessionSummary.performanceEvaluationVi}
              </p>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-indigo-50/70 p-3 border border-indigo-100 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Tổng Điểm</span>
                <span className="text-xl font-black text-indigo-700">{sessionSummary.finalScore}</span>
              </div>
              <div className="rounded-2xl bg-amber-50/70 p-3 border border-amber-100 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">XP Nhận Được</span>
                <span className="text-xl font-black text-amber-600">+{sessionSummary.totalXpAwarded}</span>
              </div>
              <div className="rounded-2xl bg-emerald-50/70 p-3 border border-emerald-100 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Chính Xác</span>
                <span className="text-xl font-black text-emerald-600">{sessionSummary.accuracyPercentage}%</span>
              </div>
            </div>

            {/* Unlocked Achievements */}
            {sessionSummary.unlockedAchievements.length > 0 && (
              <div className="rounded-2xl bg-purple-50 p-3.5 border border-purple-200 text-left space-y-2">
                <span className="text-[11px] font-bold text-purple-900 uppercase flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-purple-600" />
                  <span>Mở khóa huy hiệu mới:</span>
                </span>
                {sessionSummary.unlockedAchievements.map((ach, aIdx) => (
                  <div key={aIdx} className="flex items-center gap-2 text-xs font-bold text-purple-950">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    <span>{ach.titleVi} (+{ach.rewardXp} XP)</span>
                  </div>
                ))}
              </div>
            )}

            {/* Weak topics notification */}
            {sessionSummary.weakTopics.length > 0 && (
              <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200 text-left text-xs text-slate-700 space-y-1">
                <span className="font-bold text-slate-900 block">Đã ghi nhận vào Lịch ôn tập SRS:</span>
                <div className="flex flex-wrap gap-1">
                  {sessionSummary.weakTopics.map((wt, wIdx) => (
                    <span key={wIdx} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[10px] font-semibold">
                      {wt}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => router.push(`/gamezone/games/${session.gameId}`)}
                className="flex-1 font-bold text-xs h-11"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                <span>Chơi Lại Màn Này</span>
              </Button>
              <Button
                onClick={() => router.push("/gamezone")}
                className="flex-1 bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs h-11"
              >
                <span>Về GameZone Lobby</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 6. EXIT CONFIRMATION MODAL */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4 text-center border border-slate-200">
            <h3 className="font-bold text-base text-slate-900">Bạn muốn rời khỏi trò chơi?</h3>
            <p className="text-xs text-slate-600">
              Tiến độ của các câu chưa nộp sẽ không được tính điểm. Bạn có chắc chắn muốn thoát?
            </p>
            <div className="flex items-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 text-xs"
              >
                Tiếp Tục Chơi
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => router.push("/gamezone")}
                className="flex-1 text-xs"
              >
                Rời Khỏi
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

