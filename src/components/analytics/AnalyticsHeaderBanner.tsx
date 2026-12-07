"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AnalyticsExamOverview } from "@/lib/analytics/analytics-view-selectors";
import type { LanguageCode } from "@/types";
import { Award, BarChart3, Flame, History } from "lucide-react";

interface AnalyticsHeaderBannerProps {
  activeLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  examOverview: AnalyticsExamOverview;
  currentStreak: number;
  totalXp: number;
}

export function AnalyticsHeaderBanner({
  activeLanguage,
  onSelectLanguage,
  isAuthenticated,
  isLoading,
  examOverview,
  currentStreak,
  totalXp,
}: AnalyticsHeaderBannerProps) {
  const isGerman = activeLanguage === "de";

  return (
    <section
      aria-label="Tổng quan Phân tích năng lực"
      className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-[0_1px_2px_rgba(31,29,26,0.035)] space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                isGerman
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-red-200 bg-red-50 text-red-700"
              )}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>
                Phân Tích Năng Lực · {isGerman ? "Tiếng Đức CEFR" : "Tiếng Trung HSK / TOCFL"}
              </span>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Phân Tích Năng Lực &amp; Tiến Độ Thi Thử
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Tổng hợp trực tiếp từ bài thi đã chấm và phiên luyện 4 kỹ năng của bạn. Các bài đang chờ
            chấm không được tính vào tỷ lệ đạt hoặc điểm trung bình.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={`/exams?lang=${activeLanguage}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:border-primary/40 hover:bg-indigo-50/60 hover:text-primary"
            )}
          >
            <Award className="h-3.5 w-3.5 text-primary" />
            <span>Kho đề thi thử</span>
          </Link>

          <Link
            href="/exam-history"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50"
            )}
          >
            <History className="h-3.5 w-3.5 text-slate-500" />
            <span>Lịch sử thi</span>
          </Link>

          <div
            className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs"
            role="group"
            aria-label="Chọn ngôn ngữ phân tích"
          >
            <button
              type="button"
              aria-pressed={isGerman}
              onClick={() => onSelectLanguage("de")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap",
                isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              🇩🇪 Tiếng Đức
            </button>
            <button
              type="button"
              aria-pressed={!isGerman}
              onClick={() => onSelectLanguage("zh")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap",
                !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              🇨🇳 Tiếng Trung
            </button>
          </div>
        </div>
      </div>

      {/* Real KPI Summary Strip */}
      {isAuthenticated && (
        <div
          data-testid="analytics-kpi-strip"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100"
        >
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 rounded-xl border border-slate-100 bg-slate-50 animate-pulse"
              />
            ))
          ) : (
            <>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <span className="text-[11px] font-medium text-slate-500 block">
                  Bài thi đã chấm
                </span>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {examOverview.gradedCount}
                </span>
                {examOverview.pendingReviewCount > 0 && (
                  <span className="text-[10px] text-amber-700 font-semibold block">
                    +{examOverview.pendingReviewCount} bài chờ chấm
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <span className="text-[11px] font-medium text-slate-500 block">
                  Điểm thi trung bình
                </span>
                <span className="text-lg font-extrabold text-primary tabular-nums">
                  {examOverview.averagePercentage !== null
                    ? `${examOverview.averagePercentage}%`
                    : "—"}
                </span>
                {examOverview.bestPercentage !== null && (
                  <span className="text-[10px] text-slate-500 block tabular-nums">
                    Cao nhất: {examOverview.bestPercentage}%
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <span className="text-[11px] font-medium text-slate-500 block">
                  Tỷ lệ đạt chuẩn
                </span>
                <span className="text-lg font-extrabold text-emerald-700 tabular-nums">
                  {examOverview.passRatePercent !== null
                    ? `${examOverview.passRatePercent}%`
                    : "—"}
                </span>
                {examOverview.gradedCount > 0 && (
                  <span className="text-[10px] text-slate-500 block tabular-nums">
                    {examOverview.passedCount}/{examOverview.gradedCount} lượt đạt
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <Flame className="h-3 w-3 text-amber-500" />
                  <span>Chuỗi học &amp; XP</span>
                </span>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {currentStreak} ngày
                </span>
                <span className="text-[10px] text-slate-500 block tabular-nums">
                  Tổng tích lũy: {totalXp.toLocaleString("vi-VN")} XP
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
