"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  PlayCircle,
  Zap,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import type { LearningSummaryResponse } from "@/lib/db/browser-learning-client";
import type {
  DashboardOverviewStats,
  WeeklyActivitySummary,
} from "@/lib/dashboard/dashboard-selectors";
import { cn } from "@/lib/utils";

interface StudyStatsWidgetProps {
  activeLanguage: LanguageCode;
  stats: DashboardOverviewStats;
  weeklyActivity: WeeklyActivitySummary;
  summary: LearningSummaryResponse | null;
}

function formatStudyMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0 phút";
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins} phút`;
  if (mins === 0) return `${hours} giờ`;
  return `${hours} giờ ${mins} phút`;
}

export function StudyStatsWidget({
  activeLanguage,
  stats,
  weeklyActivity,
  summary,
}: StudyStatsWidgetProps) {
  const [range, setRange] = useState<"7d" | "30d">("7d");

  const metrics = useMemo(() => {
    const now = Date.now();
    const cutoffMs = (range === "7d" ? 7 : 30) * 86_400_000;

    const recentTxs = (summary?.recentXpTransactions ?? []).filter((tx) => {
      const ts = Date.parse(tx.createdAt);
      return Number.isFinite(ts) && now - ts <= cutoffMs;
    });

    const recentSrs = (summary?.srsHistory ?? []).filter((entry) => {
      const ts = Date.parse(entry.reviewedAt);
      return Number.isFinite(ts) && now - ts <= cutoffMs;
    });

    const practiceRuns =
      range === "7d"
        ? weeklyActivity.totalActivitiesWeek + weeklyActivity.totalSrsWeek
        : recentTxs.length + recentSrs.length;

    // Conservative real estimate: completed lessons (~12m) + SRS reviews (~0.5m) + activity (~3m)
    const estimatedMinutes = Math.max(
      stats.completedLessons * 12 +
        Math.round(recentSrs.length * 0.5) +
        recentTxs.length * 3,
      stats.hasAnyActivity ? 5 : 0
    );

    return {
      lessonsCompleted: stats.completedLessons,
      practiceRuns,
      accuracyLabel: stats.avgExamScore !== null ? `${stats.avgExamScore}%` : "—",
      totalTimeLabel: formatStudyMinutes(estimatedMinutes),
    };
  }, [range, summary, stats, weeklyActivity]);

  return (
    <section
      aria-labelledby="dashboard-stats-widget-heading"
      data-testid="dashboard-zone-progress"
      className="rounded-[22px] border border-border/90 bg-card p-5 chmany-soft-shadow space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="dashboard-stats-widget-heading"
          className="flex items-center gap-2 text-sm font-extrabold text-foreground"
        >
          <BarChart3 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>Thống kê học tập</span>
        </h2>
        <Link
          href={`/analytics?lang=${activeLanguage}`}
          className="text-[11px] font-bold text-primary hover:underline"
        >
          Chi tiết →
        </Link>
      </div>

      {/* 7 ngày / 30 ngày Pill Switcher */}
      <div
        className="inline-flex w-full rounded-full bg-muted/75 p-1"
        role="group"
        aria-label="Khoảng thời gian thống kê"
      >
        {(
          [
            { key: "7d", label: "7 ngày" },
            { key: "30d", label: "30 ngày" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={range === tab.key}
            onClick={() => setRange(tab.key)}
            className={cn(
              "flex-1 rounded-full py-1.5 text-xs font-bold transition-all",
              range === tab.key
                ? "bg-card text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Clean Icon Metric Rows */}
      <dl className="space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-2.5 font-medium text-muted-foreground">
            <PlayCircle className="h-4 w-4 text-blue-500 shrink-0" aria-hidden="true" />
            <span>Số bài đã học</span>
          </dt>
          <dd className="font-extrabold text-foreground tabular-nums">
            {metrics.lessonsCompleted}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-2.5 font-medium text-muted-foreground">
            <Zap className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span>Luyện tập</span>
          </dt>
          <dd className="font-extrabold text-foreground tabular-nums">
            {metrics.practiceRuns} lần
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-2.5 font-medium text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>Tỷ lệ đúng</span>
          </dt>
          <dd className="font-extrabold text-foreground tabular-nums">
            {metrics.accuracyLabel}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-2.5 font-medium text-muted-foreground">
            <Clock className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <span>Tổng thời gian</span>
          </dt>
          <dd className="font-extrabold text-foreground tabular-nums">
            {metrics.totalTimeLabel}
          </dd>
        </div>
      </dl>
    </section>
  );
}
