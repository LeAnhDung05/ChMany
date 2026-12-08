"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
  Zap,
} from "lucide-react";
import {
  isSentenceBuilderMatch,
  type ActiveDrillItem,
} from "@/lib/learning/active-drills";
import { playSpeech, stopSpeech } from "@/lib/speech";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";
import {
  useMistakeNotebookStore,
  type MistakeSource,
} from "@/stores/mistake-notebook-store";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ActiveDrillDeckProps {
  drills: ActiveDrillItem[];
  source: MistakeSource;
  chineseScript?: "simplified" | "traditional";
  onComplete?: (stats: { correct: number; total: number }) => void;
}

export function ActiveDrillDeck({
  drills,
  source,
  chineseScript = "simplified",
  onComplete,
}: ActiveDrillDeckProps) {
  const { hidePinyin, toggleHidePinyin, hydrateFromStorage } = useStudyPreferencesStore();
  const { recordMistake } = useMistakeNotebookStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedTokenIndexes, setSelectedTokenIndexes] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const current = drills[currentIndex];
  const isGerman = current?.languageCode === "de";

  // Reset per-card interaction state & start 8s timer for quick_response
  useEffect(() => {
    stopSpeech();
    setSelectedTokenIndexes([]);
    setSelectedOption(null);
    setSubmitted(false);
    setIsCurrentCorrect(false);
    setSecondsLeft(current?.timerSeconds ?? null);
  }, [currentIndex, current?.id, current?.timerSeconds]);

  // Countdown tick for quick_response drills
  useEffect(() => {
    if (submitted || secondsLeft === null || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, submitted]);

  if (drills.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="p-6 text-center text-xs text-muted-foreground">
          Chưa đủ câu mẫu để tạo bộ bài tập ghép câu & phản xạ cho bài này.
        </CardContent>
      </Card>
    );
  }

  const speak = (text: string, rate = 0.95) => {
    if (!current) return;
    playSpeech(text, current.languageCode, rate, undefined, {
      variant: !isGerman && chineseScript === "traditional" ? "taiwan" : "standard",
    });
  };

  const evaluateResult = (correct: boolean, userWrongAnswer?: string) => {
    setSubmitted(true);
    setIsCurrentCorrect(correct);
    if (correct) {
      setCorrectCount((c) => c + 1);
    } else {
      setMistakeCount((m) => m + 1);
      recordMistake({
        languageCode: current.languageCode,
        prompt:
          current.type === "sentence_builder"
            ? `Ghép câu: "${current.translationVi}"`
            : current.type === "quick_response" && current.promptNative
              ? `Phản xạ đáp lại: "${current.promptNative}"`
              : current.instructionVi,
        correctAnswer: current.correctAnswer,
        userWrongAnswer,
        explanationVi: current.explanationVi,
        source,
      });
    }
  };

  const handleSubmitBuilder = () => {
    if (!current?.shuffledTokens || !current.expectedTokens || submitted) return;
    const builtTokens = selectedTokenIndexes.map((idx) => current.shuffledTokens![idx]);
    const ok = isSentenceBuilderMatch(
      builtTokens,
      current.expectedTokens,
      current.languageCode
    );
    evaluateResult(
      ok,
      current.languageCode === "de" ? builtTokens.join(" ") : builtTokens.join("")
    );
  };

  const handleSelectOption = (option: string) => {
    if (submitted) return;
    setSelectedOption(option);
    const ok = option === current.correctAnswer;
    evaluateResult(ok, option);
  };

  const handleNext = () => {
    if (currentIndex + 1 < drills.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      setFinished(true);
      onComplete?.({ correct: correctCount, total: drills.length });
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setCorrectCount(0);
    setMistakeCount(0);
    setFinished(false);
  };

  if (finished) {
    const accuracy = Math.round((correctCount / Math.max(1, drills.length)) * 100);
    return (
      <Card data-testid="active-drill-summary" className="border-primary/30 bg-card">
        <CardContent className="p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-foreground">
              Hoàn thành vòng Luyện Thực Chiến!
            </h3>
            <p className="text-xs text-muted-foreground">
              Bạn đúng <strong className="text-primary">{correctCount}/{drills.length}</strong> câu ({accuracy}%).
              {mistakeCount > 0
                ? ` ${mistakeCount} câu sai đã tự động lưu vào Sổ lỗi sai để bạn ôn lại sau.`
                : " Không sai câu nào — phản xạ cực sắc!"}
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleRestart} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Luyện lại vòng thực chiến</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const progressPct = Math.round(((currentIndex + (submitted ? 1 : 0)) / drills.length) * 100);

  return (
    <Card data-testid="active-drill-deck" className="border-border bg-card overflow-hidden">
      {/* Progress & Meta Bar */}
      <div className="border-b border-border/80 bg-muted/35 px-4 sm:px-5 py-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px] font-extrabold gap-1">
              {current.type === "sentence_builder" ? (
                <Layers className="h-3 w-3" />
              ) : current.type === "blind_audio" ? (
                <Headphones className="h-3 w-3" />
              ) : (
                <Zap className="h-3 w-3" />
              )}
              <span>{current.badgeVi}</span>
            </Badge>
            <span className="text-xs font-bold text-muted-foreground tabular-nums">
              Thẻ {currentIndex + 1} / {drills.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isGerman && (
              <button
                type="button"
                onClick={toggleHidePinyin}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
              >
                {hidePinyin ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                <span>{hidePinyin ? "Hiện Pinyin" : "Ẩn Pinyin"}</span>
              </button>
            )}
            {secondsLeft !== null && !submitted && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums",
                  secondsLeft <= 3
                    ? "bg-destructive/15 text-destructive"
                    : "bg-accent text-primary"
                )}
              >
                <Clock className="h-3 w-3" />
                <span>{secondsLeft > 0 ? `${secondsLeft}s` : "Hết 8s — vẫn trả lời được"}</span>
              </span>
            )}
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="warm-progress-gradient h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
      </div>

      <CardContent className="p-5 sm:p-6 space-y-5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {current.instructionVi}
        </p>

        {/* TYPE 1: SENTENCE BUILDER */}
        {current.type === "sentence_builder" && current.shuffledTokens && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-1">
              <div className="text-[11px] font-semibold text-muted-foreground">
                Diễn đạt câu sau sang {isGerman ? "Tiếng Đức" : "Tiếng Trung"}:
              </div>
              <div className="text-base font-extrabold text-foreground">
                “{current.translationVi}”
              </div>
            </div>

            {/* Assembly Answer Slot */}
            <div
              data-testid="sentence-builder-slot"
              className="min-h-[60px] rounded-2xl border-2 border-dashed border-border bg-background/60 p-3 flex flex-wrap items-center gap-2"
            >
              {selectedTokenIndexes.length === 0 ? (
                <span className="text-xs text-muted-foreground">
                  Chạm từng mảnh từ bên dưới để ghép câu hoàn chỉnh...
                </span>
              ) : (
                selectedTokenIndexes.map((tokenIdx, pos) => (
                  <button
                    key={`${tokenIdx}_${pos}`}
                    type="button"
                    disabled={submitted}
                    onClick={() =>
                      setSelectedTokenIndexes((prev) => prev.filter((_, idx) => idx !== pos))
                    }
                    className={cn(
                      "rounded-xl border border-primary/40 bg-accent px-3 py-1.5 text-sm font-bold text-primary transition-transform hover:scale-[1.02]",
                      !isGerman && "font-chinese text-base"
                    )}
                  >
                    {current.shuffledTokens![tokenIdx]}
                  </button>
                ))
              )}
            </div>

            {/* Shuffled Word Bank */}
            <div className="flex flex-wrap gap-2" data-testid="sentence-builder-bank">
              {current.shuffledTokens.map((token, idx) => {
                const used = selectedTokenIndexes.includes(idx);
                return (
                  <button
                    key={`${token}_${idx}`}
                    type="button"
                    disabled={used || submitted}
                    onClick={() => setSelectedTokenIndexes((prev) => [...prev, idx])}
                    className={cn(
                      "rounded-xl border px-3.5 py-2 text-sm font-bold transition-all",
                      !isGerman && "font-chinese text-base",
                      used
                        ? "border-border/40 bg-muted/40 text-transparent select-none cursor-default"
                        : "border-border bg-card text-foreground shadow-2xs hover:border-primary/45 hover:bg-accent/40 active:scale-95"
                    )}
                  >
                    {token}
                  </button>
                );
              })}
            </div>

            {!submitted && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedTokenIndexes([])}
                  disabled={selectedTokenIndexes.length === 0}
                  className="text-xs"
                >
                  Xếp lại
                </Button>
                <Button
                  type="button"
                  size="sm"
                  data-testid="sentence-builder-submit"
                  onClick={handleSubmitBuilder}
                  disabled={selectedTokenIndexes.length === 0}
                >
                  Kiểm tra câu ghép
                </Button>
              </div>
            )}
          </div>
        )}

        {/* TYPE 2: BLIND AUDIO */}
        {current.type === "blind_audio" && current.options && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-primary/25 bg-accent/50 p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => speak(current.targetNative, 0.95)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm hover:opacity-95 transition-opacity"
                  aria-label="Phát âm câu nghe mù"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
                <div>
                  <div className="text-sm font-extrabold text-foreground">
                    {submitted ? current.targetNative : "Đã ẩn chữ để luyện tai nghe thật"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {submitted
                      ? !isGerman && !hidePinyin && current.targetPinyin
                        ? current.targetPinyin
                        : "Nghe lại để đối chiếu phát âm bản xứ"
                      : "Bấm nút loa để nghe tốc độ chuẩn hoặc chậm 0.72x"}
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => speak(current.targetNative, 0.72)}
                className="h-8 text-xs shrink-0"
              >
                Nghe chậm 0.7x
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {current.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = opt === current.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleSelectOption(opt)}
                    className={cn(
                      "rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all",
                      submitted
                        ? isRight
                          ? "border-primary bg-accent text-primary font-bold"
                          : isSelected
                            ? "border-destructive bg-destructive/10 text-destructive"
                            : "border-border bg-card opacity-55"
                        : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TYPE 3: QUICK RESPONSE (8s) */}
        {current.type === "quick_response" && current.options && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-muted/45 p-4 flex items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Người bản xứ vừa hỏi:
                </span>
                <p
                  lang={current.languageCode}
                  className={cn(
                    "text-base font-extrabold text-foreground",
                    !isGerman && "font-chinese text-lg"
                  )}
                >
                  “{current.promptNative}”
                </p>
                {submitted && current.promptTranslationVi && (
                  <p className="text-xs text-muted-foreground">{current.promptTranslationVi}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => speak(current.promptNative ?? current.targetNative)}
                aria-label="Nghe câu hỏi"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary hover:bg-accent"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {current.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = opt === current.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleSelectOption(opt)}
                    className={cn(
                      "rounded-2xl border px-4 py-3 text-left text-sm font-bold transition-all",
                      !isGerman && "font-chinese text-base",
                      submitted
                        ? isRight
                          ? "border-primary bg-accent text-primary"
                          : isSelected
                            ? "border-destructive bg-destructive/10 text-destructive"
                            : "border-border bg-card opacity-55"
                        : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TYPE 4: SPOT & FIX (der/die/das OR Hanzi) */}
        {current.type === "spot_fix" && current.options && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-muted/45 p-5 text-center space-y-2">
              <div
                lang={current.languageCode}
                className={cn(
                  "text-2xl font-extrabold text-foreground",
                  !isGerman && "font-chinese text-3xl"
                )}
              >
                {isGerman ? current.targetNative.replace(/^(der|die|das)\s+/i, "___ ") : current.targetNative}
              </div>
              {!isGerman && !hidePinyin && current.targetPinyin && (
                <div className="text-xs font-semibold text-primary">{current.targetPinyin}</div>
              )}
              {isGerman && (
                <div className="text-xs text-muted-foreground">Nghĩa: {current.translationVi}</div>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => speak(current.targetNative)}
                className="h-7 text-xs gap-1"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Nghe phát âm</span>
              </Button>
            </div>

            <div
              className={cn(
                "grid gap-2.5",
                isGerman ? "grid-cols-3" : "grid-cols-1"
              )}
            >
              {current.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = opt === current.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleSelectOption(opt)}
                    className={cn(
                      "rounded-2xl border px-4 py-3 font-extrabold transition-all",
                      isGerman ? "text-center text-base uppercase" : "text-left text-sm",
                      submitted
                        ? isRight
                          ? "border-primary bg-accent text-primary"
                          : isSelected
                            ? "border-destructive bg-destructive/10 text-destructive"
                            : "border-border bg-card opacity-55"
                        : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Instant Feedback & Continue Bar */}
        {submitted && (
          <div
            className={cn(
              "rounded-2xl border p-4 space-y-3",
              isCurrentCorrect
                ? "border-primary/35 bg-accent/60"
                : "border-destructive/35 bg-destructive/10"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                {isCurrentCorrect ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
                )}
                <div className="space-y-1 text-xs">
                  <div className="font-extrabold text-foreground">
                    {isCurrentCorrect
                      ? "Chính xác! Phản xạ rất chắc."
                      : "Chưa đúng — câu này đã tự lưu vào Sổ lỗi sai để ôn lại."}
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{current.explanationVi}</p>
                </div>
              </div>
              <QuickSaveToSrsButton
                compact
                languageCode={current.languageCode}
                word={current.targetNative}
                meaningVi={current.translationVi}
                pronunciation={current.targetPinyin}
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                size="sm"
                data-testid="active-drill-next"
                onClick={handleNext}
                className="gap-1.5"
              >
                <span>{currentIndex + 1 < drills.length ? "Thẻ tiếp theo" : "Xem tổng kết"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
