"use client";

import { useState, useEffect, useMemo } from "react";
import type { LanguageCode } from "@/types";
import type {
  GuidedLearnItem,
  GuidedListenLine,
  GuidedPracticeQuestion,
} from "@/lib/learning-loop/step-content-builder";
import { buildActiveDrillsFromGuidedLoop } from "@/lib/learning/active-drills";
import { ActiveDrillDeck } from "@/components/learning/ActiveDrillDeck";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { GuidedStepShell } from "../GuidedStepShell";
import { Badge } from "@/components/ui/badge";
import { Check, X, Zap } from "lucide-react";

interface PracticeStepProps {
  titleVi: string;
  questions: GuidedPracticeQuestion[];
  languageCode?: LanguageCode;
  chineseScript?: "simplified" | "traditional";
  learnItems?: GuidedLearnItem[];
  listenLines?: GuidedListenLine[];
  isSaving: boolean;
  onScoreChange: (stats: { correct: number; total: number }) => void;
  onComplete: () => void;
  onBack: () => void;
  onSkip: () => void;
}

export function PracticeStep({
  titleVi,
  questions,
  languageCode = "de",
  chineseScript = "simplified",
  learnItems = [],
  listenLines = [],
  isSaving,
  onScoreChange,
  onComplete,
  onBack,
  onSkip,
}: PracticeStepProps) {
  const { recordMistake } = useMistakeNotebookStore();
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const activeDrills = useMemo(
    () => buildActiveDrillsFromGuidedLoop(languageCode, learnItems, listenLines, 4),
    [languageCode, learnItems, listenLines]
  );

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctAnswer
  ).length;

  useEffect(() => {
    onScoreChange({ correct: correctCount, total: questions.length });
  }, [correctCount, questions.length, onScoreChange]);

  const allAnswered = questions.length === 0 || answeredCount === questions.length;

  return (
    <GuidedStepShell
      stepNumber={4}
      stepTitleVi={titleVi}
      stepSubtitleVi="Trả lời ngay từng câu và đọc giải thích ngắn để khắc sâu kiến thức vừa học."
      estimatedMinutes={5}
      primaryLabel={
        questions.length > 0
          ? `Xong Luyện (${correctCount}/${questions.length} đúng) → Nhớ lại`
          : "Sang bước Nhớ lại"
      }
      primaryDisabled={!allAnswered}
      isSaving={isSaving}
      onPrimary={onComplete}
      onBack={onBack}
      onSkip={onSkip}
    >
      {activeDrills.length > 0 && (
        <div className="mb-5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-primary">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thực chiến nhanh: Ghép câu · Nghe mù · Phản xạ 8 giây</span>
          </div>
          <ActiveDrillDeck
            drills={activeDrills}
            source="learning_loop"
            chineseScript={chineseScript}
          />
        </div>
      )}

      {questions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 text-center">
          Bài học này chưa có câu hỏi nhúng riêng. Bạn có thể chuyển sang bước Nhớ lại (SRS).
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>
              Đã làm: <strong>{answeredCount}/{questions.length}</strong> câu
            </span>
            <Badge variant="secondary" className="text-[11px]">
              Chính xác: {correctCount}/{questions.length}
            </Badge>
          </div>

          {questions.map((q, index) => {
            const chosen = answers[q.id];
            const isAnswered = Boolean(chosen);
            const isCorrectChoice = chosen === q.correctAnswer;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-primary">
                    Câu {index + 1}/{questions.length}
                  </span>
                  {isAnswered && (
                    <span
                      className={`text-[11px] font-bold ${
                        isCorrectChoice ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {isCorrectChoice ? "✓ Chính xác" : "✕ Chưa đúng"}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm font-bold text-slate-900">
                  {q.promptVi}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const isSelected = chosen === opt;
                    const isCorrectOpt = opt === q.correctAnswer;
                    let style =
                      "border-slate-200 bg-white hover:bg-slate-50 text-slate-800";
                    if (isAnswered) {
                      if (isSelected && isCorrectOpt) {
                        style =
                          "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-500";
                      } else if (isSelected && !isCorrectOpt) {
                        style = "border-rose-400 bg-rose-50 text-rose-900 font-semibold";
                      } else if (isCorrectOpt) {
                        style =
                          "border-emerald-400 bg-emerald-50/60 text-emerald-900 font-semibold";
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => {
                          if (answers[q.id]) return;
                          setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                          if (opt !== q.correctAnswer) {
                            recordMistake({
                              languageCode,
                              prompt: q.promptVi,
                              correctAnswer: q.correctAnswer,
                              userWrongAnswer: opt,
                              explanationVi: q.explanationVi,
                              source: "learning_loop",
                            });
                          }
                        }}
                        className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-all flex items-center justify-between gap-2 ${style}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && isSelected && isCorrectOpt && (
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        )}
                        {isAnswered && isSelected && !isCorrectOpt && (
                          <X className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`rounded-lg border p-2.5 text-xs leading-relaxed space-y-1 ${
                      isCorrectChoice
                        ? "border-emerald-200 bg-emerald-50/40 text-slate-700"
                        : "border-amber-200 bg-amber-50/50 text-amber-950"
                    }`}
                  >
                    <div>
                      <strong>{isCorrectChoice ? "Giải thích: " : "Gợi ý & Giải thích: "}</strong>
                      {q.explanationVi}
                    </div>
                    {!isCorrectChoice && (
                      <div className="text-[11px] font-semibold text-amber-800">
                        • Đã lưu câu này vào Sổ lỗi sai để ưu tiên nhắc lại ở bước Nhớ lại (Recall).
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </GuidedStepShell>
  );
}
