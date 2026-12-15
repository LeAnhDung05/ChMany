"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import type { Profile } from "@/types";
import type { SiblingLessonRef } from "@/lib/lessons/lesson-player-selectors";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { Button, buttonVariants } from "@/components/ui/button";

interface LessonFooterBarProps {
  lessonId: string;
  parentCourseId: string | null;
  prevLesson: SiblingLessonRef | null;
  nextLesson: SiblingLessonRef | null;
  user: Profile | null;
  isCompleted: boolean;
  isMarkingComplete: boolean;
  onMarkCompleted: () => void;
}

export function LessonFooterBar({
  lessonId,
  parentCourseId,
  prevLesson,
  nextLesson,
  user,
  isCompleted,
  isMarkingComplete,
  onMarkCompleted,
}: LessonFooterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-0.5">
        <h3 className="font-bold text-sm text-slate-900">Hoàn thành &amp; Chuyển bài</h3>
        <p className="text-xs text-slate-500">
          {!user
            ? "Đăng nhập tài khoản để lưu tiến độ bài học và nhận điểm XP."
            : studentDataReadiness.durablePersistence
              ? isCompleted
                ? "Bài học này đã được lưu hoàn thành trong tiến độ của bạn."
                : "Hoàn thành bài học để lưu tiến độ và nhận +30 XP trên máy chủ."
              : "Tiến độ bài học và XP chưa khả dụng vì chưa có lưu trữ bền vững."}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {prevLesson && (
          <Link
            href={`/lessons/${prevLesson.id}`}
            className={buttonVariants({
              variant: "outline",
              className: "h-10 px-3.5 gap-1.5 text-xs font-semibold",
            })}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Bài trước</span>
          </Link>
        )}

        {!isCompleted && user && studentDataReadiness.durablePersistence ? (
          <Button
            type="button"
            onClick={onMarkCompleted}
            disabled={isMarkingComplete}
            variant="success"
            data-testid="lesson-mark-complete-btn"
            className="h-10 px-4 gap-2 text-xs font-bold"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isMarkingComplete ? "Đang lưu..." : "Đánh dấu hoàn thành"}</span>
          </Button>
        ) : isCompleted ? (
          <Button type="button" variant="outline" disabled className="h-10 px-4 gap-2 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Đã hoàn thành</span>
          </Button>
        ) : !user ? (
          <Link
            href={`/login?next=${encodeURIComponent(`/lessons/${lessonId}`)}`}
            className={buttonVariants({
              variant: "outline",
              className: "h-10 px-4 text-xs font-semibold",
            })}
          >
            Đăng nhập để lưu tiến độ
          </Link>
        ) : (
          <Button type="button" variant="outline" disabled className="h-10 px-4 text-xs">
            Hoàn thành chưa khả dụng
          </Button>
        )}

        {nextLesson ? (
          <Link
            href={user ? `/lessons/${nextLesson.id}` : `/login?next=${encodeURIComponent(`/lessons/${nextLesson.id}`)}`}
            className={buttonVariants({
              className: "h-10 px-4 gap-1.5 text-xs font-bold",
            })}
          >
            <span>{user ? "Bài kế tiếp" : "Đăng nhập để học tiếp"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link
            href={parentCourseId ? `/courses/${parentCourseId}` : "/courses"}
            className={buttonVariants({
              className:
                "h-10 px-4 gap-1.5 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white",
            })}
          >
            <span>Về giáo trình khóa học</span>
            <CheckCircle2 className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
