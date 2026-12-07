"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  Layers,
  PlayCircle,
} from "lucide-react";
import type { Course, Profile } from "@/types";
import type { CourseDetailSummary } from "@/lib/courses/course-explorer-selectors";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { buttonVariants } from "@/components/ui/button";
import {
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";

interface CourseDetailHeaderProps {
  course: Course;
  summary: CourseDetailSummary;
  user: Profile | null;
  progressStatus: PersistenceStatusInfo;
  onRetryProgress: () => void;
}

export function CourseDetailHeader({
  course,
  summary,
  user,
  progressStatus,
  onRetryProgress,
}: CourseDetailHeaderProps) {
  const isGerman = course.languageCode === "de";
  const isStaff = Boolean(
    user?.roles.some((r) => ["admin", "super_admin", "content_editor"].includes(r))
  );

  const primaryCtaLabel = summary.primaryAction
    ? summary.primaryAction.kind === "resume"
      ? `Tiếp tục bài đang học (${summary.primaryAction.completionPercent}%)`
      : summary.primaryAction.kind === "next"
        ? "Học bài tiếp theo"
        : summary.primaryAction.kind === "review"
          ? "Ôn tập lại từ đầu"
          : "Bắt đầu bài học đầu tiên"
    : null;

  return (
    <section aria-labelledby="course-detail-title" className="space-y-3">
      <Link
        href={`/courses?lang=${course.languageCode}`}
        className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-primary font-semibold transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Quay lại danh mục khóa học {isGerman ? "Tiếng Đức" : "Tiếng Trung"}</span>
      </Link>

      <div className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] overflow-hidden">
        <div
          className={`h-1.5 w-full ${isGerman ? "bg-amber-500" : "bg-red-600"}`}
          aria-hidden="true"
        />
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="space-y-2.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px]">
                  {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                </Badge>
                <Badge variant="outline" className="text-[11px] font-semibold text-slate-700">
                  {summary.frameworkLabel}
                </Badge>
                {course.levelCode && (
                  <Badge variant="outline" className="text-[11px] font-mono text-slate-700">
                    Cấp độ {course.levelCode}
                  </Badge>
                )}
                {course.isPro && (
                  <Badge className="bg-amber-600 text-white text-[11px] font-bold gap-1">
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    <span>Gói Pro</span>
                  </Badge>
                )}
                {!course.isPublished && (
                  <Badge variant="warning" className="text-[11px]">
                    Bản xem trước · Cần biên tập
                  </Badge>
                )}
              </div>

              <h2
                id="course-detail-title"
                className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-snug"
              >
                {course.titleVi}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
                {course.descriptionVi}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Layers className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {summary.units.length} chương
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <BookOpen className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {summary.totalLessons} bài học
                </span>
                {summary.estimatedTotalMinutes > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Tổng thời lượng ~{summary.estimatedTotalMinutes} phút
                  </span>
                )}
              </div>
            </div>

            {summary.primaryAction && primaryCtaLabel && (
              <div className="flex flex-col gap-2 shrink-0 lg:min-w-[240px]">
                <Link
                  href={summary.primaryAction.href}
                  className={buttonVariants({
                    className: "h-11 px-5 text-xs sm:text-sm font-bold gap-2 w-full shadow-xs",
                  })}
                >
                  <PlayCircle className="h-4 w-4 shrink-0" />
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <p className="text-[11px] text-slate-500 text-center lg:text-left truncate max-w-xs">
                  {summary.primaryAction.lessonTitle}
                </p>
              </div>
            )}
          </div>

          {!course.isPublished && (
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900"
              role="status"
            >
              <div>
                <span className="font-bold">Bản xem trước thẩm định:</span> Nội dung đang trong quy
                trình biên tập và thẩm định trước khi phát hành chính thức.
              </div>
              {isStaff && (
                <Link
                  href="/admin/courses"
                  className="inline-flex items-center gap-1 font-bold text-amber-900 hover:text-amber-950 underline shrink-0"
                >
                  <span>Mở Cổng CMS Thẩm Định →</span>
                </Link>
              )}
            </div>
          )}

          {/* Real progress bar */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                {user && studentDataReadiness.durablePersistence ? (
                  <>
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        summary.completedCount > 0 ? "text-emerald-600" : "text-slate-400"
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      Tiến độ hoàn thành:{" "}
                      <strong className="text-slate-900 tabular-nums">
                        {summary.coursePercent}% ({summary.completedCount}/{summary.totalLessons} bài)
                      </strong>
                    </span>
                  </>
                ) : !user ? (
                  <span role="status" className="text-slate-500">
                    Đăng nhập để lưu tiến độ hoàn thành từng bài học trong khóa này.
                  </span>
                ) : (
                  <span role="status">
                    Tiến độ khóa học chưa khả dụng vì chưa có lưu trữ bền vững.
                  </span>
                )}
              </div>

              {user && summary.inProgressCount > 0 && (
                <span className="text-[11px] font-semibold text-primary">
                  {summary.inProgressCount} bài đang học dở
                </span>
              )}
            </div>

            {user && studentDataReadiness.durablePersistence && (
              <Progress
                value={summary.coursePercent}
                aria-label={`Tiến độ hoàn thành khóa học: ${summary.coursePercent}%`}
                className="h-2"
              />
            )}
          </div>

          {progressStatus.state !== "idle" && progressStatus.state !== "syncing" && (
            <PersistenceStatusBanner status={progressStatus} onRetry={onRetryProgress} compact />
          )}
        </div>
      </div>
    </section>
  );
}
