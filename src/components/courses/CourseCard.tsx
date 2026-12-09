"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  Layers,
  Lock,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import type { CourseExplorerItem } from "@/lib/courses/course-explorer-selectors";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface CourseCardProps {
  item: CourseExplorerItem;
  hasProgressTracking: boolean;
  userIsPro: boolean;
  isRecommendedForUser?: boolean;
}

export function CourseCard({
  item,
  hasProgressTracking,
  userIsPro,
  isRecommendedForUser = false,
}: CourseCardProps) {
  const {
    course,
    modulesCount,
    totalLessonsCount,
    accessibleLessonsCount,
    estimatedTotalMinutes,
    frameworkLabel,
    completedLessonsCount,
    progressPercent,
    progressState,
    nextLesson,
  } = item;

  const isGerman = course.languageCode === "de";
  const isProLocked = Boolean(course.isPro) && !userIsPro;

  const accessSummary = !course.isPublished
    ? {
        icon: Clock,
        label: "Bản xem trước thẩm định",
        className: "text-amber-700",
      }
    : course.isPro
      ? userIsPro
        ? {
            icon: Crown,
            label: "Đã mở khóa Pro",
            className: "text-amber-700",
          }
        : {
            icon: Lock,
            label: "Thuộc gói Pro · Xem giáo trình",
            className: "text-amber-800",
          }
      : {
          icon: CheckCircle2,
          label: "Học miễn phí",
          className: "text-emerald-700",
        };

  const AccessIcon = accessSummary.icon;

  return (
    <Card
      data-testid="course-card"
      data-course-id={course.id}
      className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-primary/40 hover:shadow-xs transition-all flex flex-col justify-between overflow-hidden"
    >
      <CardHeader className="p-5 pb-3.5 space-y-3">
        {/* Badges row */}
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px]">
              {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
            </Badge>

            <Badge
              variant="outline"
              className={`text-[10px] font-bold ${
                course.frameworkId === "hsk_3_0"
                  ? "border-red-200 bg-red-50/70 text-red-800"
                  : course.frameworkId === "tocfl"
                    ? "border-orange-200 bg-orange-50/70 text-orange-800"
                    : course.frameworkId === "cefr"
                      ? "border-amber-200 bg-amber-50/70 text-amber-800"
                      : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              {frameworkLabel}
            </Badge>

            {course.levelCode && (
              <Badge variant="outline" className="text-[10px] font-mono text-slate-700">
                {course.levelCode}
              </Badge>
            )}

            {course.isPro && (
              <Badge className="bg-amber-600 text-white font-bold text-[10px] px-2 py-0.5 gap-1">
                <Crown className="h-3 w-3" aria-hidden="true" />
                <span>Pro</span>
              </Badge>
            )}

            {isRecommendedForUser && (
              <Badge
                variant="outline"
                data-testid="course-recommended-badge"
                className="border-primary/40 bg-accent text-primary font-bold text-[10px] px-2 py-0.5 gap-1"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Đề xuất lộ trình</span>
              </Badge>
            )}
          </div>

          {/* Publication or personal completion status */}
          {hasProgressTracking && progressState === "completed" ? (
            <Badge variant="success" className="text-[10px] gap-1">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Đã hoàn thành</span>
            </Badge>
          ) : hasProgressTracking && progressState === "in_progress" ? (
            <Badge
              variant="outline"
              className="text-[10px] gap-1 border-primary/30 bg-indigo-50/70 text-primary font-bold"
            >
              <PlayCircle className="h-3 w-3" aria-hidden="true" />
              <span>Đang học · {progressPercent}%</span>
            </Badge>
          ) : course.isPublished ? (
            <Badge variant="success" className="text-[10px] gap-1">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Đã phát hành</span>
            </Badge>
          ) : (
            <Badge variant="warning" className="text-[10px] gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>Xem trước</span>
            </Badge>
          )}
        </div>

        {/* Title & Description */}
        <div className="space-y-1.5">
          <CardTitle className="text-base font-bold text-slate-900 leading-snug">
            <Link
              href={`/courses/${course.id}`}
              className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {course.titleVi}
            </Link>
          </CardTitle>
          <CardDescription className="text-xs leading-relaxed text-slate-600 line-clamp-3">
            {course.descriptionVi}
          </CardDescription>
        </div>

        {/* Real Syllabus Metadata */}
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-center">
          <div>
            <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
              <Layers className="h-3 w-3 text-slate-400" aria-hidden="true" />
              <span>Chương</span>
            </span>
            <span className="mt-0.5 block text-xs font-bold text-slate-900 tabular-nums">
              {modulesCount} chương
            </span>
          </div>
          <div className="border-x border-slate-200/70">
            <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
              <BookOpen className="h-3 w-3 text-slate-400" aria-hidden="true" />
              <span>Bài học</span>
            </span>
            <span className="mt-0.5 block text-xs font-bold text-primary tabular-nums">
              {accessibleLessonsCount}
              {totalLessonsCount > accessibleLessonsCount ? `/${totalLessonsCount}` : ""} bài
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
              <Clock className="h-3 w-3 text-slate-400" aria-hidden="true" />
              <span>Thời lượng</span>
            </span>
            <span className="mt-0.5 block text-xs font-bold text-slate-900 tabular-nums">
              {estimatedTotalMinutes > 0 ? `~${estimatedTotalMinutes}p` : "—"}
            </span>
          </div>
        </div>

        {/* Real Personal Progress Bar (Authenticated learners with progress) */}
        {hasProgressTracking && progressState !== "not_started" && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Tiến độ của bạn</span>
              <span className="font-bold text-slate-800 tabular-nums">
                {completedLessonsCount}/{accessibleLessonsCount} bài ({progressPercent}%)
              </span>
            </div>
            <Progress
              value={progressPercent}
              aria-label={`Tiến độ khóa học ${course.titleVi}: ${progressPercent}%`}
              className="h-1.5"
            />
          </div>
        )}
      </CardHeader>

      <CardContent className="p-5 pt-0">
        <div className="border-t border-slate-100 pt-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <span className={`text-xs font-semibold inline-flex items-center gap-1.5 ${accessSummary.className}`}>
            <AccessIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{accessSummary.label}</span>
          </span>

          <div className="flex items-center gap-2">
            {hasProgressTracking &&
              progressState === "in_progress" &&
              nextLesson &&
              !isProLocked && (
                <Link
                  href={`/lessons/${nextLesson.id}`}
                  className={buttonVariants({
                    size: "sm",
                    className: "h-9 px-3.5 gap-1.5 text-xs font-bold",
                  })}
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  <span>Tiếp tục</span>
                </Link>
              )}

            <Link
              href={`/courses/${course.id}`}
              className={buttonVariants({
                size: "sm",
                variant:
                  hasProgressTracking && progressState === "in_progress" && nextLesson && !isProLocked
                    ? "outline"
                    : "default",
                className: "h-9 px-3.5 gap-1.5 text-xs font-semibold",
              })}
            >
              <span>
                {!course.isPublished
                  ? "Mở bài học"
                  : isProLocked
                    ? "Xem giáo trình"
                    : progressState === "completed"
                      ? "Ôn lại khóa"
                      : progressState === "in_progress"
                        ? "Giáo trình"
                        : "Vào học ngay"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
