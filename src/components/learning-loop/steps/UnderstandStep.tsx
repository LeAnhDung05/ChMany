"use client";

import { studyChoices } from "@/lib/learning/choices";

import { useState } from "react";
import type { GuidedUnderstandContent } from "@/lib/learning-loop/step-content-builder";
import { GuidedStepShell } from "../GuidedStepShell";
import { ProgressiveExplanation } from "../ProgressiveExplanation";
import { CheckCircle2, Check, X } from "lucide-react";

interface UnderstandStepProps {
  minutes: number;
  content: GuidedUnderstandContent;
  isSaving: boolean;
  onComplete: () => void;
  onBack: () => void;
  onSkip: () => void;
}

export function UnderstandStep({
  minutes,
  content,
  isSaving,
  onComplete,
  onBack,
  onSkip,
}: UnderstandStepProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [markedUnderstood, setMarkedUnderstood] = useState(false);

  const hasCheckQuestion = Boolean(content.checkQuestion);
  const canProceed = hasCheckQuestion
    ? selectedAnswer === content.checkQuestion?.correctAnswer
    : markedUnderstood;

  return (
    <GuidedStepShell
      stepNumber={3}
      stepTitleVi={content.titleVi}
      stepSubtitleVi="Đọc quy tắc rồi thử áp dụng vào một câu."
      estimatedMinutes={minutes}
      primaryLabel="Đã hiểu, sang bước Luyện"
      primaryDisabled={!canProceed}
      isSaving={isSaving}
      onPrimary={onComplete}
      onBack={onBack}
      onSkip={onSkip}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4 space-y-2.5">
          <p className="text-sm font-medium text-slate-900 leading-relaxed">
            {content.coreRuleVi}
          </p>

          {content.keyPointsVi.length > 0 && (
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
              {content.keyPointsVi.map((point, idx) => (
                <li key={idx} className="leading-relaxed">
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>

        <ProgressiveExplanation
          commonMistakeVi={content.commonMistakeVi}
          deepDiveVi={content.deepDiveVi}
        />

        {content.checkQuestion ? (
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="text-xs font-bold text-slate-800">
              Kiểm tra hiểu nhanh (1 câu):
            </div>
            <p className="text-xs font-semibold text-slate-900">
              {content.checkQuestion.promptVi}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {studyChoices(content.checkQuestion.id, content.checkQuestion.options).map((opt) => {
                const isSelected = selectedAnswer === opt;
                const isCorrect = opt === content.checkQuestion?.correctAnswer;
                let style = "border-slate-200 bg-slate-50/60 hover:bg-slate-100 text-slate-800";
                if (selectedAnswer) {
                  if (isSelected && isCorrect) {
                    style =
                      "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-500";
                  } else if (isSelected && !isCorrect) {
                    style = "border-rose-400 bg-rose-50 text-rose-900 font-semibold";
                  } else if (isCorrect) {
                    style = "border-emerald-400 bg-emerald-50/70 text-emerald-900 font-semibold";
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedAnswer(opt)}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-all flex items-center justify-between gap-2 ${style}`}
                  >
                    <span>{opt}</span>
                    {selectedAnswer && isSelected && isCorrect && (
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    )}
                    {selectedAnswer && isSelected && !isCorrect && (
                      <X className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedAnswer && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 leading-relaxed">
                <strong>Giải thích: </strong>
                {content.checkQuestion.explanationVi}
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMarkedUnderstood((prev) => !prev)}
            className={`w-full rounded-xl border p-3.5 text-left text-xs font-semibold flex items-center gap-2.5 transition-all ${
              markedUnderstood
                ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${
                markedUnderstood ? "text-emerald-600" : "text-slate-400"
              }`}
            />
            <span>Tôi đã nắm được quy tắc trọng tâm này và sẵn sàng luyện tập</span>
          </button>
        )}
      </div>
    </GuidedStepShell>
  );
}
