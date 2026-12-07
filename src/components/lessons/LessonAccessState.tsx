"use client";

import Link from "next/link";
import { AlertCircle, BookOpen, Crown, Lock, LogIn, RefreshCw, UserPlus } from "lucide-react";
import type { LessonLoadOutcome } from "@/lib/lessons/lesson-player-selectors";
import { Button, buttonVariants } from "@/components/ui/button";

interface LessonAccessStateProps {
  lessonId: string;
  outcome: Exclude<LessonLoadOutcome, { status: "ready" }>;
  onRetry: () => void;
}

export function LessonAccessState({
  lessonId,
  outcome,
  onRetry,
}: LessonAccessStateProps) {
  if (outcome.status === "pro_required") {
    return (
      <div
        role="status"
        className="mx-auto my-8 max-w-lg rounded-2xl border border-amber-300/90 bg-white p-7 sm:p-8 text-center shadow-sm space-y-4"
      >
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700"
          aria-hidden="true"
        >
          <Crown className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-slate-900">
            Nội dung thuộc gói Pro Nâng Cao
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {outcome.message}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/pricing"
            className={buttonVariants({
              className: "h-10 px-5 text-xs font-bold gap-1.5 bg-amber-600 hover:bg-amber-700 text-white",
            })}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>Xem thông tin gói học</span>
          </Link>
          <Link
            href="/courses"
            className={buttonVariants({
              variant: "outline",
              className: "h-10 px-4 text-xs font-semibold",
            })}
          >
            Quay lại danh mục khóa học
          </Link>
        </div>
      </div>
    );
  }

  if (outcome.status === "unauthorized") {
    const nextHref = `/login?reason=auth_required&next=${encodeURIComponent(`/lessons/${lessonId}`)}`;
    return (
      <div
        role="status"
        className="mx-auto my-8 max-w-lg rounded-2xl border border-indigo-200 bg-white p-7 sm:p-8 text-center shadow-sm space-y-4"
      >
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-primary"
          aria-hidden="true"
        >
          <Lock className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-slate-900">
            Đăng nhập để học bài học này
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {outcome.message}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href={nextHref}
            className={buttonVariants({
              className: "h-10 px-5 text-xs font-bold gap-1.5",
            })}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Đăng nhập ngay</span>
          </Link>
          <Link
            href="/register"
            className={buttonVariants({
              variant: "outline",
              className: "h-10 px-4 text-xs font-semibold gap-1.5",
            })}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Đăng ký miễn phí</span>
          </Link>
        </div>
      </div>
    );
  }

  const isError = outcome.status === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className="mx-auto my-8 max-w-lg rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 text-center shadow-sm space-y-4"
    >
      <div
        className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${
          isError ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500"
        }`}
        aria-hidden="true"
      >
        {isError ? <AlertCircle className="h-6 w-6" /> : <BookOpen className="h-6 w-6" />}
      </div>
      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-slate-900">
          {isError ? "Chưa thể tải bài học" : "Không tìm thấy bài học"}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{outcome.message}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        {isError && (
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="h-10 px-4 text-xs font-semibold gap-1.5"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Thử tải lại</span>
          </Button>
        )}
        <Link
          href="/courses"
          className={buttonVariants({
            className: "h-10 px-5 text-xs font-semibold",
          })}
        >
          Quay lại danh mục khóa học
        </Link>
      </div>
    </div>
  );
}
