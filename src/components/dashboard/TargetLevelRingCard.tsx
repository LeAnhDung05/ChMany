"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart2, Pencil, Check } from "lucide-react";
import type { LanguageCode } from "@/types";
import {
  GOAL_MINUTES_OPTIONS,
  PURPOSE_LABELS,
  type StudyPlanState,
} from "@/lib/dashboard/dashboard-selectors";
import { cn } from "@/lib/utils";

interface TargetLevelRingCardProps {
  activeLanguage: LanguageCode;
  studyPlan: StudyPlanState;
  coursePercent: number;
  savingGoal: boolean;
  onChangeDailyGoal: (minutes: number) => void;
}

export function TargetLevelRingCard({
  activeLanguage,
  studyPlan,
  coursePercent,
  savingGoal,
  onChangeDailyGoal,
}: TargetLevelRingCardProps) {
  const [editing, setEditing] = useState(false);

  const clamped = Math.min(100, Math.max(0, Math.round(coursePercent)));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (clamped / 100) * circumference;

  const purposeText =
    PURPOSE_LABELS[studyPlan.learningPurpose] || "Giao tiếp thực tế";

  return (
    <section
      aria-labelledby="dashboard-target-goal-heading"
      className="rounded-[22px] border border-border/90 bg-card p-5 chmany-soft-shadow space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="dashboard-target-goal-heading"
          className="flex items-center gap-2 text-sm font-extrabold text-foreground"
        >
          <BarChart2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>Mục tiêu {studyPlan.targetLevel}</span>
        </h2>

        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          aria-expanded={editing}
          aria-label="Chỉnh thời lượng học mỗi ngày"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
        >
          {editing ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className="flex items-center gap-4">
        {/* Crisp SVG Circular Progress Ring */}
        <div
          className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Tiến độ mục tiêu ${studyPlan.targetLevel}: ${clamped}%`}
        >
          <svg className="h-[84px] w-[84px] -rotate-90" viewBox="0 0 84 84">
            <circle
              cx="42"
              cy="42"
              r={radius}
              strokeWidth="7.5"
              fill="none"
              className="stroke-secondary"
            />
            <circle
              cx="42"
              cy="42"
              r={radius}
              strokeWidth="7.5"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              className="stroke-primary transition-all duration-500"
            />
          </svg>
          <span className="absolute text-base font-extrabold text-foreground tabular-nums">
            {clamped}%
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Cam kết mỗi ngày</p>
          <p className="text-base font-extrabold text-foreground tabular-nums">
            {studyPlan.dailyMinutes} phút / ngày
          </p>
          <p className="truncate text-[11px] font-semibold text-primary">
            {studyPlan.currentLevel} → {studyPlan.targetLevel} · {purposeText}
          </p>
        </div>
      </div>

      {editing && (
        <div className="space-y-2.5 border-t border-border/70 pt-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
            <span>Chọn thời lượng {savingGoal ? "(Đang lưu...)" : ""}</span>
            <Link
              href={`/study-plan?lang=${activeLanguage}`}
              className="text-primary hover:underline font-bold"
            >
              Chi tiết →
            </Link>
          </div>
          <div
            className="grid grid-cols-4 gap-1.5"
            role="group"
            aria-label="Chọn mục tiêu phút mỗi ngày"
          >
            {GOAL_MINUTES_OPTIONS.map((mins) => {
              const selected = studyPlan.dailyMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  aria-pressed={selected}
                  disabled={savingGoal}
                  onClick={() => onChangeDailyGoal(mins)}
                  className={cn(
                    "rounded-xl py-1.5 text-xs font-bold border transition-all",
                    selected
                      ? "chmany-violet-gradient border-transparent text-white shadow-sm"
                      : "border-border bg-muted/60 text-foreground hover:bg-accent hover:text-primary"
                  )}
                >
                  {mins}p
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
