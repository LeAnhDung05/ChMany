"use client";

import Link from "next/link";
import { BarChart3, CheckCircle2 } from "lucide-react";
import type { LanguageCode } from "@/types";
import type { WeeklyActivitySummary } from "@/lib/dashboard/dashboard-selectors";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WeeklyActivitySkeleton } from "./DashboardSkeleton";
import { DashboardEmptyState } from "./DashboardEmptyState";

interface WeeklyActivityChartProps {
  activeLanguage: LanguageCode;
  weeklyActivity: WeeklyActivitySummary;
  isLoading: boolean;
}

export function WeeklyActivityChart({
  activeLanguage,
  weeklyActivity,
  isLoading,
}: WeeklyActivityChartProps) {
  if (isLoading) {
    return <WeeklyActivitySkeleton />;
  }

  const maxBarScale = Math.max(
    weeklyActivity.maxDayXp,
    ...weeklyActivity.days.map((d) => (d.activities + d.srsCount) * 10),
    1
  );

  return (
    <section aria-labelledby="dashboard-weekly-heading">
      <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardHeader className="p-5 pb-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle
              id="dashboard-weekly-heading"
              className="text-sm font-bold text-slate-900"
            >
              Hoạt động học tập 7 ngày gần nhất
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Ghi nhận từ các phiên học, lượt ôn SRS và bài luyện tập thực tế của bạn.
            </CardDescription>
          </div>
          <Link
            href="/progress"
            className="text-xs font-semibold text-primary hover:underline shrink-0"
          >
            Xem lịch sử chi tiết →
          </Link>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          {!weeklyActivity.hasAnyActivity ? (
            <DashboardEmptyState
              icon={BarChart3}
              compact
              title="Chưa có hoạt động nào được ghi nhận trong 7 ngày qua"
              description="Khi bạn hoàn thành một bài học, ôn thẻ từ vựng SRS hoặc làm bài luyện tập, biểu đồ tiến độ theo ngày sẽ tự động cập nhật tại đây."
              ctaLabel="Bắt đầu phiên học hôm nay"
              ctaHref={`/learning-loop?lang=${activeLanguage}`}
            />
          ) : (
            <>
              {/* Concise real weekly totals */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                <div>
                  Ngày có học:{" "}
                  <strong className="text-slate-900 tabular-nums">
                    {weeklyActivity.activeDaysCount}/7 ngày
                  </strong>
                </div>
                <div>
                  Tổng XP tuần:{" "}
                  <strong className="text-emerald-700 tabular-nums">
                    +{weeklyActivity.totalXpWeek} XP
                  </strong>
                </div>
                <div>
                  Hoạt động ghi nhận:{" "}
                  <strong className="text-slate-900 tabular-nums">
                    {weeklyActivity.totalActivitiesWeek} lượt
                  </strong>
                </div>
                {weeklyActivity.totalSrsWeek > 0 && (
                  <div>
                    Thẻ SRS đã ôn:{" "}
                    <strong className="text-slate-900 tabular-nums">
                      {weeklyActivity.totalSrsWeek} thẻ
                    </strong>
                  </div>
                )}
              </div>

              {/* Clean 7-day vertical bar chart + day pills */}
              <div
                className="grid grid-cols-7 gap-1.5 sm:gap-2.5 pt-2"
                role="list"
                aria-label="Biểu đồ hoạt động 7 ngày gần nhất"
              >
                {weeklyActivity.days.map((day) => {
                  const hasActivity = day.xp > 0 || day.activities > 0 || day.srsCount > 0;
                  const visualValue =
                    day.xp > 0 ? day.xp : (day.activities + day.srsCount) * 10;
                  const heightPercent = hasActivity
                    ? Math.max(18, Math.round((visualValue / maxBarScale) * 100))
                    : 8;

                  const dayAria = `${day.fullDateLabel}: ${day.xp} XP, ${day.activities} hoạt động, ${day.srsCount} thẻ SRS`;

                  return (
                    <div
                      key={day.dateKey}
                      role="listitem"
                      aria-label={dayAria}
                      title={dayAria}
                      className={`rounded-xl border px-1.5 py-2.5 sm:px-2.5 flex flex-col items-center justify-between gap-2 transition-colors ${
                        day.isToday
                          ? "border-primary/40 bg-indigo-50/50"
                          : hasActivity
                            ? "border-emerald-200/80 bg-emerald-50/35"
                            : "border-slate-200/70 bg-slate-50/40"
                      }`}
                    >
                      <span
                        className={`text-[10px] font-bold uppercase whitespace-nowrap ${
                          day.isToday ? "text-primary" : "text-slate-500"
                        }`}
                      >
                        <span className="sm:hidden">{day.compactLabel}</span>
                        <span className="hidden sm:inline">{day.shortLabel}</span>
                      </span>

                      <div className="w-full h-16 flex items-end justify-center px-1">
                        <div
                          className={`w-full max-w-[26px] rounded-t-md transition-all ${
                            day.isToday && hasActivity
                              ? "bg-primary"
                              : hasActivity
                                ? "bg-emerald-500"
                                : "bg-slate-200/90"
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>

                      <div className="flex flex-col items-center gap-0.5 text-center">
                        <div className="flex items-center gap-0.5">
                          {hasActivity && (
                            <CheckCircle2
                              className={`h-3 w-3 shrink-0 ${
                                day.isToday ? "text-primary" : "text-emerald-600"
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-[10px] sm:text-[11px] font-bold tabular-nums ${
                              hasActivity
                                ? day.isToday
                                  ? "text-primary"
                                  : "text-emerald-700"
                                : "text-slate-400"
                            }`}
                          >
                            {day.xp > 0 ? `+${day.xp}` : hasActivity ? `${day.srsCount} thẻ` : "—"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
