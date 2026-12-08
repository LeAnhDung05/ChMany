"use client";

import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { GermanQuickKeysBar } from "@/components/shared/GermanQuickKeysBar";
import { playSpeech } from "@/lib/speech";
import { inferVocabularyDifficultyTier } from "@/lib/vocabulary/vocab-quality-validator";
import {
  buildMeaningHint,
  DIFFICULTY_BADGE_STYLES,
  DIFFICULTY_SHORT_VI,
  formatPartOfSpeechVi,
  getDisplayPronunciation,
  maskVocabularyInSentence,
} from "@/lib/vocabulary/vocabulary-ui-helpers";
import {
  getVocabularyDisplayWord,
  type SrsIntervalPreview,
} from "@/lib/vocabulary/srs-selectors";
import type { MeaningGradeResult } from "@/services/srs/smart-flashcard-engine";
import type { FillCheckFeedback, FlashcardStudyMode } from "@/hooks/use-vocabulary-srs";
import type { LanguageCode, ReviewRating, VocabularyReview } from "@/types";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";

interface SrsFlashcardSessionProps {
  activeLanguage: LanguageCode;
  chineseScript: "simplified" | "traditional";
  isLoading: boolean;
  loadError: string | null;
  onRetryLoad: () => void;
  currentReview: VocabularyReview;
  currentIndex: number;
  totalCards: number;
  sessionNumber: number;
  missedCount: number;
  flashcardMode: FlashcardStudyMode;
  onChangeFlashcardMode: (mode: FlashcardStudyMode) => void;
  isFlipped: boolean;
  onToggleFlip: (flipped: boolean) => void;
  autoAdvanceEnabled: boolean;
  onToggleAutoAdvance: () => void;
  autoAdvancePending: boolean;
  onCancelAutoAdvance: () => void;
  // 3-tier meaning recall
  meaningInput: string;
  onChangeMeaningInput: (value: string) => void;
  meaningHintStage: number;
  meaningGrade: MeaningGradeResult | null;
  onRequestMeaningHint: (e?: React.MouseEvent) => void;
  onCheckMeaning: (e?: React.FormEvent) => void;
  onRetryMeaning: () => void;
  onNextCardAfterCorrect: () => void;
  // Fill-in-blank
  fillInput: string;
  onChangeFillInput: (value: string) => void;
  hintStage: number;
  checkFeedback: FillCheckFeedback | null;
  onRequestHint: (e?: React.MouseEvent) => void;
  onCheckFillIn: (e?: React.FormEvent) => void;
  onResetFillIn: () => void;
  // SM-2 rating + bookmarks
  intervalPreviews: Record<ReviewRating, SrsIntervalPreview>;
  isRecordingReview: boolean;
  onRate: (rating: ReviewRating) => void;
  isBookmarked: boolean;
  isMastered: boolean;
  onToggleBookmark: (id: string, e?: React.MouseEvent) => void;
  onToggleMastered: (id: string, e?: React.MouseEvent) => void;
}

const FLASHCARD_MODES: Array<{ id: FlashcardStudyMode; label: string }> = [
  { id: "word_to_meaning", label: "Từ vựng → Nghĩa" },
  { id: "meaning_to_word", label: "Nghĩa → Từ vựng" },
  { id: "fill_in_blank", label: "Điền vào chỗ trống" },
  { id: "audio_to_word", label: "Nghe âm → Từ" },
];

export function SrsFlashcardSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-5" role="status" aria-label="Đang tải phiên ôn tập">
      <div className="h-5 w-48 rounded-md bg-slate-200 animate-pulse" />
      <div className="h-2 w-full rounded-full bg-slate-100 animate-pulse" />
      <div className="h-[340px] rounded-3xl border border-slate-200 bg-white p-8 flex flex-col items-center justify-center gap-4">
        <div className="h-6 w-28 rounded-full bg-slate-100 animate-pulse" />
        <div className="h-10 w-56 rounded-xl bg-slate-200 animate-pulse" />
        <div className="h-4 w-36 rounded bg-slate-100 animate-pulse" />
        <div className="h-24 w-full max-w-md rounded-xl bg-slate-50 animate-pulse mt-2" />
      </div>
      <div className="h-12 w-full rounded-xl bg-slate-200 animate-pulse" />
      <span className="sr-only">Đang tải phiên ôn tập...</span>
    </div>
  );
}

