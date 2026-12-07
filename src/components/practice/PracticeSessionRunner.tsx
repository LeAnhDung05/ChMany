"use client";

import { useEffect } from "react";
import {
  evaluatePracticeAnswer,
  type GeneratedPracticeItem,
} from "@/lib/practice/practice-types";
import {
  formatDurationClock,
  getPracticeSkillLabelVi,
} from "@/lib/practice/practice-selectors";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { SentenceReorderWidget } from "@/components/shared/SentenceReorderWidget";
import {
  extractWordOrderTokens,
  getGermanAcceptedPreviewVariants,
} from "@/lib/grammar/german-word-order";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { LanguageCode } from "@/types";
import { ArrowRight, CheckCircle2, Clock, XCircle } from "lucide-react";

const DE_UMLAUTS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"];

interface PracticeSessionRunnerProps {
  activeLanguage: LanguageCode;
  currentQuestion: GeneratedPracticeItem;
  currentIndex: number;
  totalQuestions: number;
  elapsedSeconds: number;
  textAnswer: string;
  onChangeTextAnswer: (value: string) => void;
  submittedAnswer: string | null;
  isCurrentCorrect: boolean | null;
  onSubmitAnswer: (answer: string) => void;
  onNextQuestion: () => void;
  onExitSession: () => void;
}

