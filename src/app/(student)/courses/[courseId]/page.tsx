"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, BookOpen, RefreshCw } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useCourseDetail } from "@/hooks/use-course-detail";
import { Button, buttonVariants } from "@/components/ui/button";
import { CourseDetailSkeleton } from "@/components/courses/CourseExplorerSkeleton";
import { CourseDetailHeader } from "@/components/courses/CourseDetailHeader";
import { CourseSyllabusUnit } from "@/components/courses/CourseSyllabusUnit";
import { CourseDetailSidebar } from "@/components/courses/CourseDetailSidebar";

export default function CourseDetailPage() {
  const params = useParams();
  const { user } = useAuthStore();
  const courseId = String(params.courseId ?? "");

  const {
    courseData,
    detailSummary,
    loading,
    loadError,
    progressStatus,
    reload,
  } = useCourseDetail(courseId, user);

  if (loading) {
    return <CourseDetailSkeleton />;
  }

  if (!courseData || !detailSummary) {
    return (
      <div
        className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3 max-w-lg mx-auto my-8"
        role={loadError ? "alert" : "status"}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          {loadError ? (
            <AlertCircle className="h-6 w-6 text-rose-600" aria-hidden="true" />
          ) : (
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          )}
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          {loadError || "Không tìm thấy khóa học"}
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          {loadError
            ? "Đã xảy ra sự cố khi tải dữ liệu khóa học. Bạn có thể thử tải lại."
            : "Khóa học này không tồn tại hoặc chưa được xuất bản cho học viên."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {loadError && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void reload()}
              className="h-9 px-4 text-xs font-semibold gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Thử tải lại</span>
            </Button>
          )}
          <Link
            href="/courses"
            className={buttonVariants({
              size: "sm",
              className: "h-9 px-4 text-xs font-semibold",
            })}
          >
            Quay lại danh sách khóa học
          </Link>
        </div>
      </div>
    );
  }

  const { course } = courseData;

  return (
    <div className="space-y-6 pb-8">
      <CourseDetailHeader
        course={course}
        summary={detailSummary}
        user={user}
        progressStatus={progressStatus}
        onRetryProgress={() => void reload()}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_328px] gap-6 items-start">
        <section aria-labelledby="course-syllabus-heading" className="space-y-4 min-w-0">
          <div className="flex items-baseline justify-between gap-2 px-0.5">
            <h2
              id="course-syllabus-heading"
              className="text-sm font-bold text-slate-900 uppercase tracking-wider"
            >
              Chương trình bài học chi tiết ({detailSummary.units.length} chương)
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {detailSummary.totalLessons} bài học
            </span>
          </div>

          {detailSummary.units.length > 0 ? (
            <div className="space-y-4">
              {detailSummary.units.map((unitView, idx) => (
                <CourseSyllabusUnit
                  key={unitView.unit.id}
                  unitView={unitView}
                  unitIndex={idx}
                  defaultOpen
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              Chương trình bài học của khóa này đang được hoàn thiện.
            </div>
          )}
        </section>

        <CourseDetailSidebar
          course={course}
          summary={detailSummary}
          isAuthenticated={Boolean(user)}
        />
      </div>
    </div>
  );
}
