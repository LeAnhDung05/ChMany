"use client";

import Link from "next/link";
import { Award, BookOpen, BrainCircuit, Sparkles } from "lucide-react";
import type { LanguageCode } from "@/types";
import type { DashboardOverviewStats } from "@/lib/dashboard/dashboard-selectors";
import { LearningOverviewSkeleton } from "./DashboardSkeleton";

interface LearningOverviewProps {
  activeLanguage: LanguageCode;
  stats: DashboardOverviewStats;
  isLoading: boolean;
}

export function LearningOverview({
  activeLanguage,
  stats,
  isLoading,
}: LearningOverviewProps) {
  const langLabel = activeLanguage === "de" ? "Tiếng Đức" : "Tiếng Trung";

  return (
    <section aria-labelledby="dashboard-overview-heading" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div>
          <h2
            id="dashboard-overview-heading"
            className="text-sm font-bold text-slate-900 tracking-tight"
          >
            Tổng quan tiến độ ({langLabel})
          </h2>
          <p className="text-xs text-slate-500">
            Số liệu ghi nhận trực tiếp từ bài học, từ vựng SRS và kết quả thi thử của bạn.
          </p>
        </div>
        <Link
          href="/analytics"
          className="text-xs font-semibold text-primary hover:underline"
        >
          Xem phân tích chi tiết →
        </Link>
      </div>

      {isLoading ? (
        <LearningOverviewSkeleton />
      ) : (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <Link
              href={`/vocabulary?lang=${activeLanguage}`}
              className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-emerald-300 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">Từ vựng đã học</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.studiedWords}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {stats.studiedWords > 0
                    ? `${stats.masteredWords} từ đã thuộc vững`
                    : "Chưa có từ trong SRS"}
                </p>
              </div>
            </Link>

            <Link
              href={`/courses?lang=${activeLanguage}`}
              className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-primary/40 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">Bài học hoàn thành</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-primary">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.completedLessons}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {stats.activeCoursePercent !== null && stats.activeCourseLabel
                    ? `Khóa hiện tại: ${stats.activeCoursePercent}% (${stats.activeCourseLabel})`
                    : "Chưa hoàn thành bài nào"}
                </p>
              </div>
            </Link>

            <Link
              href="/progress"
              className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-amber-300 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">Tổng điểm XP</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.totalXp.toLocaleString("vi-VN")}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {stats.longestStreak > 0
                    ? `Kỷ lục chuỗi: ${stats.longestStreak} ngày`
                    : "Tích lũy qua mỗi phiên học"}
                </p>
              </div>
            </Link>

            <Link
              href={`/exams?lang=${activeLanguage}`}
              className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-purple-300 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">Điểm thi thử TB</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                  <Award className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.avgExamScore !== null ? `${stats.avgExamScore}%` : "—"}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {stats.examCount > 0
                    ? `Từ ${stats.examCount} đề thi đã chấm`
                    : "Chưa làm đề thi thử"}
                </p>
              </div>
            </Link>
          </div>

          {!stats.hasAnyActivity && (
            <p className="text-xs text-slate-500 px-1">
              Hoàn thành bài học hoặc phiên ôn từ vựng đầu tiên để hệ thống bắt đầu ghi nhận chỉ số tiến độ thực tế của bạn.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
