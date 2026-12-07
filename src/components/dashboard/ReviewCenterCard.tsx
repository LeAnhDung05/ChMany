"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit, CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { LanguageCode } from "@/types";
import type { DashboardOverviewStats } from "@/lib/dashboard/dashboard-selectors";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ReviewCenterSkeleton } from "./DashboardSkeleton";

interface ReviewCenterCardProps {
  activeLanguage: LanguageCode;
  stats: DashboardOverviewStats;
  isLoading: boolean;
}

export function ReviewCenterCard({
  activeLanguage,
  stats,
  isLoading,
}: ReviewCenterCardProps) {
  if (isLoading) {
    return <ReviewCenterSkeleton />;
  }

  const isGerman = activeLanguage === "de";
  const langLabel = isGerman ? "Tiếng Đức" : "Tiếng Trung";
  const reviewHref = `/vocabulary?lang=${activeLanguage}`;

  const hasDue = stats.dueWords > 0;
  const hasStudiedWords = stats.studiedWords > 0;
  const masteryPercent = hasStudiedWords
    ? Math.round((stats.masteredWords / stats.studiedWords) * 100)
    : 0;

  return (
    <section aria-labelledby="dashboard-srs-heading">
      <Card
        className={`bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden ${
          hasDue ? "border-emerald-300/90" : "border-slate-200/90"
        }`}
      >
        <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
          <CardTitle
            id="dashboard-srs-heading"
            className="text-sm font-bold text-slate-900 flex items-center gap-2"
          >
            <BrainCircuit className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Trung tâm ôn tập SRS</span>
          </CardTitle>
          <Badge variant="outline" className="text-[10px] font-semibold text-slate-600">
            SM-2 · {isGerman ? "Đức" : "Trung"}
          </Badge>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          {hasDue ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                      {stats.dueWords}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      từ đến hạn ôn
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Ôn đúng lịch SM-2 giúp giữ trí nhớ dài hạn trước khi học từ mới.
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2">
                  <div className="text-[11px] text-slate-500">Đã ôn hôm nay</div>
                  <div className="font-bold text-slate-900 mt-0.5 tabular-nums">
                    {stats.reviewedTodayCount} thẻ
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2">
                  <div className="text-[11px] text-slate-500">Đã thuộc vững</div>
                  <div className="font-bold text-emerald-700 mt-0.5 tabular-nums">
                    {stats.masteredWords}/{stats.studiedWords} từ
                  </div>
                </div>
              </div>

              {hasStudiedWords && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Độ vững vốn từ {langLabel}</span>
                    <span className="font-bold text-slate-800 tabular-nums">
                      {masteryPercent}%
                    </span>
                  </div>
                  <Progress
                    value={masteryPercent}
                    aria-label={`Tỉ lệ từ vựng đã thuộc vững: ${masteryPercent}%`}
                    className="h-1.5"
                  />
                </div>
              )}

              <Link
                href={reviewHref}
                className={buttonVariants({
                  className:
                    "w-full h-10 text-xs font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white",
                })}
              >
                <span>Bắt đầu ôn tập ({stats.dueWords} từ)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : hasStudiedWords ? (
            <>
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 flex items-start gap-2.5">
                <CheckCircle2
                  className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-emerald-950">
                    Đã hoàn thành ôn tập hôm nay!
                  </p>
                  <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                    Hiện không còn thẻ {langLabel} nào đến hạn. Lịch SM-2 sẽ tự động nhắc khi đến chu kỳ kế tiếp.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    {stats.masteredWords}/{stats.studiedWords} từ đã thuộc vững
                  </span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {masteryPercent}%
                  </span>
                </div>
                <Progress
                  value={masteryPercent}
                  aria-label={`Tỉ lệ từ vựng đã thuộc vững: ${masteryPercent}%`}
                  className="h-1.5"
                />
                {stats.reviewedTodayCount > 0 && (
                  <p className="text-[11px] text-slate-500">
                    Hôm nay bạn đã ôn <strong className="text-slate-800">{stats.reviewedTodayCount}</strong> thẻ SRS.
                  </p>
                )}
              </div>

              <Link
                href={reviewHref}
                className={buttonVariants({
                  variant: "outline",
                  className: "w-full h-9 text-xs font-semibold gap-1.5",
                })}
              >
                <span>Học thêm từ mới</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 flex items-start gap-2.5">
                <Sparkles
                  className="h-4 w-4 text-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-900">
                    Chưa có từ vựng trong hàng đợi SRS
                  </p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Luyện phiên thẻ từ vựng {langLabel} đầu tiên để hệ thống SM-2 tự động lập lịch ôn tập tối ưu cho bạn.
                  </p>
                </div>
              </div>

              <Link
                href={reviewHref}
                className={buttonVariants({
                  className: "w-full h-10 text-xs font-bold gap-1.5",
                })}
              >
                <span>Bắt đầu học từ vựng</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
