"use client";

import { studyChoices } from "@/lib/learning/choices";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import type { LanguageCode, LessonBlock, Profile } from "@/types";
import type {
  MasteryQuizItem,
  VocabSpotlightWord,
} from "@/lib/lessons/lesson-player-selectors";
import { buildActiveDrillsFromLesson } from "@/lib/learning/active-drills";
import { ActiveDrillDeck } from "@/components/learning/ActiveDrillDeck";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LessonMasteryModeProps {
  lessonLanguage: LanguageCode;
  blocks?: LessonBlock[];
  vocabWords: VocabSpotlightWord[];
  quizItems: MasteryQuizItem[];
  user: Profile | null;
  masteryXpAwarded: boolean;
  isClaimingMasteryXp: boolean;
  onClaimMasteryXp: (quizCount: number) => void;
}

export function LessonMasteryMode({
  lessonLanguage,
  blocks = [],
  vocabWords,
  quizItems,
  user,
  masteryXpAwarded,
  isClaimingMasteryXp,
  onClaimMasteryXp,
}: LessonMasteryModeProps) {
  const isChinese = lessonLanguage === "zh";
  const activeDrills = useMemo(
    () => buildActiveDrillsFromLesson(blocks, lessonLanguage, 6),
    [blocks, lessonLanguage]
  );

  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState(false);
  const [masteredFlashcards, setMasteredFlashcards] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const safeIndex = Math.min(flashcardIndex, Math.max(0, vocabWords.length - 1));
  const activeFlashcard = vocabWords[safeIndex] ?? null;

  const masteryCorrectCount = quizItems.filter(
    (q) => quizAnswers[q.id] === q.correctAnswer
  ).length;
  const masteryAnsweredCount = quizItems.filter((q) => Boolean(quizAnswers[q.id])).length;

  return (
    <div className="space-y-6">
      {/* SECTION 0: PRACTICAL ACTIVE DRILLS (SENTENCE BUILDER · BLIND AUDIO · 8s REFLEX) */}
      {activeDrills.length > 0 && (
        <section className="space-y-2.5" aria-label="Luyện thực chiến ghép câu và phản xạ">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="text-sm font-extrabold text-foreground">
                Luyện thực chiến: Ghép câu · Nghe mù · Phản xạ 8 giây
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground">
              {activeDrills.length} thẻ tương tác
            </span>
          </div>
          <ActiveDrillDeck
            drills={activeDrills}
            source="lesson_drill"
            chineseScript={user?.preferredChineseScript ?? "simplified"}
          />
        </section>
      )}

      {/* SECTION A: INTERACTIVE FLASHCARDS */}
      {activeFlashcard && (
        <Card className="border-amber-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-3 bg-amber-50/40 border-b border-amber-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                <span>
                  Thẻ Nhớ Phản Xạ Từ Vựng ({safeIndex + 1} / {vocabWords.length})
                </span>
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Nhấn vào thẻ (hoặc phím Space/Enter) để lật xem nghĩa tiếng Việt và ví dụ.
              </p>
            </div>
            <Badge
              variant="outline"
              className="text-xs border-amber-300 bg-white text-amber-900"
            >
              Đã thuộc: {Object.values(masteredFlashcards).filter(Boolean).length} /{" "}
              {vocabWords.length} từ
            </Badge>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 space-y-4">
            <div
              role="button"
              tabIndex={0}
              aria-label={
                isFlashcardFlipped
                  ? `Mặt sau: ${activeFlashcard.translation}. Nhấn để lật lại`
                  : `Mặt trước: ${activeFlashcard.word}. Nhấn để xem nghĩa`
              }
              onClick={() => setIsFlashcardFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsFlashcardFlipped((prev) => !prev);
                }
              }}
              className="cursor-pointer rounded-2xl border-2 border-amber-200/90 bg-amber-50/20 p-7 sm:p-8 text-center transition-all hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 min-h-[190px] flex flex-col items-center justify-center"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  {isFlashcardFlipped ? "Mặt sau: Nghĩa & Ví dụ" : "Mặt trước: Từ vựng mục tiêu"}
                </span>
                <div onClick={(e) => e.stopPropagation()}>
                  <AudioPronounceButton
                    text={activeFlashcard.word}
                    language={lessonLanguage}
                    size="xs"
                  />
                </div>
              </div>

              {!isFlashcardFlipped ? (
                <>
                  <div
                    lang={lessonLanguage}
                    className={`text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 ${
                      isChinese ? "font-chinese" : ""
                    }`}
                  >
                    {activeFlashcard.word}
                  </div>
                  {activeFlashcard.pronunciation && (
                    <div className="text-xs font-mono text-primary mt-2">
                      {activeFlashcard.pronunciation}
                    </div>
                  )}
                  <div className="text-[11px] text-slate-400 mt-4">
                    Nhấn vào thẻ để lật xem nghĩa tiếng Việt ↻
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-800">
                    {activeFlashcard.translation}
                  </div>
                  {(activeFlashcard.simplified || activeFlashcard.traditional) &&
                    activeFlashcard.simplified !== activeFlashcard.traditional && (
                      <div className="text-xs text-slate-500 mt-1 font-chinese">
                        简体: {activeFlashcard.simplified} · 繁體: {activeFlashcard.traditional}
                      </div>
                    )}
                  {activeFlashcard.example && (
                    <div
                      lang={lessonLanguage}
                      className={`mt-3 rounded-xl bg-white border border-slate-200/80 px-4 py-2 text-xs text-slate-700 italic ${
                        isChinese ? "font-chinese" : ""
                      }`}
                    >
                      Ví dụ: {activeFlashcard.example}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safeIndex === 0}
                onClick={() => {
                  setFlashcardIndex((prev) => Math.max(0, prev - 1));
                  setIsFlashcardFlipped(false);
                }}
                className="text-xs gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Từ trước</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFlashcardFlipped((prev) => !prev)}
                  className="text-xs gap-1"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Lật thẻ</span>
                </Button>
                <Button
                  type="button"
                  variant={masteredFlashcards[activeFlashcard.word] ? "success" : "outline"}
                  size="sm"
                  onClick={() =>
                    setMasteredFlashcards((prev) => ({
                      ...prev,
                      [activeFlashcard.word]: !prev[activeFlashcard.word],
                    }))
                  }
                  className="text-xs gap-1"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {masteredFlashcards[activeFlashcard.word] ? "Đã thuộc" : "Đánh dấu thuộc"}
                  </span>
                </Button>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safeIndex >= vocabWords.length - 1}
                onClick={() => {
                  setFlashcardIndex((prev) => Math.min(vocabWords.length - 1, prev + 1));
                  setIsFlashcardFlipped(false);
                }}
                className="text-xs gap-1"
              >
                <span>Từ tiếp theo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* SECTION B: MASTERY CHECKPOINT QUIZ */}
      <Card className="border-purple-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <CardHeader className="p-5 sm:p-6 pb-3 bg-purple-50/35 border-b border-purple-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-purple-600 shrink-0" aria-hidden="true" />
              <span>Thử Thách Tổng Ôn Cuối Bài (Mastery Checkpoint)</span>
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Kết hợp câu hỏi ngữ pháp và kiểm tra phản xạ từ vựng ngay trong bài học.
            </p>
          </div>
          <Badge variant="outline" className="text-xs border-purple-200 bg-white text-purple-800">
            Điểm: {masteryCorrectCount} / {quizItems.length} câu đúng
          </Badge>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-5">
          {quizItems.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">
              Bài học này chưa có câu hỏi kiểm tra tổng ôn. Bạn có thể chuyển sang Trung tâm Luyện
              tập để rèn thêm bài tập tương tác.
            </p>
          ) : (
            quizItems.map((qItem, qIdx) => {
              const selectedAns = quizAnswers[qItem.id];
              const isAnswered = Boolean(selectedAns);

              return (
                <div
                  key={qItem.id}
                  className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                      Câu {qIdx + 1}: {qItem.title}
                    </span>
                    {isAnswered && (
                      <Badge
                        variant={selectedAns === qItem.correctAnswer ? "success" : "destructive"}
                        className="text-[10px]"
                      >
                        {selectedAns === qItem.correctAnswer ? "Chính xác" : "Cần xem lại"}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">{qItem.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {studyChoices(qItem.id, qItem.options).map((opt, optIdx) => {
                      const isSelected = selectedAns === opt;
                      const isCorrect = opt === qItem.correctAnswer;
                      let btnStyle =
                        "border-slate-200 bg-white hover:border-purple-300 text-slate-800";
                      if (isAnswered) {
                        if (isSelected && isCorrect) {
                          btnStyle =
                            "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-500";
                        } else if (isSelected && !isCorrect) {
                          btnStyle = "border-rose-400 bg-rose-50 text-rose-900 font-bold";
                        } else if (isCorrect) {
                          btnStyle =
                            "border-emerald-400 bg-emerald-50/50 text-emerald-800 font-semibold";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [qItem.id]: opt }))}
                          className={`rounded-xl border p-3 text-left text-xs transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isSelected && isCorrect && (
                            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          )}
                          {isAnswered && isSelected && !isCorrect && (
                            <X className="h-4 w-4 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                      <span className="font-bold text-slate-900">Giải thích: </span>
                      {qItem.explanationVi}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {quizItems.length > 0 && masteryAnsweredCount === quizItems.length && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-emerald-950">
                  Hoàn thành toàn bộ câu hỏi Tổng ôn ({masteryCorrectCount}/{quizItems.length} câu
                  đúng)
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  {masteryXpAwarded
                    ? "Đã cộng +15 XP thưởng phản xạ tổng ôn vào hồ sơ của bạn!"
                    : "Nhận ngay +15 XP thưởng luyện tập phản xạ cho bài học này."}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {user && studentDataReadiness.durablePersistence && !masteryXpAwarded && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={isClaimingMasteryXp}
                    onClick={() => onClaimMasteryXp(quizItems.length)}
                    className="text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <Trophy className="h-3.5 w-3.5 mr-1" />
                    <span>
                      {isClaimingMasteryXp ? "Đang cộng XP..." : "Nhận +15 XP Tổng Ôn"}
                    </span>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setQuizAnswers({})}
                  className="text-xs bg-white"
                >
                  Làm lại Quiz
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
