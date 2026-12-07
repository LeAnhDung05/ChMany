"use client";

import { useMemo } from "react";
import { Calendar, Flame } from "lucide-react";
import type { LanguageCode, Profile } from "@/types";
import { siteConfig } from "@/config/site";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
      ? `Hôm nay có ${dueWords} từ vựng đến hạn ôn tập SRS — bắt đầu phiên học để giữ nhịp nhé.`
      : greeting.promptVi;

  return (
    <section
      aria-label="Chào mừng và trạng thái học tập"
      className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <UserAvatar
            fullName={user?.fullName}
            email={user?.email}
            avatarUrl={user?.avatarUrl}
            className="h-11 w-11 shrink-0 ring-2 ring-slate-100"
            fallbackClassName="text-sm font-bold"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 capitalize">
                <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                {formattedDate}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                ·
              </span>
              <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px] py-0">
                {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} · {studyPlan.currentLevel} →{" "}
                {studyPlan.targetLevel}
              </Badge>
            </div>

            <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900 leading-snug">
              {greeting.greetingVi}, {displayName}!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{statusLine}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 sm:flex-col sm:items-end">
          {isLoadingLearning ? (
            <Skeleton className="h-8 w-28 rounded-full" />
          ) : (
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${
                streakDays > 0
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : "border-slate-200 bg-slate-50 text-slate-600"
              }`}
              title="Chuỗi ngày học liên tiếp được ghi nhận thực tế"
            >
              <Flame
                className={`h-3.5 w-3.5 shrink-0 ${
                  streakDays > 0 ? "text-amber-500 fill-amber-500" : "text-slate-400"
                }`}
                aria-hidden="true"
              />
              <span>
                {streakDays > 0 ? `${streakDays} ngày liên tiếp` : "Chưa có chuỗi ngày"}
              </span>
            </div>
          )}

          <span className="text-[11px] font-medium text-slate-500">
            Mục tiêu: {PURPOSE_LABELS[studyPlan.learningPurpose] ?? "Giao tiếp thực tế"} ·{" "}
            {studyPlan.dailyMinutes} phút/ngày
          </span>
        </div>
      </div>
    </section>
  );
}
