"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PracticeAnalyticsSummary } from "@/lib/practice/practice-selectors";
import type { LanguageCode } from "@/types";
import { BrainCircuit, ListChecks, Zap } from "lucide-react";

interface PracticeHeaderBannerProps {
  activeLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  analytics: PracticeAnalyticsSummary;
  isAuthenticated: boolean;
}

export function PracticeHeaderBanner({
  activeLanguage,
  onSelectLanguage,
  analytics,
  isAuthenticated,
}: PracticeHeaderBannerProps) {
  const isGerman = activeLanguage === "de";

  return (
    <section
      aria-label="Tổng quan Trung tâm luyện tập"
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
              <ListChecks className="h-3.5 w-3.5" />
              <span>Trung Tâm Luyện Tập · 12 Dạng Bài</span>
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {isGerman ? "Hệ Tiếng Đức (CEFR A1–B2)" : "Hệ Tiếng Trung (HSK & TOCFL)"}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Luyện Tập Chủ Động {isGerman ? "Tiếng Đức" : "Tiếng Trung"}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Sinh đề mới tự động từ ngân hàng từ vựng, ngữ pháp và hội thoại của {siteConfig.name}.
            Chấm điểm tức thì, giải thích chi tiết và ghi nhận tiến độ thực tế.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={`/vocabulary?lang=${activeLanguage}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:border-primary/40 hover:bg-indigo-50/60 hover:text-primary"
            )}
          >
            <BrainCircuit className="h-3.5 w-3.5 text-primary" />
            <span>Ôn Flashcard SRS</span>
          </Link>

          <Link
            href={`/speed-quiz?lang=${activeLanguage}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:border-amber-300 hover:bg-amber-50/70 hover:text-amber-800"
            )}
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>Phản xạ 60s</span>
          </Link>

          {/* Compact mobile/tablet language switcher */}
          <div className="flex lg:hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => onSelectLanguage("de")}
              className={cn(
                "flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-all",
                isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              <span>🇩🇪</span>
              <span>Đức</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectLanguage("zh")}
              className={cn(
                "flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-all",
                !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              <span>🇨🇳</span>
              <span>Trung</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real Learner Metrics Strip (only when authenticated & has history) */}
      {isAuthenticated && analytics.totalSessions > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Phiên đã luyện</span>
            <span className="text-base font-extrabold text-slate-900 tabular-nums">
              {analytics.totalSessions} phiên
            </span>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Điểm trung bình</span>
            <span className="text-base font-extrabold text-primary tabular-nums">
              {analytics.averageScore ?? 0}%
            </span>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Dạng bài đã đạt (≥70%)</span>
            <span className="text-base font-extrabold text-emerald-700 tabular-nums">
              {analytics.completedModeSet.size} / 13
            </span>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-[11px] font-medium text-slate-500 block">Chủ đề cần củng cố</span>
            <span className="text-base font-extrabold text-amber-700 truncate block">
              {analytics.recommendedTopic || "Ổn định"}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
