"use client";

import { useEffect, useMemo, useState } from "react";
import type { LanguageCode, ReviewRating, VocabularyReview } from "@/types";
import type { GuidedRecallFallbackCard } from "@/lib/learning-loop/step-content-builder";
import { getSM2IntervalPreview } from "@/services/srs/sm2";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { GuidedStepShell } from "../GuidedStepShell";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, CheckCircle2, Sparkles } from "lucide-react";

interface RecallStepProps {
  minutes: number;
  languageCode: LanguageCode;
  chineseScript: "simplified" | "traditional";
  titleVi: string;
  srsQueue: VocabularyReview[];
  previouslyReviewed?: number;
  fallbackCards: GuidedRecallFallbackCard[];
  isSaving: boolean;
  onRateSrs: (vocabularyId: string, rating: ReviewRating) => Promise<boolean>;
  onFinishSession: () => void;
  onBack: () => void;
}

export function RecallStep({
  minutes,
  languageCode,
  chineseScript,
  titleVi,
  srsQueue,
  previouslyReviewed = 0,
  fallbackCards,
  isSaving,
  onRateSrs,
  onFinishSession,
  onBack,
}: RecallStepProps) {
  const isGerman = languageCode === "de";
  const { mistakes, hydrateFromStorage } = useMistakeNotebookStore();

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  // Prioritize recent missed questions from Practice into fallback Recall cards
  const fallbackPool = useMemo(() => {
    const recentLangMistakes = mistakes
      .filter((m) => m.languageCode === languageCode)
      .slice(0, 2)
      .map<GuidedRecallFallbackCard>((m) => ({
        id: `mistake_recall_${m.id}`,
        promptFront: m.prompt,
        answerVi: m.correctAnswer,
        example: m.explanationVi,
      }));
    const existingPrompts = new Set(recentLangMistakes.map((c) => c.promptFront.toLowerCase()));
    const dedupedFallback = fallbackCards.filter(
      (c) => !existingPrompts.has(c.promptFront.toLowerCase())
    );
    return [...recentLangMistakes, ...dedupedFallback];
  }, [mistakes, languageCode, fallbackCards]);

  // Freeze the deck while answers update the notebook, so the next card cannot be skipped.
  const [frozenDeck, setFrozenDeck] = useState<GuidedRecallFallbackCard[] | null>(null);
  const prioritizedFallbackCards = frozenDeck ?? fallbackPool.slice(0, Math.max(2, minutes + 1));
  const hasRealSrs = srsQueue.length > 0 || previouslyReviewed > 0;
  const totalCards = hasRealSrs ? srsQueue.length : prioritizedFallbackCards.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [ratedVocabIds, setRatedVocabIds] = useState<Set<string>>(new Set());

  const isDoneCards = totalCards === 0 || completedCount >= totalCards;

  const currentSrs = hasRealSrs ? srsQueue[currentIndex] : undefined;
  const currentFallback = !hasRealSrs ? prioritizedFallbackCards[currentIndex] : undefined;
  const isMistakeCard = Boolean(currentFallback?.id.startsWith("mistake_recall_"));

  const sm2Intervals = useMemo(() => {
    if (!currentSrs) return null;
    return getSM2IntervalPreview({
      repetitionCount: currentSrs.repetitionCount ?? 0,
      intervalDays: currentSrs.intervalDays ?? 0,
      easeFactor: currentSrs.easeFactor ?? 2.5,
    });
  }, [currentSrs]);

  const frontWord = hasRealSrs
    ? !isGerman && chineseScript === "traditional"
      ? currentSrs?.vocabulary?.zhTraditional || currentSrs?.vocabulary?.word || ""
      : currentSrs?.vocabulary?.zhSimplified || currentSrs?.vocabulary?.word || ""
    : !isGerman && chineseScript === "traditional" && currentFallback?.traditional
      ? currentFallback.traditional
      : currentFallback?.promptFront || "";

  const frontPronunciation = hasRealSrs
    ? currentSrs?.vocabulary?.zhPinyin ||
      currentSrs?.vocabulary?.pronunciationIpa ||
      currentSrs?.vocabulary?.pronunciation ||
      ""
    : currentFallback?.pronunciation || "";

  const backMeaning = hasRealSrs
    ? currentSrs?.vocabulary?.translationVi || ""
    : currentFallback?.answerVi || "";

  const backExample = hasRealSrs
    ? currentSrs?.vocabulary?.exampleSentence || ""
    : currentFallback?.example || "";

  const handleRateRealSrs = async (rating: ReviewRating) => {
    if (!currentSrs?.vocabularyId || ratingBusy) return;
    if (ratedVocabIds.has(currentSrs.vocabularyId)) return;
    setRatingBusy(true);
    const ok = await onRateSrs(currentSrs.vocabularyId, rating);
    setRatingBusy(false);
    if (!ok) return;

    setRatedVocabIds((prev) => {
      const next = new Set(prev);
      next.add(currentSrs.vocabularyId);
      return next;
    });
    const nextDone = completedCount + 1;
    setCompletedCount(nextDone);
    setIsFlipped(false);
    if (currentIndex + 1 < srsQueue.length) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleFallbackNext = (recalled: boolean) => {
    if (!currentFallback) return;
    setFrozenDeck(prioritizedFallbackCards);
    const notebook = useMistakeNotebookStore.getState();
    if (!recalled) {
      notebook.recordMistake({ languageCode, prompt: currentFallback.promptFront,
        correctAnswer: currentFallback.answerVi, explanationVi: currentFallback.example, source: "learning_loop" });
    } else if (isMistakeCard) {
      notebook.recordCorrectRecall(currentFallback.id.slice("mistake_recall_".length));
    }
    const nextDone = completedCount + 1;
    setCompletedCount(nextDone);
    setIsFlipped(false);
    if (currentIndex + 1 < prioritizedFallbackCards.length) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  return (
    <GuidedStepShell
      stepNumber={5}
      stepTitleVi={titleVi}
      stepSubtitleVi={
        hasRealSrs
          ? "Thử nhớ trước khi lật thẻ. Câu trả lời của bạn quyết định lần ôn tiếp theo."
          : "Tự trả lời rồi lật thẻ. Lưu câu bạn chưa nhớ vào sổ ôn tập."
      }
      estimatedMinutes={minutes}
      primaryLabel="Hoàn tất phiên học"
      primaryDisabled={!isDoneCards}
      isSaving={isSaving || ratingBusy}
      onPrimary={onFinishSession}
      onBack={onBack}
    >
      {isDoneCards ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-2">
          <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
          <p className="text-sm font-bold text-emerald-950">
            Bạn đã hoàn tất phần Nhớ lại ({previouslyReviewed + completedCount}/{previouslyReviewed + totalCards} thẻ)!
          </p>
          <p className="text-xs text-emerald-800">
            Bấm <strong>Hoàn tất phiên học</strong> bên dưới để lưu tổng kết và nhận XP.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-w-lg mx-auto">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <Badge variant="outline" className="text-[11px] gap-1">
              <Sparkles className="h-3 w-3 text-primary" />
              <span>{hasRealSrs ? "Thẻ đến hạn" : "Tự kiểm tra"}</span>
            </Badge>
            <span>
              Thẻ <strong>{previouslyReviewed + currentIndex + 1}/{previouslyReviewed + totalCards}</strong>
            </span>
          </div>

          <div
            onClick={() => !isFlipped && setIsFlipped(true)}
            className={`rounded-2xl border-2 p-6 text-center transition-all min-h-[210px] flex flex-col items-center justify-center space-y-3 ${
              isFlipped
                ? "border-primary/30 bg-indigo-50/30"
                : "border-slate-200 bg-white cursor-pointer hover:border-primary/40"
            }`}
          >
            {isMistakeCard && (
              <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-900 text-[11px]">
                Ưu tiên ôn lại · Câu từng làm sai
              </Badge>
            )}
            <div className="flex items-center justify-center gap-2">
              <span
                className={`text-2xl sm:text-3xl font-extrabold text-slate-900 ${
                  !isGerman ? "font-chinese" : ""
                }`}
              >
                {frontWord}
              </span>
              {!isMistakeCard && <div onClick={(e) => e.stopPropagation()}>
                <AudioPronounceButton
                  text={frontWord}
                  language={languageCode}
                  variant={!isGerman && chineseScript === "traditional" ? "taiwan" : "standard"}
                  size="sm"
                />
              </div>}
            </div>

            {!isFlipped ? (
              <div className="pt-2 space-y-2">
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Thử trả lời trước khi lật thẻ</span>
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setIsFlipped(true)}
                  className="text-xs font-semibold"
                >
                  Lật xem đáp án
                </Button>
              </div>
            ) : (
              <div className="space-y-2 pt-2 border-t border-slate-200/80 w-full">
                {frontPronunciation && (
                  <p className="text-xs font-mono text-slate-500">{frontPronunciation}</p>
                )}
                <p className="text-lg font-extrabold text-primary">{backMeaning}</p>
                {backExample && (
                  <p className="text-xs text-slate-600 bg-white rounded-lg p-2.5 border border-slate-100">
                    {backExample}
                  </p>
                )}
              </div>
            )}
          </div>

          {isFlipped && (
            hasRealSrs ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-testid="recall-sm2-rating-bar">
                {(
                  [
                    {
                      rating: "again" as const,
                      label: "Quên",
                      sub: sm2Intervals?.again.labelVi ?? "1 ngày",
                      cls: "border-red-200 bg-red-50 text-red-800 hover:bg-red-100",
                    },
                    {
                      rating: "hard" as const,
                      label: "Khó",
                      sub: sm2Intervals?.hard.labelVi ?? "1 ngày",
                      cls: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
                    },
                    {
                      rating: "good" as const,
                      label: "Nhớ tốt",
                      sub: sm2Intervals?.good.labelVi ?? "1 ngày",
                      cls: "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100",
                    },
                    {
                      rating: "easy" as const,
                      label: "Dễ",
                      sub: sm2Intervals?.easy.labelVi ?? "3 ngày",
                      cls: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
                    },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.rating}
                    type="button"
                    data-testid={`recall-rate-${btn.rating}`}
                    disabled={ratingBusy}
                    onClick={() => void handleRateRealSrs(btn.rating)}
                    className={`rounded-xl border p-2.5 text-center transition-colors ${btn.cls}`}
                  >
                    <div className="text-xs font-bold">{btn.label}</div>
                    <div className="text-[10px] opacity-80">Ôn sau {btn.sub}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleFallbackNext(false)}
                  className="text-xs font-semibold border-amber-300 text-amber-800 hover:bg-amber-50"
                >
                  Lưu để ôn lại
                </Button>
                <Button
                  type="button"
                  onClick={() => handleFallbackNext(true)}
                  className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Mình tự nhớ được
                </Button>
              </div>
            )
          )}
        </div>
      )}
    </GuidedStepShell>
  );
}