export function PracticeSessionRunner({
  activeLanguage,
  currentQuestion,
  currentIndex,
  totalQuestions,
  elapsedSeconds,
  textAnswer,
  onChangeTextAnswer,
  submittedAnswer,
  isCurrentCorrect,
  onSubmitAnswer,
  onNextQuestion,
  onExitSession,
}: PracticeSessionRunnerProps) {
  const isGerman = activeLanguage === "de";
  const progressPercent = Math.round(((currentIndex + 1) / Math.max(1, totalQuestions)) * 100);

  // Keyboard shortcuts: 1-4 for choice options, Enter to advance after submitting
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (submittedAnswer !== null && event.key === "Enter" && !isTyping) {
        event.preventDefault();
        onNextQuestion();
        return;
      }

      if (
        !isTyping &&
        submittedAnswer === null &&
        currentQuestion.inputType === "choice" &&
        currentQuestion.options
      ) {
        const idx = Number(event.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length) {
          event.preventDefault();
          onSubmitAnswer(currentQuestion.options[idx]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentQuestion, onNextQuestion, onSubmitAnswer, submittedAnswer]);

  return (
    <Card className="max-w-3xl mx-auto border-slate-200 shadow-sm bg-white overflow-hidden">
      <CardHeader className="p-4 sm:p-5 bg-slate-50/90 border-b border-slate-100 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={isGerman ? "german" : "chinese"} className="tabular-nums">
              Câu {currentIndex + 1} / {totalQuestions}
            </Badge>
            <Badge variant="outline" className="text-[10px] bg-white">
              {getPracticeSkillLabelVi(currentQuestion.skill)}
            </Badge>
            <Badge variant="outline" className="text-[10px] bg-white">
              {currentQuestion.topicLabel}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-slate-600 inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-primary" />
              {formatDurationClock(elapsedSeconds)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onExitSession}
              className="text-xs h-7 text-slate-500 hover:text-slate-900"
            >
              Thoát
            </Button>
          </div>
        </div>
        <Progress value={progressPercent} className="h-2" />
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-5">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
          {currentQuestion.promptVi}
        </h3>

        {currentQuestion.passageText && (
          <div
            lang={activeLanguage}
            className={cn(
              "rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:text-base font-medium text-slate-800 leading-relaxed whitespace-pre-line",
              !isGerman && "font-chinese"
            )}
          >
            {currentQuestion.passageText}
          </div>
        )}

        {currentQuestion.audioText && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
            <AudioPronounceButton
              text={currentQuestion.audioText}
              language={activeLanguage}
              showSlowToggle={true}
              size="md"
              label="Nghe âm thanh mẫu"
            />
            <span className="text-xs text-slate-600 leading-relaxed">
              Bạn có thể bấm nghe lại nhiều lần hoặc bật tốc độ chậm (0.75x) để bắt âm rõ hơn.
            </span>
          </div>
        )}

        {/* INPUT TYPE: CHOICE */}
        {currentQuestion.inputType === "choice" && currentQuestion.options && (
          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = submittedAnswer === opt;
              const isRightOpt = evaluatePracticeAnswer(currentQuestion, opt);
              let style =
                "border-slate-200 bg-white text-slate-800 hover:border-primary/50 hover:bg-indigo-50/30";
              if (submittedAnswer !== null) {
                if (isRightOpt) {
                  style = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
                } else if (isPicked && !isRightOpt) {
                  style = "border-rose-400 bg-rose-50 text-rose-900 font-semibold";
                } else {
                  style = "border-slate-200 bg-slate-50/60 text-slate-500";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submittedAnswer !== null}
                  onClick={() => onSubmitAnswer(opt)}
                  className={cn(
                    "w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-3",
                    style
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500">
                      {idx + 1}
                    </span>
                    <span
                      lang={activeLanguage}
                      className={cn("leading-relaxed", !isGerman && "font-chinese")}
                    >
                      {opt}
                    </span>
                  </div>
                  {submittedAnswer !== null && isRightOpt && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  )}
                  {submittedAnswer !== null && isPicked && !isRightOpt && (
                    <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
            {submittedAnswer === null && (
              <p className="text-[11px] text-slate-400 pt-1">
                Mẹo: Nhấn phím <kbd className="rounded border border-slate-200 px-1 py-0.5 font-mono text-[10px]">1</kbd>–
                <kbd className="rounded border border-slate-200 px-1 py-0.5 font-mono text-[10px]">
                  {currentQuestion.options.length}
                </kbd>{" "}
                để chọn nhanh đáp án.
              </p>
            )}
          </div>
        )}

        {/* INPUT TYPE: TEXT */}
        {currentQuestion.inputType === "text" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitAnswer(textAnswer);
            }}
            className="space-y-3"
          >
            {isGerman && (
              <div className="flex flex-wrap items-center gap-1.5" aria-label="Phím tắt ký tự tiếng Đức">
                <span className="text-[11px] text-slate-500 mr-1">Ký tự Đức:</span>
                {DE_UMLAUTS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    disabled={submittedAnswer !== null}
                    onClick={() => onChangeTextAnswer(`${textAnswer}${ch}`)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 disabled:opacity-50"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                value={textAnswer}
                onChange={(e) => onChangeTextAnswer(e.target.value)}
                disabled={submittedAnswer !== null}
                placeholder={
                  isGerman ? "Nhập câu hoặc từ tiếng Đức..." : "Nhập chữ Hán hoặc Pinyin..."
                }
                className={cn("h-11 text-sm flex-1", !isGerman && "font-chinese")}
              />
              <Button
                type="submit"
                disabled={submittedAnswer !== null || !textAnswer.trim()}
                className="h-11 px-5 text-xs font-bold shrink-0"
              >
                Kiểm tra
              </Button>
            </div>
          </form>
        )}

        {/* INPUT TYPE: TILES */}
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
              currentQuestion.mode === "dialogue_order" ? " | " : isGerman ? " " : ""
            }
            numbered={currentQuestion.mode === "dialogue_order"}
            disabled={submittedAnswer !== null}
            submitLabel="Kiểm tra đáp án"
            onSubmit={(assembled) => onSubmitAnswer(assembled)}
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
          <div className="pt-1 flex justify-end">
            <Button
              type="button"
              size="sm"
              onClick={onNextQuestion}
              className="gap-1.5 text-xs font-bold"
            >
              <span>
                {currentIndex + 1 < totalQuestions ? "Câu tiếp theo" : "Xem tổng kết kết quả"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* FEEDBACK & EXPLANATION (non-tiles) */}
        {submittedAnswer !== null && currentQuestion.inputType !== "tiles" && (
          <div
            role="status"
            className={cn(
              "rounded-xl border p-4 space-y-2.5 text-xs leading-relaxed",
              isCurrentCorrect
                ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                : "border-amber-200 bg-amber-50 text-amber-950"
            )}
          >
            <div className="font-bold flex items-center gap-1.5">
              {isCurrentCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Chính xác! Rất tốt.</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  <span>
                    Chưa chính xác. Đáp án đúng:{" "}
                    <span lang={activeLanguage} className={!isGerman ? "font-chinese" : undefined}>
                      {currentQuestion.correctAnswer}
                    </span>
                  </span>
                </>
              )}
            </div>
            <p className="text-slate-700">{currentQuestion.explanationVi}</p>

            <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
              <Button
                type="button"
                size="sm"
                onClick={onNextQuestion}
                className="gap-1.5 text-xs font-bold"
              >
                <span>
                  {currentIndex + 1 < totalQuestions ? "Câu tiếp theo" : "Xem tổng kết kết quả"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <span className="text-[11px] text-slate-500">Nhấn Enter để tiếp tục</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
