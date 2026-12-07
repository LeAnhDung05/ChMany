"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ExamCenterLearnerOverview } from "@/lib/exams/exam-center-selectors";
import type { LanguageCode } from "@/types";
import { Award, BarChart3, History, ShieldCheck } from "lucide-react";

interface ExamCenterHeaderProps {
  activeLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  overview: ExamCenterLearnerOverview;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export function ExamCenterHeader({
  activeLanguage,
  onSelectLanguage,
  overview,
  isAuthenticated,
  isLoading,
}: ExamCenterHeaderProps) {
  const isGerman = activeLanguage === "de";
  const hasPersonalActivity =
    isAuthenticated && (overview.completedGradedCount > 0 || overview.inProgressCount > 0);

  return (
    <section
      aria-label="Tổng quan Kho đề thi thử"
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
              <Award className="h-3.5 w-3.5" />
              <span>
                {isGerman ? "Khảo thí Tiếng Đức · Goethe / telc" : "Khảo thí Tiếng Trung · HSK / TOCFL"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                {isLoading ? "Đang tải..." : `${overview.totalAvailableExams} bộ đề sẵn sàng`}
              </span>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {isGerman
              ? "Kho Đề Thi Thử Tiếng Đức (Goethe / telc)"
              : "Kho Đề Thi Thử Tiếng Trung (HSK / TOCFL)"}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Luyện thi theo định dạng chuẩn quốc tế với bấm giờ máy chủ, lưu nháp tự động, chấm trắc
            nghiệm tức thì và giải thích đáp án chi tiết.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={`/analytics?lang=${activeLanguage}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:border-primary/40 hover:bg-indigo-50/60 hover:text-primary"
            )}
          >
            <BarChart3 className="h-3.5 w-3.5 text-primary" />
            <span>Phân tích năng lực</span>
          </Link>

          <Link
            href="/exam-history"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50"
            )}
          >
            <History className="h-3.5 w-3.5 text-slate-500" />
            <span>Lịch sử thi &amp; Điểm số</span>
          </Link>

          {/* Compact mobile/tablet language switcher */}
          <div className="flex lg:hidden rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => onSelectLanguage("de")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap",
                isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              🇩🇪 Đức
            </button>
            <button
              type="button"
              onClick={() => onSelectLanguage("zh")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap",
                !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              🇨🇳 Trung
            </button>
          </div>
        </div>
      </div>

      {/* Real Personal Exam Metrics Strip */}
      {hasPersonalActivity && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Bài đã chấm</span>
            <span className="text-base font-extrabold text-slate-900 tabular-nums">
              {overview.completedGradedCount} lượt
            </span>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Lượt đạt chuẩn</span>
            <span className="text-base font-extrabold text-emerald-700 tabular-nums">
              {overview.passedCount} / {overview.completedGradedCount}
            </span>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Điểm cao nhất</span>
            <span className="text-base font-extrabold text-primary tabular-nums">
              {overview.bestScorePercent !== null ? `${overview.bestScorePercent}%` : "—"}
            </span>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Đang làm dở</span>
            <span className="text-base font-extrabold text-amber-700 tabular-nums">
              {overview.inProgressCount} bài
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
