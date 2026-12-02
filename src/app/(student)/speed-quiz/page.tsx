"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { VocabularyDifficultyTier, VocabularyItem } from "@/types";
import { inferVocabularyDifficultyTier } from "@/lib/vocabulary/vocab-quality-validator";
import { DIFFICULTY_LABEL_VI } from "@/services/srs/smart-flashcard-engine";
import { playSpeech } from "@/lib/speech";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import confetti from "canvas-confetti";
import {
  Zap,
  Volume2,
  Trophy,
  Flame,
  RotateCcw,
  Clock,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Filter,
} from "lucide-react";

interface QuestionOption {
  text: string;
  isCorrect: boolean;
}

interface SpeedQuestion {
  vocab: VocabularyItem;
  prompt: string;
  subPrompt?: string;
  options: QuestionOption[];
}

export default function SpeedQuizPage() {
  const { user } = useAuthStore();
  const { activeLanguage } = useRouteLanguage();
  const [vocabList, setVocabList] = useState<VocabularyItem[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<VocabularyDifficultyTier | "all">("all");
  const [gameState, setGameState] = useState<"ready" | "playing" | "game_over">("ready");
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<SpeedQuestion[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [missedItems, setMissedItems] = useState<VocabularyItem[]>([]);
  const [savedMissedToSrs, setSavedMissedToSrs] = useState(false);
  const [savingMissed, setSavingMissed] = useState(false);
  const [saveMissedError, setSaveMissedError] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [autoSpeechEnabled, setAutoSpeechEnabled] = useState(true);
  const [awardedXpAmount, setAwardedXpAmount] = useState<number | null>(null);

  // Timer & Session Refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const sessionIdRef = useRef<string>(`sq_${Date.now()}`);
  const correctCountRef = useRef<number>(0);

  // Load vocabulary for current language
  useEffect(() => {
    setSelectedLevel("all");
    setSelectedTopic("all");
    setSelectedDifficulty("all");
    setGameState("ready");

    async function load() {
      const data = await browserCatalogClient.getVocabulary({ language: activeLanguage });
      setVocabList(data);
    }
    void load();
  }, [activeLanguage]);

  const availableLevels = useMemo(
    () => Array.from(new Set(vocabList.map((v) => v.levelCode).filter(Boolean))).sort(),
    [vocabList]
  );

  const availableTopics = useMemo(
    () => Array.from(new Set(vocabList.map((v) => v.topic).filter(Boolean) as string[])).sort(),
    [vocabList]
  );

  const filteredPool = useMemo(() => {
    return vocabList.filter((v) => {
      if (selectedLevel !== "all" && v.levelCode !== selectedLevel) return false;
      if (selectedTopic !== "all" && v.topic !== selectedTopic) return false;
      if (
        selectedDifficulty !== "all" &&
        inferVocabularyDifficultyTier(v) !== selectedDifficulty
      ) {
        return false;
      }
      return true;
    });
  }, [vocabList, selectedLevel, selectedTopic, selectedDifficulty]);

  // Generate question pool when starting game
  const startGame = () => {
    const activePool = filteredPool.length >= 4 ? filteredPool : vocabList;
    if (activePool.length < 4) return;

    const shuffled = [...activePool].sort(() => 0.5 - Math.random());
    const generated: SpeedQuestion[] = shuffled.map((target) => {
      const seenTranslations = new Set<string>([target.translationVi.trim().toLowerCase()]);
      const distractorSource = activePool.length >= 8 ? activePool : vocabList;
      const otherVocab = distractorSource.filter((v) => {
        if (v.id === target.id) return false;
        if (v.word.trim().toLowerCase() === target.word.trim().toLowerCase()) return false;
        const normTrans = v.translationVi.trim().toLowerCase();
        if (seenTranslations.has(normTrans)) return false;
        seenTranslations.add(normTrans);
        return true;
      });
      const wrongShuffled = otherVocab.sort(() => 0.5 - Math.random()).slice(0, 3);

      const opts: QuestionOption[] = [
        { text: target.translationVi, isCorrect: true },
        ...wrongShuffled.map((w) => ({ text: w.translationVi, isCorrect: false })),
      ].sort(() => 0.5 - Math.random());

      return {
        vocab: target,
        prompt: target.word,
        subPrompt:
          target.languageCode === "de"
            ? target.pronunciationIpa || target.pronunciation || target.dePlural
            : [target.zhPinyin, target.zhZhuyin].filter(Boolean).join(" · "),
        options: opts,
      };
    });

    setQuestions(generated);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    correctCountRef.current = 0;
    setWrongCount(0);
    setMissedItems([]);
    setSavedMissedToSrs(false);
    setAwardedXpAmount(null);
    sessionIdRef.current = `sq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setTimeLeft(60);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    setGameState("playing");

    if (generated.length > 0 && autoSpeechEnabled) {
      playSpeech(generated[0].vocab.word, activeLanguage);
    }
  };

  const handleGameOver = useCallback(() => {
    setGameState("game_over");
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    const finalCorrect = correctCountRef.current;
    if (user && studentDataReadiness.durablePersistence && finalCorrect > 0) {
      const xpToAward = Math.min(50, Math.max(10, finalCorrect * 5));
      void browserLearningClient
        .awardPracticeXp({
          amount: xpToAward,
          source: "speed_quiz",
          descriptionVi: `Hoàn thành Phản Xạ 60s (${finalCorrect} câu đúng)`,
          idempotencyKey: `speed_quiz:${sessionIdRef.current}`,
          metadata: {
            language: activeLanguage,
            correctCount: finalCorrect,
            level: selectedLevel,
            difficulty: selectedDifficulty,
          },
        })
        .then((res) => {
          if (res.xpResult?.awarded) {
            setAwardedXpAmount(xpToAward);
          }
        })
        .catch(() => {});
    }
  }, [user, activeLanguage, selectedLevel, selectedDifficulty]);

  // 60-second Countdown Timer
  useEffect(() => {
    if (gameState === "playing") {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleGameOver();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, handleGameOver]);

  const handleSelectOption = useCallback(
    (index: number) => {
      if (isAnswerChecked || gameState !== "playing") return;

      setSelectedAnswer(index);
      setIsAnswerChecked(true);

      const currentQ = questions[currentIndex];
      const isCorrect = currentQ.options[index].isCorrect;

      if (isCorrect) {
        const newStreak = streak + 1;
        setStreak(newStreak);
        if (newStreak > maxStreak) setMaxStreak(newStreak);
        setCorrectCount((prev) => {
          const next = prev + 1;
          correctCountRef.current = next;
          return next;
        });

        const bonus = Math.min(newStreak * 15, 75);
        setScore((prev) => prev + 100 + bonus);
      } else {
        setStreak(0);
        setWrongCount((prev) => prev + 1);
        setMissedItems((prev) =>
          prev.some((m) => m.id === currentQ.vocab.id) ? prev : [...prev, currentQ.vocab]
        );
      }

      setTimeout(() => {
        if (currentIndex + 1 < questions.length) {
          const nextIdx = currentIndex + 1;
          setCurrentIndex(nextIdx);
          setSelectedAnswer(null);
          setIsAnswerChecked(false);

          if (autoSpeechEnabled) {
            playSpeech(questions[nextIdx].vocab.word, activeLanguage);
          }
        } else {
          handleGameOver();
        }
      }, 450);
    },
    [
      isAnswerChecked,
      gameState,
      questions,
      currentIndex,
      streak,
      maxStreak,
      autoSpeechEnabled,
      activeLanguage,
      handleGameOver,
    ]
  );

  const handleSaveMissedToSrs = async () => {
    if (!user || missedItems.length === 0 || savingMissed || savedMissedToSrs) return;
    setSavingMissed(true);
    setSaveMissedError(null);
    try {
      const results = await Promise.allSettled(
        missedItems.slice(0, 15).map((item) =>
          browserLearningClient.recordSrsReview(
            item.id,
            "again",
            `speed_quiz_missed:${sessionIdRef.current}:${item.id}`
          )
        )
      );
      const succeeded = results.filter((r) => r.status === "fulfilled").length;
      if (succeeded === 0) {
        setSaveMissedError("Không thể đồng bộ từ sai vào lịch SRS lúc này. Vui lòng thử lại.");
        return;
      }
      if (succeeded < results.length) {
        setSaveMissedError(`Đã lưu ${succeeded}/${results.length} từ vào lịch SRS.`);
      }
      setSavedMissedToSrs(true);
    } finally {
      setSavingMissed(false);
    }
  };

  // Keyboard shortcut listener (1, 2, 3, 4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing" || isAnswerChecked) return;
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        handleSelectOption(idx);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, isAnswerChecked, handleSelectOption]);

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12 select-none">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Zap className="h-6 w-6 text-amber-500 fill-amber-400" />
              <span>Thử Thách Phản Xạ 60s</span>
            </h1>
            <Badge variant={activeLanguage === "de" ? "german" : "chinese"}>
              {activeLanguage === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Phản xạ nhanh nghĩa từ vựng trong 60 giây trên kho từ vựng chuẩn hóa đã mở rộng. Từ sai có thể đẩy thẳng vào hàng đợi ôn tập SRS!
          </p>
        </div>

        <button
          onClick={() => setAutoSpeechEnabled(!autoSpeechEnabled)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all shrink-0 ${
            autoSpeechEnabled
              ? "bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm"
              : "bg-slate-50 border-slate-200 text-slate-400"
          }`}
          title="Tự động phát âm khi hiện từ mới"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Phát âm:</span>
          <span>{autoSpeechEnabled ? "Bật" : "Tắt"}</span>
        </button>
      </div>

      {/* GAME STATE: READY */}
      {gameState === "ready" && (
        <Card className="border-slate-200 shadow-md bg-gradient-to-b from-indigo-50/40 via-white to-white rounded-2xl overflow-hidden p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner rotate-3 transform transition-transform hover:rotate-0">
            <Zap className="h-10 w-10 text-amber-500 fill-amber-400" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Sẵn Sàng Bứt Phá Tốc Độ?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Lọc theo cấp độ, chủ đề hoặc độ khó để luyện phản xạ đúng trọng tâm. Nhấn phím số [1, 2, 3, 4] để chọn đáp án tức thì!
            </p>
          </div>

          {/* Phase 1 Filter Bar: Level, Difficulty, Topic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-left space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Filter className="h-3.5 w-3.5 text-primary" />
              <span>Tùy chọn bộ từ phản xạ</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                aria-label="Lọc cấp độ phản xạ"
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
              >
                <option value="all">Tất cả cấp độ ({vocabList.length} từ)</option>
                {availableLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Cấp {lvl}
                  </option>
                ))}
              </select>

              <select
                aria-label="Lọc độ khó phản xạ"
                value={selectedDifficulty}
                onChange={(e) =>
                  setSelectedDifficulty(e.target.value as VocabularyDifficultyTier | "all")
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
              >
                <option value="all">Tất cả độ khó</option>
                <option value="easy">{DIFFICULTY_LABEL_VI.easy}</option>
                <option value="medium">{DIFFICULTY_LABEL_VI.medium}</option>
                <option value="hard">{DIFFICULTY_LABEL_VI.hard}</option>
                <option value="advanced">{DIFFICULTY_LABEL_VI.advanced}</option>
              </select>

              <select
                aria-label="Lọc chủ đề phản xạ"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
              >
                <option value="all">Tất cả chủ đề</option>
                {availableTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>
            {filteredPool.length < 4 && vocabList.length >= 4 && (
              <p className="text-[11px] text-amber-700">
                Bộ lọc hiện chỉ có {filteredPool.length} từ (cần tối thiểu 4 từ). Khi bắt đầu sẽ tự mở rộng sang toàn bộ kho từ ngôn ngữ hiện tại.
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 font-semibold block text-[11px]">Thời gian</span>
              <span className="text-base font-black text-slate-900">60 Giây</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 font-semibold block text-[11px]">Kho từ chọn</span>
              <span className="text-base font-black text-primary" data-testid="speed-quiz-pool-count">
                {filteredPool.length >= 4 ? filteredPool.length : vocabList.length} Từ
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 font-semibold block text-[11px]">Thưởng</span>
              <span className="text-base font-black text-amber-600">+50 XP</span>
            </div>
          </div>

          <Button
            onClick={startGame}
            disabled={vocabList.length < 4}
            className="w-full max-w-xs h-12 text-base font-extrabold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 hover:to-indigo-700 text-white shadow-lg rounded-xl"
          >
            Bắt Đầu Thử Thách Ngay!
          </Button>
        </Card>
      )}

      {/* GAME STATE: PLAYING */}
      {gameState === "playing" && currentQ && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div
              className={`flex items-center justify-between p-3 rounded-xl border font-bold text-xs ${
                timeLeft <= 10
                  ? "bg-red-50 border-red-200 text-red-700 animate-pulse"
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>Thời gian:</span>
              </div>
              <span className="text-base font-black font-mono">{timeLeft}s</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white font-bold text-xs text-slate-700">
              <span>Điểm số:</span>
              <span className="text-base font-black text-primary font-mono">{score}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-gradient-to-r from-amber-50 to-orange-50 font-bold text-xs text-amber-900">
              <div className="flex items-center gap-1">
                <Flame
                  className={`h-4 w-4 ${
                    streak > 0 ? "text-orange-500 fill-orange-500 animate-bounce" : "text-slate-400"
                  }`}
                />
                <span>Combo:</span>
              </div>
              <span className="text-base font-black text-orange-600 font-mono">x{streak}</span>
            </div>
          </div>

          <Card className="border-2 border-primary/20 shadow-lg bg-white rounded-2xl overflow-hidden p-6 sm:p-8 text-center space-y-3 relative">
            <div className="absolute top-3 left-4 flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Câu {currentIndex + 1} / {questions.length}</span>
              <Badge variant="outline" className="text-[10px]">
                {currentQ.vocab.levelCode}
              </Badge>
            </div>

            <button
              onClick={() => playSpeech(currentQ.vocab.word, activeLanguage)}
              className="absolute top-3 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-primary transition-colors"
              title="Nghe lại phát âm"
            >
              <Volume2 className="h-5 w-5" />
            </button>

            <div className="py-4 space-y-2">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {currentQ.prompt}
              </div>
              {currentQ.subPrompt && (
                <div className="text-sm font-semibold text-primary font-mono">
                  {currentQ.subPrompt}
                </div>
              )}
              {currentQ.vocab.topic && (
                <div className="text-[11px] text-slate-400">Chủ đề: {currentQ.vocab.topic}</div>
              )}
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              let btnStyle = "bg-white hover:bg-slate-50 border-slate-200 text-slate-800";

              if (isAnswerChecked) {
                if (option.isCorrect) {
                  btnStyle = "bg-emerald-500 text-white border-emerald-600 shadow-md font-bold";
                } else if (isSelected && !option.isCorrect) {
                  btnStyle = "bg-rose-500 text-white border-rose-600 font-bold";
                } else {
                  btnStyle = "bg-slate-100 text-slate-400 border-slate-200 opacity-60";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswerChecked}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 text-left font-semibold text-xs sm:text-sm transition-all shadow-sm ${btnStyle}`}
                >
                  <span className="flex-1 pr-2">{option.text}</span>
                  <span className="px-2 py-0.5 rounded-md bg-black/5 text-[11px] font-mono font-bold text-slate-500">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-center text-[11px] text-slate-400">
            * Mẹo: Nhấn phím [1] [2] [3] [4] trên bàn phím để trả lời siêu tốc!
          </div>
        </div>
      )}

      {/* GAME STATE: GAME OVER */}
      {gameState === "game_over" && (
        <Card className="border-slate-200 shadow-xl bg-white rounded-2xl overflow-hidden p-8 text-center space-y-6 animate-in zoom-in-95 duration-200">
          <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Trophy className="h-10 w-10 text-amber-500 fill-amber-400" />
          </div>

          <div className="space-y-1">
            <Badge className="bg-amber-100 text-amber-800 border-amber-300 font-bold px-3 py-1 text-xs">
              HOÀN THÀNH THỬ THÁCH
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Điểm Số Của Bạn: <span className="text-primary font-mono">{score}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {awardedXpAmount
                ? `Phản xạ từ vựng xuất sắc! Đã lưu +${awardedXpAmount} XP thành tích lên máy chủ.`
                : "Phản xạ từ vựng xuất sắc! Hãy tiếp tục luyện tập để nâng cao điểm số."}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-xs">
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
              <span className="text-emerald-700 font-semibold block text-[11px]">Đúng</span>
              <span className="text-xl font-black text-emerald-800">{correctCount}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100">
              <span className="text-rose-700 font-semibold block text-[11px]">Sai</span>
              <span className="text-xl font-black text-rose-800">{wrongCount}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-100">
              <span className="text-amber-700 font-semibold block text-[11px]">Combo Cao Nhất</span>
              <span className="text-xl font-black text-amber-800">x{maxStreak}</span>
            </div>
          </div>

          {/* Missed words review & 1-click push to SRS */}
          {missedItems.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 text-left space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-rose-900">
                  Các từ cần ôn lại ({missedItems.length} từ):
                </span>
                {user && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={savingMissed || savedMissedToSrs}
                    onClick={() => void handleSaveMissedToSrs()}
                    className="h-7 text-[11px] gap-1 border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
                  >
                    {savedMissedToSrs ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Đã thêm vào lịch SRS</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        <span>{savingMissed ? "Đang lưu..." : "Đẩy vào hàng đợi SRS"}</span>
                      </>
                    )}
                  </Button>
                )}
              </div>
              {saveMissedError && (
                <p className="text-[11px] font-medium text-rose-700">{saveMissedError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {missedItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg bg-white border border-rose-100 px-3 py-2 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{item.word}</span>
                      <span className="text-slate-500 block text-[11px]">{item.translationVi}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => playSpeech(item.word, activeLanguage)}
                      className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-primary shrink-0"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
            <Button
              onClick={startGame}
              className="flex-1 font-bold text-xs gap-1.5 h-10 bg-primary hover:bg-primary/95 text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Chơi lại ván mới</span>
            </Button>
            <Link href="/vocabulary" className="flex-1">
              <Button variant="outline" className="w-full font-bold text-xs gap-1.5 h-10">
                <span>Về sổ từ SRS</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
