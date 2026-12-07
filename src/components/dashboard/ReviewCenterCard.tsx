"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit, CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { LanguageCode } from "@/types";
import type { DashboardOverviewStats } from "@/lib/dashboard/dashboard-selectors";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
        className={
          hasDue ? "border-primary/30 bg-card overflow-hidden" : "border-border bg-card overflow-hidden"
        }
      >
        <CardContent className="p-5 space-y-4">
          {/* Eyebrow Header matching GUIDE PULSE card */}
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1.5 min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                ÔN TẬP SRS · SM-2
              </span>
              <h2
                id="dashboard-srs-heading"
                className="text-sm font-bold text-foreground leading-snug"
              >
                {hasDue
                  ? "Giữ phiên ôn nhẹ nhàng và đều nhịp."
                  : "Trung tâm ôn tập từ vựng SM-2"}
              </h2>
              <p className="text-[11px] text-muted-foreground">
                {langLabel} · Thuật toán lặp lại ngắt quãng
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-accent text-primary">
              <BrainCircuit className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          {hasDue ? (
            <>
              {/* Calm Cue Panel matching Today's cue box */}
              <div className="rounded-2xl border border-border bg-muted/60 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                    <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>Nhắc ôn hôm nay</span>
                  </span>
                  <span className="text-lg font-extrabold text-primary tabular-nums">
                    {stats.dueWords} từ
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Đã ôn hôm nay <strong className="text-foreground">{stats.reviewedTodayCount}</strong>{" "}
                  thẻ · Thuộc vững{" "}
                  <strong className="text-primary">
                    {stats.masteredWords}/{stats.studiedWords}
                  </strong>{" "}
                  từ.
                </p>
              </div>

              {hasStudiedWords && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Độ vững vốn từ {langLabel}</span>
                    <span className="font-bold text-foreground tabular-nums">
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
                  className: "w-full h-10 text-xs font-bold gap-2",
                })}
              >
                <span>Bắt đầu ôn tập ({stats.dueWords} từ)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : hasStudiedWords ? (
            <>
              <div className="rounded-2xl border border-primary/25 bg-accent/70 p-3.5 flex items-start gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 text-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-foreground">
                    Đã hoàn thành ôn tập hôm nay!
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Hiện không còn thẻ {langLabel} nào đến hạn. Lịch SM-2 sẽ tự nhắc vào chu kỳ tiếp
                    theo.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>
                    {stats.masteredWords}/{stats.studiedWords} từ đã thuộc vững
                  </span>
                  <span className="font-bold text-foreground tabular-nums">
                    {masteryPercent}%
                  </span>
                </div>
                <Progress
                  value={masteryPercent}
                  aria-label={`Tỉ lệ từ vựng đã thuộc vững: ${masteryPercent}%`}
                  className="h-1.5"
                />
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
              <div className="rounded-2xl border border-border bg-muted/50 p-3.5 flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-foreground">
                    Chưa có từ vựng trong hàng đợi SRS
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Luyện phiên thẻ từ vựng {langLabel} đầu tiên để hệ thống SM-2 tự lập lịch ôn tập
                    tối ưu.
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
