"use client";

import Link from "next/link";
import type { ExamScoreTimelinePoint } from "@/lib/analytics/analytics-view-selectors";
import type { LanguageCode } from "@/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowRight, ExternalLink, TrendingUp } from "lucide-react";

interface ExamScoreTrendCardProps {
  activeLanguage: LanguageCode;
  isAuthenticated: boolean;
  isLoading: boolean;
  timeline: ExamScoreTimelinePoint[];
  latestDelta: number | null;
}

export function ExamScoreTrendCard({
  activeLanguage,
  isAuthenticated,
  isLoading,
  timeline,
  latestDelta,
}: ExamScoreTrendCardProps) {
  const gradedTimeline = timeline.filter((point) => !point.isPendingReview).slice(-8);
  const reverseTimeline = [...timeline].reverse();

  return (
    <Card
      data-testid="analytics-exam-trend"
      className="border-slate-200 shadow-2xs bg-white"
    >
      <CardHeader className="p-5 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              <span>Tiến trình điểm thi thử theo thời gian</span>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              So sánh điểm số các lượt thi thử đã chấm và mở lại chi tiết từng bài làm.
            </CardDescription>
          </div>

          {latestDelta !== null && (
            <Badge
              variant={latestDelta >= 0 ? "success" : "destructive"}
              className="text-[11px] tabular-nums"
            >
              So với lượt trước: {latestDelta >= 0 ? "+" : ""}
              {latestDelta}%
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        {isLoading ? (
          <div className="space-y-3" role="status" aria-label="Đang tải tiến trình điểm thi">
            <div className="h-32 rounded-xl bg-slate-100 animate-pulse" />
            <div className="h-14 rounded-xl bg-slate-50 animate-pulse" />
            <div className="h-14 rounded-xl bg-slate-50 animate-pulse" />
          </div>
        ) : !isAuthenticated ? (
          <div className="py-6 text-center text-xs text-slate-500">
            Đăng nhập để xem tiến trình điểm thi thử của bạn.
          </div>
        ) : timeline.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-8 px-4 text-center space-y-2.5">
            <p className="text-xs text-slate-500">
              Chưa có bài thi thử nào cho ngôn ngữ này.
            </p>
            <Link
              href={`/exams?lang=${activeLanguage}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 text-xs font-semibold"
              )}
            >
              <span>Mở kho đề thi thử</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <>
            {/* Visual Score Bar Progression (only graded exams, zero fabricated points) */}
            {gradedTimeline.length > 0 && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Biểu đồ điểm {gradedTimeline.length} lượt thi đã chấm gần nhất
                  </span>
                  <span>Vạch chuẩn: 60%</span>
                </div>

                <div className="relative pt-4 pb-1">
                  {/* 60% reference line */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-emerald-400/70"
                    style={{ bottom: "calc(24px + 60% * 0.72)" }}
                  />

                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 items-end h-32">
                    {gradedTimeline.map((pt) => {
                      const heightPct = Math.max(8, Math.min(100, pt.percentage));
                      return (
                        <div
                          key={pt.id}
                          className="flex flex-col items-center justify-end h-full gap-1"
                        >
                          <span className="text-[10px] font-bold text-slate-700 tabular-nums">
                            {pt.percentage}%
                          </span>
                          <div className="w-full max-w-[36px] flex-1 flex items-end">
                            <div
                              title={`${pt.title}: ${pt.percentage}%`}
                              className={cn(
                                "w-full rounded-t-lg transition-all",
                                pt.isPassed ? "bg-primary" : "bg-amber-500"
                              )}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-500 tabular-nums">
                            {pt.dateLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Clickable Per-Attempt Breakdown Rows */}
            <div className="space-y-2.5">
              {reverseTimeline.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70 hover:border-primary/40 transition-colors text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 truncate">{row.title}</span>
                      {row.levelCode && (
                        <Badge variant="outline" className="text-[10px] bg-white">
                          {row.levelCode}
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">Ngày nộp bài: {row.dateLabel}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums">
                      {row.totalScore} / {row.maxScore}đ ({row.percentage}%)
                    </span>

                    <Badge
                      variant={
                        row.isPendingReview
                          ? "warning"
                          : row.isPassed
                            ? "success"
                            : "destructive"
                      }
                      className="text-[10px]"
                    >
                      {row.isPendingReview
                        ? `Chờ chấm – Chưa xác định kết quả (${row.pendingReviewCount})`
                        : row.isPassed
                          ? "Đạt"
                          : "Chưa đạt"}
                    </Badge>

                    <Link
                      href={`/exam-attempts/${row.attemptId}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "h-7 px-2.5 text-[11px] font-semibold gap-1 bg-white"
                      )}
                    >
                      <span>Xem chi tiết</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
