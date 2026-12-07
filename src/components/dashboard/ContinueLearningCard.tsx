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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div>
          <h2
            id="dashboard-continue-heading"
            className="text-sm font-bold text-slate-900 tracking-tight"
          >
            Tiếp tục lộ trình khóa học
          </h2>
          <p className="text-xs text-slate-500">
            Tự học theo tiến độ cá nhân (Self-paced) · dữ liệu đồng bộ theo ngôn ngữ {langLabel}.
          </p>
        </div>
        <Link
          href={`/courses?lang=${activeLanguage}`}
          className="text-xs font-semibold text-primary hover:underline"
        >
          {coursesCount > 0 ? `Tất cả ${coursesCount} khóa học →` : "Khám phá khóa học →"}
        </Link>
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
        <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-3 px-5 sm:px-6 flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span className="text-xs font-bold text-slate-800">
                Tự học theo khóa · {langLabel}
              </span>
            </div>
            <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px]">
              {isGerman ? "🇩🇪 Deutsch" : "🇨🇳 中文"}
            </Badge>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-4">
            <DashboardEmptyState
              icon={BookOpen}
              compact
              title={`Bạn chưa có bài học ${langLabel} nào đang dang dở`}
              description="Chọn một khóa học phù hợp trình độ để bắt đầu lưu tiến độ từng bài học một cách tự động."
              ctaLabel={`Khám phá khóa học ${langLabel}`}
              ctaHref={`/courses?lang=${activeLanguage}`}
            />

            {target?.recommendedStarter && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                    <span className="font-semibold text-primary">Gợi ý bài mở đầu từ danh mục</span>
                    <span aria-hidden="true">·</span>
                    <span>{target.recommendedStarter.courseTitle}</span>
                    <Badge variant="outline" className="text-[10px] py-0">
                      {target.recommendedStarter.levelLabel}
                    </Badge>
                  </div>
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {target.recommendedStarter.title}
                  </p>
                  <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    ~{target.recommendedStarter.estimatedMinutes} phút
                  </p>
                </div>
                <Link
                  href={target.recommendedStarter.href}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "shrink-0 h-9 px-3.5 text-xs font-bold gap-1.5 bg-white",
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
        <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-3.5 px-5 sm:px-6 flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {target.kind === "course_completed" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <BookOpen className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              )}
              <span className="text-xs font-bold text-slate-800 truncate">
                {target.kind === "resume"
                  ? "Bài học đang dang dở"
                  : target.kind === "course_completed"
                    ? "Đã hoàn thành khóa học hiện tại"
                    : "Bài học tiếp theo trong khóa"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px]">
                {isGerman ? "🇩🇪" : "🇨🇳"} {target.levelLabel}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="text-xs font-semibold text-primary truncate">
                  {target.courseTitle}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  {target.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-0.5">
                  {target.vocabCount > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                      {target.vocabCount} từ vựng
                    </span>
                  )}
                  {target.grammarCount > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                      {target.grammarCount} điểm ngữ pháp
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    ~{target.estimatedMinutes} phút
                  </span>
                  {target.lessonPercent !== null && target.kind === "resume" && (
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      Đã xem {target.lessonPercent}% bài
                    </span>
                  )}
                </div>
              </div>

              <Link
                href={target.href}
                className={buttonVariants({
                  className: "shrink-0 h-10 px-5 gap-2 text-xs font-bold w-full sm:w-auto",
                })}
              >
                <PlayCircle className="h-4 w-4" />
                <span>
                  {target.kind === "course_completed" ? "Ôn lại bài cuối" : "Tiếp tục học"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {metricsAvailable && target.totalInCourse > 0 && (
              <div className="space-y-1.5 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Tiến độ khóa học hiện tại</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {target.coursePercent}% ({target.completedInCourse}/{target.totalInCourse} bài)
                  </span>
                </div>
                <Progress
                  value={target.coursePercent}
                  aria-label={`Tiến độ khóa học ${target.courseTitle}: ${target.coursePercent}%`}
                  className="h-2"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <Link
                href={`/courses?lang=${activeLanguage}`}
                className="text-slate-600 hover:text-primary font-semibold transition-colors"
              >
                {coursesCount > 0
                  ? `Xem toàn bộ ${coursesCount} khóa học ${langLabel} →`
                  : `Xem danh mục khóa học ${langLabel} →`}
              </Link>
              <Link
                href={`/practice?lang=${activeLanguage}`}
                className="text-primary hover:underline font-semibold"
              >
                Mở Trung tâm Luyện tập →
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Beginner Path callout for new learners (< 3 completed lessons in active language) */}
      {!isLoading && completedLessons < 3 && (
        <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="h-9 w-9 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <Compass className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                Mới bắt đầu học {langLabel} từ con số 0?
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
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
              className:
                "shrink-0 h-9 gap-1.5 text-xs font-bold bg-white border-indigo-200 text-primary hover:bg-indigo-50",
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
