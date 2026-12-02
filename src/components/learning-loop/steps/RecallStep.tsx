"use client";

import { useState } from "react";
import type { LanguageCode, ReviewRating, VocabularyReview } from "@/types";
import type { GuidedRecallFallbackCard } from "@/lib/learning-loop/step-content-builder";
import { GuidedStepShell } from "../GuidedStepShell";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, CheckCircle2, Sparkles } from "lucide-react";

interface RecallStepProps {
  languageCode: LanguageCode;
  chineseScript: "simplified" | "traditional";
  titleVi: string;
  srsQueue: VocabularyReview[];
  fallbackCards: GuidedRecallFallbackCard[];
  isSaving: boolean;
  onRateSrs: (vocabularyId: string, rating: ReviewRating) => Promise<boolean>;
  onFinishSession: () => void;
  onBack: () => void;
}

export function RecallStep({
  languageCode,
  chineseScript,
  titleVi,
  srsQueue,
  fallbackCards,
  isSaving,
  onRateSrs,
  onFinishSession,
  onBack,
}: RecallStepProps) {
  const isGerman = languageCode === "de";
  const hasRealSrs = srsQueue.length > 0;
  const totalCards = hasRealSrs ? srsQueue.length : fallbackCards.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [ratingBusy, setRatingBusy] = useState(false);

  const isDoneCards = totalCards === 0 || completedCount >= totalCards;

  const currentSrs = hasRealSrs ? srsQueue[currentIndex] : undefined;
  const currentFallback = !hasRealSrs ? fallbackCards[currentIndex] : undefined;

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
    setRatingBusy(true);
    const ok = await onRateSrs(currentSrs.vocabularyId, rating);
    setRatingBusy(false);
    if (!ok) return;

    const nextDone = completedCount + 1;
    setCompletedCount(nextDone);
    setIsFlipped(false);
    if (currentIndex + 1 < srsQueue.length) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleFallbackNext = () => {
    const nextDone = completedCount + 1;
    setCompletedCount(nextDone);
    setIsFlipped(false);
    if (currentIndex + 1 < fallbackCards.length) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  return (
    <GuidedStepShell
      stepNumber={5}
      stepTitleVi={titleVi}
      stepSubtitleVi={
        hasRealSrs
          ? "Ôn nhanh thẻ SRS đến hạn và đánh giá mức độ nhớ để thuật toán SM-2 xếp lịch chuẩn."
          : "Chưa có thẻ SRS đến hạn — nhớ lại chủ động các từ vừa học trong phiên này."
      }
      estimatedMinutes={3}
      primaryLabel="Hoàn tất phiên học 20 phút"
      primaryDisabled={!isDoneCards && completedCount === 0}
      isSaving={isSaving || ratingBusy}
      onPrimary={onFinishSession}
      onBack={onBack}
    >
      {isDoneCards ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-2">
          <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
          <p className="text-sm font-bold text-emerald-950">
            Bạn đã hoàn tất phần Nhớ lại ({completedCount}/{totalCards} thẻ)!
          </p>
          <p className="text-xs text-emerald-800">
            Bấm <strong>Hoàn tất phiên học 20 phút</strong> bên dưới để lưu tổng kết và nhận XP.
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-w-lg mx-auto">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <Badge variant="outline" className="text-[11px] gap-1">
              <Sparkles className="h-3 w-3 text-primary" />
              <span>{hasRealSrs ? "Thẻ SRS đến hạn" : "Active Recall tại chỗ"}</span>
            </Badge>
            <span>
              Thẻ <strong>{currentIndex + 1}/{totalCards}</strong>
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
            <div className="flex items-center justify-center gap-2">
              <span
                className={`text-2xl sm:text-3xl font-extrabold text-slate-900 ${
                  !isGerman ? "font-chinese" : ""
                }`}
              >
                {frontWord}
              </span>
              <div onClick={(e) => e.stopPropagation()}>
                <AudioPronounceButton
                  text={frontWord}
                  language={languageCode}
                  variant={!isGerman && chineseScript === "traditional" ? "taiwan" : "standard"}
                  size="sm"
                />
              </div>
            </div>

            {!isFlipped ? (
              <div className="pt-2 space-y-2">
                <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Tự nhớ nghĩa tiếng Việt rồi bấm để kiểm tra đáp án</span>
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
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { rating: "again", label: "Quên", sub: "< 1 ngày", cls: "border-red-200 bg-red-50 text-red-800 hover:bg-red-100" },
                    { rating: "hard", label: "Khó", sub: "1–2 ngày", cls: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100" },
                    { rating: "good", label: "Nhớ tốt", sub: "3–5 ngày", cls: "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100" },
                    { rating: "easy", label: "Dễ", sub: "7+ ngày", cls: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.rating}
                    type="button"
                    disabled={ratingBusy}
                    onClick={() => void handleRateRealSrs(btn.rating)}
                    className={`rounded-xl border p-2.5 text-center transition-colors ${btn.cls}`}
                  >
                    <div className="text-xs font-bold">{btn.label}</div>
                    <div className="text-[10px] opacity-80">{btn.sub}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleFallbackNext}
                  className="text-xs font-semibold border-amber-300 text-amber-800 hover:bg-amber-50"
                >
                  Cần xem lại sau
                </Button>
                <Button
                  type="button"
                  onClick={handleFallbackNext}
                  className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Đã nhớ chắc ✓
                </Button>
              </div>
            )
          )}
        </div>
      )}
    </GuidedStepShell>
  );
}
