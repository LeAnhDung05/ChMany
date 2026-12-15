"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import type { ContinueLearningTarget } from "@/lib/dashboard/dashboard-selectors";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ContinueLearningSkeleton } from "./DashboardSkeleton";
import { DashboardEmptyState } from "./DashboardEmptyState";

interface ContinueLearningCardProps {
  activeLanguage: LanguageCode;
  target: ContinueLearningTarget | null;
  coursesCount: number;
  completedLessons: number;
  isLoading: boolean;
  errorMessage: string | null;
  metricsAvailable: boolean;
  onRetry: () => void;
}

export function ContinueLearningCard({
  activeLanguage,
  target,
  coursesCount,
  completedLessons,
  isLoading,
  errorMessage,
  metricsAvailable,
  onRetry,
}: ContinueLearningCardProps) {
  const isGerman = activeLanguage === "de";
  const langLabel = isGerman ? "Tiếng Đức" : "Tiếng Trung";

  return (
    <section aria-labelledby="dashboard-continue-heading" className="space-y-3">
      <div className="sr-only">
        <h2 id="dashboard-continue-heading">Tiếp tục lộ trình khóa học</h2>
      </div>

      {isLoading ? (
        <ContinueLearningSkeleton />
      ) : errorMessage && !target ? (
        <DashboardEmptyState
          icon={AlertTriangle}
          tone="error"
          title="Chưa tải được bài học đang tiếp tục"
          description={errorMessage}
          onRetry={onRetry}
          ctaLabel="Mở danh mục khóa học"
          ctaHref={`/courses?lang=${activeLanguage}`}
        />
      ) : !target || target.kind === "empty" ? (
        <Card className="border-border bg-card overflow-hidden">
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  TIẾP TỤC BÀI HỌC
                </span>
                <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px]">
                  {isGerman ? "🇩🇪 Deutsch" : "🇨🇳 中文"}
                </Badge>
              </div>
              <Link
                href={`/courses?lang=${activeLanguage}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                {coursesCount > 0 ? `Tất cả ${coursesCount} khóa học →` : "Khám phá khóa học →"}
              </Link>
            </div>

            <DashboardEmptyState
              icon={BookOpen}
              compact
              title={`Bạn chưa có bài học ${langLabel} nào đang dang dở`}
              description="Chọn một khóa học phù hợp trình độ để bắt đầu lưu tiến độ từng bài học một cách tự động."
              ctaLabel={`Khám phá khóa học ${langLabel}`}
              ctaHref={`/courses?lang=${activeLanguage}`}
            />

            {target?.recommendedStarter && (
              <div className="rounded-2xl border border-border bg-muted/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="font-bold text-primary">Gợi ý bài mở đầu từ danh mục</span>
                    <span aria-hidden="true">·</span>
                    <span>{target.recommendedStarter.courseTitle}</span>
                    <Badge variant="outline" className="text-[10px] py-0">
                      {target.recommendedStarter.levelLabel}
                    </Badge>
                  </div>
                  <p className="text-sm font-bold text-foreground truncate">
                    {target.recommendedStarter.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    ~{target.recommendedStarter.estimatedMinutes} phút
                  </p>
                </div>
                <Link
                  href={target.recommendedStarter.href}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "shrink-0 h-9 px-3.5 text-xs font-bold gap-1.5",
                  })}
                >
                  <PlayCircle className="h-3.5 w-3.5 text-primary" />
                  <span>Bắt đầu bài này</span>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border bg-card overflow-hidden">
          <CardContent className="p-5 sm:p-6 space-y-5">
            {/* Editorial Top Pills + Level Ring */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.11em] text-muted-foreground">
                    {target.kind === "course_completed" && (
                      <CheckCircle2 className="h-3 w-3 text-primary" aria-hidden="true" />
                    )}
                    {target.kind === "resume"
                      ? "TIẾP TỤC BÀI HỌC"
                      : target.kind === "course_completed"
                        ? "HOÀN THÀNH KHÓA HỌC"
                        : "BÀI HỌC TIẾP THEO"}
                  </span>
                  <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                    ~{target.estimatedMinutes} PHÚT
                  </span>
                  {target.lessonPercent !== null && target.kind === "resume" && (
                    <span className="rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[10px] font-bold text-primary">
                      Đã xem {target.lessonPercent}%
                    </span>
                  )}
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-foreground leading-snug">
                  {target.title}
                </h3>

                <p className="text-xs text-muted-foreground">
                  {target.courseTitle} · Tự học theo tiến độ cá nhân ({langLabel})
                </p>
              </div>

              <div className="hidden sm:flex flex-col items-center shrink-0">
                <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-border bg-muted/70">
                  <span className="text-[8px] font-bold uppercase text-muted-foreground leading-none">
                    {isGerman ? "CEFR" : "CẤP"}
                  </span>
                  <span className="text-xs font-extrabold text-[#B85D38] dark:text-[#E59872] leading-tight">
                    {target.levelLabel}
                  </span>
                </div>
                <span className="mt-1 text-[10px] text-muted-foreground">
                  {isGerman ? "Tiếng Đức" : "Tiếng Trung"}
                </span>
              </div>
            </div>

            {/* Warm Gradient Course Progress Bar (matching Today's target bar) */}
            {metricsAvailable && target.totalInCourse > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted-foreground">
                    Tiến độ khóa học hiện tại
                  </span>
                  <span className="font-bold text-foreground tabular-nums">
                    {target.completedInCourse}/{target.totalInCourse} bài ({target.coursePercent}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={target.coursePercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Tiến độ khóa học ${target.courseTitle}: ${target.coursePercent}%`}
                  className="h-2 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="warm-progress-gradient h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(4, target.coursePercent)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Inner Soft Sand Metadata Strip */}
            <div className="rounded-2xl border border-border/80 bg-muted/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                {target.vocabCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Sparkles className="h-3.5 w-3.5 text-[#B85D38]" aria-hidden="true" />
                    <span>{target.vocabCount} từ vựng trọng tâm</span>
                  </span>
                )}
                {target.grammarCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Layers className="h-3.5 w-3.5 text-[#6D5CAE]" aria-hidden="true" />
                    <span>{target.grammarCount} điểm ngữ pháp</span>
                  </span>
                )}
                {target.vocabCount === 0 && target.grammarCount === 0 && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>Lưu tiến độ &amp; ghi chú tự động trên tài khoản</span>
                  </span>
                )}
              </div>
              <Badge variant={isGerman ? "german" : "chinese"} className="text-[10px]">
                {isGerman ? "🇩🇪" : "🇨🇳"} {target.levelLabel}
              </Badge>
            </div>

            {/* Calm Action Row (Deep Sage Primary + Outline Detail) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={target.href}
                  className={buttonVariants({
                    className: "h-10 px-5 gap-2 text-xs font-bold",
                  })}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>
                    {target.kind === "course_completed" ? "Ôn lại bài cuối" : "Tiếp tục học"}
                  </span>
                </Link>

                <Link
                  href={`/courses?lang=${activeLanguage}`}
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-10 px-4 text-xs font-semibold",
                  })}
                >
                  {coursesCount > 0 ? `Tất cả ${coursesCount} khóa học` : "Chi tiết khóa học"}
                </Link>
              </div>

              <Link
                href={`/practice?lang=${activeLanguage}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Mở Trung tâm Luyện tập →
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Beginner Path callout for new learners (< 3 completed lessons in active language) */}
      {!isLoading && target?.kind === "empty" && completedLessons < 3 && (
        <div className="rounded-3xl border border-primary/25 bg-accent/60 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="h-9 w-9 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <Compass className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-foreground">
                Mới bắt đầu học {langLabel} từ con số 0?
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                {isGerman
                  ? "Lộ trình 12 bước Nền tảng: Bảng chữ cái, Umlaut, Quán từ der/die/das và Quy tắc V2."
                  : "Lộ trình 12 bước Nền tảng: Pinyin, 4 Thanh điệu, Quy tắc bút thuận và 10 Bộ thủ phổ biến."}
              </p>
            </div>
          </div>
          <Link
            href={`/beginner?lang=${activeLanguage}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "shrink-0 h-9 gap-1.5 text-xs font-bold",
            })}
          >
            <span>Mở Lộ Trình Số 0</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
