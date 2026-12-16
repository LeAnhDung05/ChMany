"use client";

import Link from "next/link";
import { Check, Compass, Play, Settings2 } from "lucide-react";
import type { LanguageCode } from "@/types";
import { cn } from "@/lib/utils";

interface LearningRoadmapTrackProps {
  activeLanguage: LanguageCode;
  currentLevel: string;
  currentPercent: number;
}

const ZH_LEVELS = ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5"] as const;
const DE_LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;

function normalizeLevelIndex(levels: readonly string[], currentLevel: string): number {
  const normalized = currentLevel.trim().toUpperCase();
  const idx = levels.findIndex((lv) => normalized.includes(lv.toUpperCase()));
  return idx >= 0 ? idx : 0;
}

export function LearningRoadmapTrack({
  activeLanguage,
  currentLevel,
  currentPercent,
}: LearningRoadmapTrackProps) {
  const levels = activeLanguage === "de" ? DE_LEVELS : ZH_LEVELS;
  const activeIdx = normalizeLevelIndex(levels, currentLevel);

  return (
    <section aria-labelledby="dashboard-roadmap-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h2
          id="dashboard-roadmap-heading"
          className="flex items-center gap-2 text-base font-extrabold tracking-tight text-foreground"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent text-primary">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>Lộ trình học đề xuất cho bạn</span>
        </h2>

        <Link
          href={`/study-plan?lang=${activeLanguage}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/35 hover:bg-accent/60 hover:text-primary"
        >
          <Settings2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Tùy chỉnh lộ trình</span>
        </Link>
      </div>

      <div className="rounded-[22px] border border-border/90 bg-card p-4 sm:p-5 chmany-soft-shadow">
        <div className="relative grid grid-cols-5 gap-2">
          {/* Background connecting track line */}
          <div
            className="pointer-events-none absolute left-[10%] right-[10%] top-[15px] h-[3px] rounded-full bg-border/80"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-[10%] top-[15px] h-[3px] rounded-full bg-gradient-to-r from-emerald-500 to-primary transition-all duration-300"
            style={{
              width: `${Math.min(80, (activeIdx / (levels.length - 1)) * 80)}%`,
            }}
            aria-hidden="true"
          />

          {levels.map((level, idx) => {
            const state =
              idx < activeIdx
                ? "completed"
                : idx === activeIdx
                  ? "active"
                  : idx === activeIdx + 1
                    ? "next"
                    : "future";

            const statusLabel =
              state === "completed"
                ? "Đã hoàn thành"
                : state === "active"
                  ? `Đang học (${currentPercent}%)`
                  : state === "next"
                    ? "Tiếp theo"
                    : "Định hướng";

            return (
              <Link
                key={level}
                href={`/courses?lang=${activeLanguage}&level=${encodeURIComponent(level)}`}
                className="group relative z-10 flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-xl py-0.5"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform group-hover:scale-110",
                    state === "completed" &&
                      "border-emerald-500 bg-emerald-500 text-white shadow-sm",
                    state === "active" &&
                      "chmany-violet-gradient border-white dark:border-card text-white ring-4 ring-primary/20 shadow-md",
                    state === "next" &&
                      "border-primary/40 bg-card text-primary",
                    state === "future" &&
                      "border-border bg-card text-muted-foreground/50"
                  )}
                >
                  {state === "completed" ? (
                    <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                  ) : state === "active" ? (
                    <Play className="h-3.5 w-3.5 fill-white ml-0.5" aria-hidden="true" />
                  ) : (
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        state === "next" ? "bg-primary/60" : "bg-border"
                      )}
                    />
                  )}
                </span>

                <span
                  className={cn(
                    "mt-2 text-xs font-extrabold",
                    state === "active" ? "text-primary" : "text-foreground"
                  )}
                >
                  {level}
                </span>
                <span
                  className={cn(
                    "mt-0.5 text-[10px] sm:text-[11px] font-medium leading-tight",
                    state === "completed"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : state === "active"
                        ? "text-primary font-semibold"
                        : "text-muted-foreground"
                  )}
                >
                  {statusLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
