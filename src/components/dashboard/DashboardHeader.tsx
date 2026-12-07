"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Calendar, Flame, Sparkles } from "lucide-react";
import type { LanguageCode, Profile } from "@/types";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  getTimeGreeting,
  PURPOSE_LABELS,
  type StudyPlanState,
} from "@/lib/dashboard/dashboard-selectors";

interface DashboardHeaderProps {
  user: Profile | null;
  activeLanguage: LanguageCode;
  studyPlan: StudyPlanState;
  streakDays: number;
  dueWords: number;
  isLoadingLearning: boolean;
}

export function DashboardHeader({
  user,
  activeLanguage,
  studyPlan,
  streakDays,
  dueWords,
  isLoadingLearning,
}: DashboardHeaderProps) {
  const isGerman = activeLanguage === "de";

  const { greeting, formattedDate } = useMemo(() => {
    const now = new Date();
    return {
      greeting: getTimeGreeting(now.getHours()),
      formattedDate: new Intl.DateTimeFormat("vi-VN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now),
    };
  }, []);

  const displayName = user?.fullName?.trim() || `Học viên ${siteConfig.name}`;

  const statusLine = isLoadingLearning
    ? greeting.promptVi
    : dueWords > 0
      ? `Hôm nay có ${dueWords} từ vựng đến hạn ôn tập SRS — tiếp tục đúng bài học và giữ nhịp đều đặn.`
      : greeting.promptVi;

  return (
    <section
      aria-label="Chào mừng và trạng thái học tập"
      className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between pb-1"
    >
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          <span>TỔNG QUAN HỌC TẬP HÔM NAY</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 normal-case tracking-normal font-medium">
            <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
            {formattedDate}
          </span>
          <Badge variant={isGerman ? "german" : "chinese"} className="text-[10px] py-0 normal-case tracking-normal">
            {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} · {studyPlan.currentLevel} →{" "}
            {studyPlan.targetLevel}
          </Badge>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-[-0.025em] text-foreground leading-[1.15]">
          {greeting.greetingVi}, {displayName}.
        </h2>

        <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
          {statusLine}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {isLoadingLearning ? (
          <Skeleton className="h-9 w-32 rounded-full" />
        ) : (
          <div
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold",
              streakDays > 0
                ? "border-[#E7C9AE] bg-[#FAF0E6] text-[#9A4B2A] dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
                : "border-border bg-muted text-muted-foreground"
            )}
            title="Chuỗi ngày học liên tiếp được ghi nhận thực tế"
          >
            <Flame
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                streakDays > 0 ? "text-[#B85D38] fill-[#B85D38]" : "text-muted-foreground"
              )}
              aria-hidden="true"
            />
            <span>
              {streakDays > 0 ? `${streakDays} ngày liên tiếp` : "Chưa có chuỗi ngày"}
            </span>
          </div>
        )}

        <Link
          href={`/tools?lang=${activeLanguage}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 rounded-full px-3.5 text-xs font-semibold gap-1.5"
          )}
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Trợ lý AI</span>
        </Link>

        <span className="sr-only">
          Mục tiêu: {PURPOSE_LABELS[studyPlan.learningPurpose] ?? "Giao tiếp thực tế"} ·{" "}
          {studyPlan.dailyMinutes} phút/ngày
        </span>
      </div>
    </section>
  );
}
