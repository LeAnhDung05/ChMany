"use client";

import type { GuidedStepKey, GuidedStepsMap } from "@/types";
import { stepMinutes } from "@/lib/learning-loop/duration";
import { GUIDED_STEP_ORDER } from "@/lib/learning-loop/types";
import { Check, SkipForward } from "lucide-react";

const STEP_META: Record<
  GuidedStepKey,
  { number: number; labelVi: string }
> = {
  learn: { number: 1, labelVi: "Học" },
  listen: { number: 2, labelVi: "Nghe" },
  understand: { number: 3, labelVi: "Hiểu" },
  practice: { number: 4, labelVi: "Luyện" },
  recall: { number: 5, labelVi: "Nhớ lại" },
};

interface FiveStepProgressProps {
  targetMinutes: number;
  steps: GuidedStepsMap;
  activeStep: GuidedStepKey;
  onSelectStep: (step: GuidedStepKey) => void;
}

export function FiveStepProgress({
  steps,
  targetMinutes,
  activeStep,
  onSelectStep,
}: FiveStepProgressProps) {
  const minutes = stepMinutes(targetMinutes);
  const activeIndex = GUIDED_STEP_ORDER.indexOf(activeStep);
  const remainingMinutes = GUIDED_STEP_ORDER.reduce((sum, key) => {
    const st = steps[key]?.status;
    if (st === "completed" || st === "skipped") return sum;
    return sum + minutes[key];
  }, 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-900">
          Bước {activeIndex + 1}/5: {STEP_META[activeStep].labelVi}
        </span>
        <span className="text-slate-500">
          Dự kiến còn lại: <strong className="text-slate-800">~{remainingMinutes} phút</strong>
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {GUIDED_STEP_ORDER.map((key) => {
          const meta = STEP_META[key];
          const status = steps[key]?.status ?? "pending";
          const isActive = key === activeStep;
          const isCompleted = status === "completed";
          const isSkipped = status === "skipped";

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectStep(key)}
              aria-current={isActive ? "step" : undefined}
              className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all ${
                isActive
                  ? "border-primary bg-indigo-50/80 text-primary ring-1 ring-primary/30 shadow-2xs"
                  : isCompleted
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-50"
                    : isSkipped
                      ? "border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-50"
                      : "border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold mb-1 ${
                  isActive
                    ? "bg-primary text-white"
                    : isCompleted
                      ? "bg-emerald-600 text-white"
                      : isSkipped
                        ? "bg-amber-500 text-white"
                        : "bg-slate-200 text-slate-600"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isSkipped ? (
                  <SkipForward className="h-3 w-3" />
                ) : (
                  meta.number
                )}
              </div>
              <span className="text-[11px] font-bold leading-tight">{meta.labelVi}</span>
              <span className="text-[10px] opacity-75 hidden sm:inline">{minutes[key]}p</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
