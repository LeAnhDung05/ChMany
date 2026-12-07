"use client";

import Link from "next/link";
import { Award, BookOpen, BrainCircuit, Flame } from "lucide-react";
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
      <div className="sr-only">
        <h2 id="dashboard-overview-heading">Tổng quan tiến độ ({langLabel})</h2>
      </div>

      {isLoading ? (
        <LearningOverviewSkeleton />
      ) : (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* KPI 1: Vocabulary SRS (Deep Sage) */}
            <Link
              href={`/vocabulary?lang=${activeLanguage}`}
              className="group rounded-2xl border border-border bg-muted/45 p-4 sm:p-5 transition-all hover:border-primary/40 hover:bg-card flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-primary/20 bg-accent text-primary">
                  <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  TỪ VỰNG SRS
                </span>
              </div>
              <div>
                <div className="text-3xl font-extrabold tracking-tight text-[#2F665D] dark:text-[#5FB5A6] tabular-nums leading-none">
                  {stats.studiedWords}
                </div>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {stats.studiedWords > 0
                    ? `${stats.masteredWords} ĐÃ THUỘC VỮNG`
                    : "CHƯA CÓ TỪ SRS"}
                </p>
              </div>
            </Link>

            {/* KPI 2: Streak / XP (Warm Terracotta) */}
            <Link
              href="/progress"
              className="group rounded-2xl border border-border bg-muted/45 p-4 sm:p-5 transition-all hover:border-[#B85D38]/40 hover:bg-card flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E7C9AE] bg-[#FAF0E6] text-[#B85D38] dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-[#E59872]">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  TỔNG XP &amp; STREAK
                </span>
              </div>
              <div>
                <div className="text-3xl font-extrabold tracking-tight text-[#B85D38] dark:text-[#E59872] tabular-nums leading-none">
                  {stats.totalXp.toLocaleString("vi-VN")}
                </div>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {stats.longestStreak > 0
                    ? `XP · KỶ LỤC ${stats.longestStreak} NGÀY`
                    : "XP TÍCH LŨY"}
                </p>
              </div>
            </Link>

            {/* KPI 3: Completed Lessons (Muted Lavender) */}
            <Link
              href={`/courses?lang=${activeLanguage}`}
              className="group rounded-2xl border border-border bg-muted/45 p-4 sm:p-5 transition-all hover:border-[#6D5CAE]/40 hover:bg-card flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#D8D1EE] bg-[#F2EFFA] text-[#6D5CAE] dark:border-purple-800/60 dark:bg-purple-950/40 dark:text-[#A598DE]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  BÀI HOÀN THÀNH
                </span>
              </div>
              <div>
                <div className="text-3xl font-extrabold tracking-tight text-[#6D5CAE] dark:text-[#A598DE] tabular-nums leading-none">
                  {stats.completedLessons}
                </div>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate">
                  {stats.activeCoursePercent !== null && stats.activeCourseLabel
                    ? `KHÓA ${stats.activeCourseLabel}: ${stats.activeCoursePercent}%`
                    : "CHƯA HOÀN THÀNH BÀI"}
                </p>
              </div>
            </Link>

            {/* KPI 4: Exam Accuracy (Warm Ochre) */}
            <Link
              href={`/analytics?lang=${activeLanguage}`}
              className="group rounded-2xl border border-border bg-muted/45 p-4 sm:p-5 transition-all hover:border-[#A96E2D]/40 hover:bg-card flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E8D5B7] bg-[#FBF4E8] text-[#A96E2D] dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-[#E2B26F]">
                  <Award className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  ĐIỂM THI TB
                </span>
              </div>
              <div>
                <div className="text-3xl font-extrabold tracking-tight text-[#A96E2D] dark:text-[#E2B26F] tabular-nums leading-none">
                  {stats.avgExamScore !== null ? `${stats.avgExamScore}%` : "—"}
                </div>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {stats.examCount > 0
                    ? `TỪ ${stats.examCount} ĐỀ ĐÃ CHẤM`
                    : "CHƯA CÓ ĐỀ ĐÃ CHẤM"}
                </p>
              </div>
            </Link>
          </div>

          {!stats.hasAnyActivity && (
            <p className="text-xs text-muted-foreground px-1">
              Hoàn thành bài học hoặc phiên ôn từ vựng đầu tiên để hệ thống bắt đầu ghi nhận chỉ số
              tiến độ thực tế của bạn.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