export function SrsLoadErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="max-w-xl mx-auto rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center space-y-3"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold text-rose-900">{message}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="gap-1.5 border-rose-300 bg-white text-rose-800 hover:bg-rose-100 text-xs font-bold"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Thử tải lại</span>
      </Button>
    </div>
  );
}

export function SrsFlashcardSession({
  activeLanguage,
  chineseScript,
  currentReview,
  currentIndex,
  totalCards,
  sessionNumber,
  missedCount,
  flashcardMode,
  onChangeFlashcardMode,
  isFlipped,
  onToggleFlip,
  autoAdvanceEnabled,
  onToggleAutoAdvance,
  autoAdvancePending,
  onCancelAutoAdvance,
  meaningInput,
  onChangeMeaningInput,
  meaningHintStage,
  meaningGrade,
  onRequestMeaningHint,
  onCheckMeaning,
  onRetryMeaning,
  onNextCardAfterCorrect,
  fillInput,
  onChangeFillInput,
  hintStage,
  checkFeedback,
  onRequestHint,
  onCheckFillIn,
  onResetFillIn,
  intervalPreviews,
  isRecordingReview,
  onRate,
  isBookmarked,
  isMastered,
  onToggleBookmark,
  onToggleMastered,
}: SrsFlashcardSessionProps) {
  const vocab = currentReview.vocabulary;
  const isGerman = activeLanguage === "de";
  const displayWord = getVocabularyDisplayWord(vocab, activeLanguage, chineseScript);
  const pronunciation = getDisplayPronunciation(vocab);
  const progressPercent = Math.round(((currentIndex + 1) / Math.max(1, totalCards)) * 100);

  // Keyboard ergonomics: Space flips card, 1-4 rates SM-2 when flipped (disabled when typing in inputs)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if (isTyping || isRecordingReview) return;

      if (event.code === "Space") {
        event.preventDefault();
        onToggleFlip(!isFlipped);
        return;
      }

      if (isFlipped) {
        if (event.key === "1") {
          event.preventDefault();
          onRate("again");
        } else if (event.key === "2") {
          event.preventDefault();
          onRate("hard");
        } else if (event.key === "3") {
          event.preventDefault();
          onRate("good");
        } else if (event.key === "4") {
          event.preventDefault();
          onRate("easy");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFlipped, isRecordingReview, onRate, onToggleFlip]);

  const ratingButtons: Array<{
    rating: ReviewRating;
    keyNum: string;
    label: string;
    className: string;
    subClassName: string;
  }> = [
    {
      rating: "again",
      keyNum: "1",
      label: "Quên",
      className: "border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100",
      subClassName: "text-rose-700",
    },
    {
      rating: "hard",
      keyNum: "2",
      label: "Khó",
      className: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
      subClassName: "text-amber-700",
    },
    {
      rating: "good",
      keyNum: "3",
      label: "Nhớ tốt",
      className: "border-indigo-200 bg-indigo-50 text-indigo-950 hover:bg-indigo-100",
      subClassName: "text-primary",
    },
    {
      rating: "easy",
      keyNum: "4",
      label: "Dễ",
      className: "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
      subClassName: "text-emerald-700",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Session Progress & Controls Strip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-slate-600">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-800 tabular-nums">
              Phiên #{sessionNumber} · Thẻ {currentIndex + 1} / {totalCards}
            </span>
            {missedCount > 0 && (
              <Badge className="bg-rose-50 text-rose-700 border-rose-200 text-[10px]">
                Cần ôn lại: {missedCount}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              aria-pressed={autoAdvanceEnabled}
              onClick={onToggleAutoAdvance}
              className={cn(
                "rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors",
                autoAdvanceEnabled
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-500"
              )}
            >
              Tự chuyển khi đúng: {autoAdvanceEnabled ? "Bật" : "Tắt"}
            </button>
            {vocab && (
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px]",
                  DIFFICULTY_BADGE_STYLES[inferVocabularyDifficultyTier(vocab)]
                )}
              >
                {DIFFICULTY_SHORT_VI[inferVocabularyDifficultyTier(vocab)]}
              </Badge>
            )}
            {vocab?.levelCode && (
              <Badge variant="outline" className="text-[10px] bg-white">
                Cấp độ: {vocab.levelCode}
              </Badge>
            )}
          </div>
        </div>
        <Progress value={progressPercent} className="h-1.5" />
      </div>

      {/* 4 Flashcard Study Modes */}
      <div
        className="flex items-center justify-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs flex-wrap"
        role="group"
        aria-label="Chế độ thẻ ghi nhớ"
      >
        {FLASHCARD_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            aria-pressed={flashcardMode === mode.id}
            onClick={() => {
              onChangeFlashcardMode(mode.id);
              onToggleFlip(false);
            }}
            className={cn(
              "px-3 py-1.5 rounded-lg font-medium transition-all",
              flashcardMode === mode.id
                ? "bg-white text-primary shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* Flashcard Surface */}
      <div
        onClick={() => onToggleFlip(!isFlipped)}
        className="cursor-pointer min-h-[340px] rounded-3xl border-2 border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:border-slate-300 transition-all flex flex-col items-center justify-center text-center relative select-none"
      >
        {/* Top-right subtle card quick actions */}
        {vocab && (
          <div
            className="absolute top-4 right-4 flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label={isBookmarked ? "Bỏ lưu sổ tay" : "Lưu vào sổ tay"}
              aria-pressed={isBookmarked}
              onClick={(e) => onToggleBookmark(vocab.id, e)}
              className={cn(
                "p-1.5 rounded-lg border transition-colors",
                isBookmarked
                  ? "border-amber-200 bg-amber-50 text-amber-600"
                  : "border-transparent text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              )}
              title={isBookmarked ? "Đã lưu sổ tay" : "Lưu vào sổ tay"}
            >
              <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-amber-500")} />
            </button>
            <button
              type="button"
              aria-label={isMastered ? "Bỏ đánh dấu đã thuộc" : "Đánh dấu đã thuộc"}
              aria-pressed={isMastered}
              onClick={(e) => onToggleMastered(vocab.id, e)}
              className={cn(
                "p-1.5 rounded-lg border transition-colors",
                isMastered
                  ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                  : "border-transparent text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              )}
              title={isMastered ? "Đã thuộc" : "Đánh dấu đã thuộc"}
            >
              <CheckCircle2 className="h-4 w-4" />
            </button>
          </div>
        )}

        {!isFlipped ? (
          // FRONT OF CARD BY MODE
          <div className="space-y-4 w-full pt-3">
            {flashcardMode === "word_to_meaning" && (
              <div className="space-y-4 w-full">
                {isGerman && vocab?.deArticle && (
                  <Badge
                    className={cn(
                      "text-xs px-3 py-1 uppercase font-extrabold",
                      vocab.deArticle === "der"
                        ? "bg-blue-100 text-blue-800 border-blue-300"
                        : vocab.deArticle === "die"
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : "bg-emerald-100 text-emerald-800 border-emerald-300"
                    )}
                  >
                    {vocab.deArticle} (Giống{" "}
                    {vocab.deArticle === "der"
                      ? "Đực"
                      : vocab.deArticle === "die"
                        ? "Cái"
                        : "Trung"}
                    )
                  </Badge>
                )}

                <h3
                  lang={activeLanguage}
                  className={cn(
                    "text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight",
                    !isGerman && "font-chinese"
                  )}
                >
                  {displayWord}
                </h3>

                {pronunciation && (
                  <p className="text-base text-slate-600 font-medium font-mono tracking-wide">
                    {pronunciation}
                  </p>
                )}

                <div
                  className="pt-1 flex items-center justify-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <AudioPronounceButton
                    text={displayWord}
                    language={activeLanguage}
                    variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                    showSlowToggle={true}
                    size="md"
                    label="Phát âm"
                  />
                </div>

                {/* Interactive 3-Tier Meaning Recall & Progressive Hints */}
                <div
                  className="mt-4 pt-4 border-t border-slate-100 text-left space-y-3 w-full max-w-md mx-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <span>Nhập nghĩa tiếng Việt của từ:</span>
                    </span>
                    {vocab?.topic && (
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                        Chủ đề: {vocab.topic}
                      </span>
                    )}
                  </div>

                  {/* Progressive Hint Box */}
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-950 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary flex items-center gap-1">
                        💡 Gợi ý ({meaningHintStage === 0 ? "cơ bản" : `mức ${meaningHintStage}/2`}):
                      </span>
                      {meaningHintStage < 2 && (
                        <button
                          type="button"
                          onClick={onRequestMeaningHint}
                          className="text-[11px] font-bold text-primary hover:underline"
                        >
                          + Gợi ý thêm
                        </button>
                      )}
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      {buildMeaningHint(vocab, meaningHintStage)}
                    </p>
                  </div>

                  {meaningGrade?.verdict !== "exact" && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Gõ nghĩa tiếng Việt vào đây..."
                          value={meaningInput}
                          onChange={(e) => onChangeMeaningInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              onCheckMeaning();
                            }
                          }}
                          data-testid="smart-flashcard-meaning-input"
                          className="h-10 text-xs font-medium bg-white"
                        />
                        <Button
                          type="button"
                          onClick={() => onCheckMeaning()}
                          data-testid="smart-flashcard-check-btn"
                          className="h-10 px-4 text-xs font-bold shrink-0 bg-primary hover:bg-primary/90 text-white shadow-2xs"
                        >
                          Kiểm tra
                        </Button>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <button
                          type="button"
                          onClick={onRequestMeaningHint}
                          disabled={meaningHintStage >= 2}
                          className="text-[11px] font-semibold text-slate-500 hover:text-primary disabled:opacity-40"
                        >
                          {meaningHintStage < 2 ? "💡 Gợi ý tiếp" : "Đã hết gợi ý"}
                        </button>
                        <span className="text-[10px] text-slate-400">Nhấn Enter để kiểm tra</span>
                      </div>
                    </div>
                  )}

                  {/* 3-Tier Smart Feedback Banner */}
                  {meaningGrade && (
                    <div
                      role="status"
                      data-testid="smart-flashcard-feedback"
                      className={cn(
                        "p-3.5 rounded-xl border text-xs text-left space-y-2 animate-in fade-in",
                        meaningGrade.verdict === "exact"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                          : meaningGrade.verdict === "partial"
                            ? "bg-amber-50 border-amber-200 text-amber-950"
                            : "bg-rose-50 border-rose-200 text-rose-950"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-bold">
                          {meaningGrade.verdict === "exact" ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          ) : meaningGrade.verdict === "partial" ? (
                            <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          )}
                          <span>{meaningGrade.feedbackVi}</span>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] shrink-0",
                            meaningGrade.verdict === "exact"
                              ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                              : meaningGrade.verdict === "partial"
                                ? "border-amber-300 bg-amber-100 text-amber-900"
                                : "border-rose-300 bg-rose-100 text-rose-800"
                          )}
                        >
                          {meaningGrade.verdict === "exact"
                            ? "Đúng hoàn toàn"
                            : meaningGrade.verdict === "partial"
                              ? "Đúng một phần"
                              : "Chưa đúng"}
                        </Badge>
                      </div>

                      {meaningGrade.explanationVi && (
                        <p className="text-slate-700 text-[11px] leading-relaxed">
                          {meaningGrade.explanationVi}
                        </p>
                      )}

                      {meaningGrade.verdict === "exact" ? (
                        <div className="pt-1 flex items-center gap-2">
                          <Button
                            type="button"
                            onClick={onNextCardAfterCorrect}
                            className="flex-1 h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-2xs"
                          >
                            <span>
                              {autoAdvancePending
                                ? "Đang tự chuyển thẻ..."
                                : "Qua thẻ tiếp theo"}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                          {autoAdvancePending && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={onCancelAutoAdvance}
                              className="h-9 text-[11px] border-emerald-300 text-emerald-800"
                            >
                              Giữ lại xem
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onRetryMeaning}
                            className="h-8 text-[11px] font-bold bg-white"
                          >
                            <RotateCcw className="h-3 w-3 mr-1" />
                            Thử lại
                          </Button>
                          {meaningGrade.verdict === "partial" && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => onRate("hard")}
                              className="h-8 text-[11px] font-bold bg-amber-600 hover:bg-amber-700 text-white"
                            >
                              Ghi nhận (Mức Khó) →
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onToggleFlip(true)}
                            className="h-8 text-[11px] font-bold text-slate-700 hover:text-primary"
                          >
                            Lật thẻ xem đầy đủ →
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {flashcardMode === "meaning_to_word" && (
              <div className="space-y-3 py-6">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Đoán từ vựng {isGerman ? "tiếng Đức" : "tiếng Trung"} từ nghĩa:
                </span>
                <h3 className="text-3xl font-extrabold text-primary tracking-tight">
                  {vocab?.translationVi}
                </h3>
                {vocab?.topic && (
                  <p className="text-xs text-slate-500">Chủ đề: {vocab.topic}</p>
                )}
              </div>
            )}

            {flashcardMode === "fill_in_blank" && (
              <div className="space-y-4 text-left" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    Điền từ còn thiếu vào câu
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Gợi ý từng mức · Không hiện ngay kết quả
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <h3
                    lang={activeLanguage}
                    className={cn(
                      "text-base sm:text-lg font-bold text-slate-900 leading-relaxed",
                      !isGerman && "font-chinese"
                    )}
                  >
                    {vocab?.exampleSentence
                      ? maskVocabularyInSentence(vocab.exampleSentence, vocab, chineseScript)
                      : `[ _____ ] (${vocab?.translationVi})`}
                  </h3>
                  {vocab?.exampleTranslationVi && (
                    <p className="text-xs text-slate-500 italic mt-1.5">
                      &ldquo;{vocab.exampleTranslationVi}&rdquo;
                    </p>
                  )}
                </div>

                {hintStage > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-left text-xs text-amber-950 space-y-1 animate-in fade-in">
                    <div className="flex items-center gap-1.5 font-bold text-amber-900">
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                      <span>Gợi ý mức {hintStage}/2:</span>
                    </div>
                    {hintStage === 1 && (
                      <p>
                        {isGerman
                          ? `Từ gồm ${(vocab?.word || "").replace(/^(der|die|das)\s+/i, "").length} chữ cái, ${
                              vocab?.deArticle ? `mạo từ "${vocab.deArticle}", ` : ""
                            }bắt đầu bằng chữ "${(vocab?.word || "").replace(/^(der|die|das)\s+/i, "")[0] || ""}".`
                          : `Từ gồm ${(vocab?.word || "").length} chữ, phiên âm "${vocab?.pronunciation || ""}".`}
                      </p>
                    )}
                    {hintStage === 2 && (
                      <p>
                        Bắt đầu bằng:{" "}
                        <span className="font-mono font-bold tracking-wider text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                          {(vocab?.word || "").replace(/^(der|die|das)\s+/i, "").slice(0, 2)}
                          {"_".repeat(
                            Math.max(
                              1,
                              (vocab?.word || "").replace(/^(der|die|das)\s+/i, "").length - 2
                            )
                          )}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Gõ từ cần điền vào đây..."
                      value={fillInput}
                      onChange={(e) => onChangeFillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          onCheckFillIn();
                        }
                      }}
                      className={cn("text-xs h-10 font-medium", !isGerman && "font-chinese")}
                    />
                    <Button
                      type="button"
                      onClick={() => onCheckFillIn()}
                      size="sm"
                      className="h-10 px-4 text-xs font-bold shrink-0 shadow-2xs"
                    >
                      Kiểm tra
                    </Button>
                  </div>

                  {isGerman && (
                    <GermanQuickKeysBar
                      compact
                      onInsertChar={(char) => onChangeFillInput(`${fillInput}${char}`)}
                    />
                  )}

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={onRequestHint}
                      disabled={hintStage >= 2}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-800 disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {hintStage === 0
                          ? "💡 Xin gợi ý (không hiện đáp án)"
                          : hintStage === 1
                            ? "💡 Gợi ý thêm 1 chữ cái"
                            : "Đã hết gợi ý"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFlip(true)}
                      className="text-[11px] text-slate-500 hover:underline"
                    >
                      Xem đáp án đầy đủ →
                    </button>
                  </div>
                </div>

                {checkFeedback?.isChecked && (
                  <div
                    role="status"
                    className={cn(
                      "p-3.5 rounded-xl border text-xs text-left space-y-1.5 animate-in fade-in",
                      checkFeedback.isCorrect
                        ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                        : "bg-rose-50 border-rose-200 text-rose-950"
                    )}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {checkFeedback.isCorrect ? (
                        <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : (
                        <RotateCcw className="h-4 w-4 text-rose-600 shrink-0" />
                      )}
                      <span>{checkFeedback.message}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{checkFeedback.guidance}</p>
                    {!checkFeedback.isCorrect && (
                      <div className="pt-1 flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={onResetFillIn}
                          className="h-7 text-[11px] font-semibold border-rose-200 text-rose-800 hover:bg-rose-100"
                        >
                          Thử lại một lần nữa
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onToggleFlip(true)}
                          className="h-7 text-[11px] font-semibold text-slate-600"
                        >
                          Lật thẻ xem toàn bộ
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {flashcardMode === "audio_to_word" && (
              <div className="space-y-3 py-6" onClick={(e) => e.stopPropagation()}>
                <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                  Nghe phát âm và đoán từ
                </span>
                <div className="py-4 flex justify-center">
                  <AudioPronounceButton
                    text={displayWord}
                    language={activeLanguage}
                    variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                    showSlowToggle={true}
                    size="md"
                    label="Nghe phát âm"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Nhấp vào loa để nghe lại trước khi lật thẻ
                </p>
              </div>
            )}
          </div>
        ) : (
          // BACK OF CARD
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200 w-full pt-3">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center justify-center gap-1.5 flex-wrap mb-1.5">
                {isGerman && vocab?.deArticle && (
                  <Badge className="text-xs px-2 py-0.5 uppercase" variant="outline">
                    {vocab.deArticle}
                  </Badge>
                )}
                {formatPartOfSpeechVi(vocab?.partOfSpeech) && (
                  <Badge
                    className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 border-slate-200"
                    variant="outline"
                  >
                    {formatPartOfSpeechVi(vocab?.partOfSpeech)}
                  </Badge>
                )}
              </div>
              <h3
                lang={activeLanguage}
                className={cn(
                  "text-3xl font-extrabold text-slate-900",
                  !isGerman && "font-chinese"
                )}
              >
                {displayWord}
              </h3>
              {pronunciation && (
                <p className="text-sm text-slate-500 font-mono mt-0.5">{pronunciation}</p>
              )}
            </div>

            <p className="text-2xl font-bold text-primary">{vocab?.translationVi}</p>

            {isGerman && vocab?.dePlural && (
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-400">Số nhiều: </span>
                <span className="font-bold text-slate-800">{vocab.dePlural}</span>
              </div>
            )}

            {!isGerman && vocab?.additionalMeanings && vocab.additionalMeanings.length > 0 && (
              <div className="rounded-xl bg-amber-50/90 border border-amber-200 p-3 text-left text-[11px] space-y-1">
                <p className="font-bold text-amber-900">Đa âm tự (多音字) &amp; cách đọc khác:</p>
                <ul className="space-y-0.5 text-amber-900/90 list-disc pl-4">
                  {vocab.additionalMeanings.map((reading, idx) => (
                    <li key={idx}>{reading}</li>
                  ))}
                </ul>
              </div>
            )}

            {vocab?.exampleSentence && (
              <div
                className="mt-4 rounded-xl bg-slate-50 p-4 border border-slate-100 text-left text-xs space-y-1"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    lang={activeLanguage}
                    className={cn("font-semibold text-slate-900", !isGerman && "font-chinese")}
                  >
                    {vocab.exampleSentence}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (vocab.exampleSentence) {
                        playSpeech(vocab.exampleSentence, activeLanguage);
                      }
                    }}
                    className="text-slate-400 hover:text-primary p-1 rounded transition-colors shrink-0"
                    title="Nghe câu ví dụ"
                    aria-label="Nghe câu ví dụ"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                {vocab.exampleTranslationVi && (
                  <p className="text-slate-500">{vocab.exampleTranslationVi}</p>
                )}
              </div>
            )}

            <p className="text-[11px] text-slate-400">
              Chủ đề: {vocab?.topic || "Tổng quát"} · Lần ôn: {currentReview.repetitionCount} · Hệ
              số EF: {currentReview.easeFactor.toFixed(2)}
            </p>
          </div>
        )}
      </div>

      {/* SM-2 Rating Controls with REAL calculateSM2 interval previews */}
      {isFlipped ? (
        <div className="space-y-2 pt-1 animate-in fade-in slide-in-from-bottom-2">
          <div
            data-testid="srs-sm2-rating-controls"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            {ratingButtons.map((btn) => (
              <button
                key={btn.rating}
                type="button"
                disabled={isRecordingReview}
                data-testid={`srs-rate-${btn.rating}`}
                onClick={() => onRate(btn.rating)}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border p-3 transition-colors disabled:opacity-50 relative",
                  btn.className
                )}
              >
                <span className="hidden sm:inline-flex absolute top-1.5 right-2 text-[9px] font-mono opacity-60">
                  {btn.keyNum}
                </span>
                <span className="font-bold text-xs">{btn.label}</span>
                <span className={cn("text-[10px] font-medium mt-0.5 tabular-nums", btn.subClassName)}>
                  {intervalPreviews[btn.rating].labelVi}
                </span>
              </button>
            ))}
          </div>
          <p className="text-center text-[11px] text-slate-400">
            Phím tắt: <kbd className="rounded border border-slate-200 px-1 py-0.5 font-mono text-[10px]">Space</kbd>{" "}
            lật thẻ · <kbd className="rounded border border-slate-200 px-1 py-0.5 font-mono text-[10px]">1</kbd>–
            <kbd className="rounded border border-slate-200 px-1 py-0.5 font-mono text-[10px]">4</kbd> đánh giá SM-2
          </p>
        </div>
      ) : meaningGrade?.verdict === "exact" ? (
        <Button
          type="button"
          onClick={onNextCardAfterCorrect}
          className="w-full text-xs font-bold py-5 bg-emerald-600 hover:bg-emerald-700 text-white gap-2 shadow-2xs"
        >
          <span>{autoAdvancePending ? "Đang chuyển thẻ tiếp theo..." : "Qua thẻ tiếp theo"}</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      ) : (
        <Button
          type="button"
          data-testid="srs-flip-card-btn"
          onClick={() => onToggleFlip(true)}
          className="w-full text-xs font-semibold py-5"
        >
          Hiển thị đáp án (Lật thẻ — chưa đánh dấu đã thuộc)
        </Button>
      )}
    </div>
  );
}
