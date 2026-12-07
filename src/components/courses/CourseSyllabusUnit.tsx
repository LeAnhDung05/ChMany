"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Clock,
  PlayCircle,
} from "lucide-react";
import type { CourseDetailUnitView } from "@/lib/courses/course-explorer-selectors";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface CourseSyllabusUnitProps {
  unitView: CourseDetailUnitView;
  unitIndex: number;
  defaultOpen?: boolean;
}

export function CourseSyllabusUnit({
  unitView,
  unitIndex,
  defaultOpen = true,
}: CourseSyllabusUnitProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { unit, lessons, completedCount, totalCount, estimatedMinutes } = unitView;
  const isUnitComplete = totalCount > 0 && completedCount === totalCount;

  return (
    <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      <CardHeader className="p-0 bg-slate-50/75 border-b border-slate-100">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                Chương {unitIndex + 1}
              </span>
              {isUnitComplete && (
                <Badge variant="success" className="text-[10px] py-0 px-1.5 gap-1">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>Hoàn tất</span>
                </Badge>
              )}
            </div>
            <h3 className="text-sm font-bold text-slate-900 leading-snug">{unit.titleVi}</h3>
          </div>

          <div className="flex items-center gap-3 shrink-0 text-xs text-slate-500">
            <div className="hidden sm:flex items-center gap-2 tabular-nums">
              <span className="font-semibold text-slate-700">
                {completedCount}/{totalCount} bài
              </span>
              {estimatedMinutes > 0 && (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>~{estimatedMinutes}p</span>
                </>
              )}
            </div>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </div>
        </button>
      </CardHeader>

      {isOpen && (
        <CardContent className="p-0 divide-y divide-slate-100">
          {lessons.length > 0 ? (
            lessons.map((item) => {
              const {
                lesson,
                orderNumber,
                isCompleted,
                isInProgress,
                completionPercent,
                isRecommendedNext,
              } = item;

              const ctaLabel = isCompleted
                ? "Ôn tập lại"
                : isInProgress
                  ? "Tiếp tục"
                  : "Bắt đầu";

              return (
                <div
                  key={lesson.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 px-5 transition-colors ${
                    isRecommendedNext
                      ? "bg-indigo-50/40 hover:bg-indigo-50/60"
                      : "hover:bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${
                        isCompleted
                          ? "bg-emerald-100 text-emerald-700"
                          : isInProgress || isRecommendedNext
                            ? "bg-primary text-white"
                            : "bg-slate-100 text-slate-600"
                      }`}
                      aria-hidden="true"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : isInProgress ? (
                        <CircleDot className="h-4 w-4" />
                      ) : (
                        orderNumber
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-semibold text-xs sm:text-sm text-slate-900 leading-snug">
                          {lesson.titleVi}
                        </h4>
                        {!lesson.isPublished ? (
                          <Badge variant="warning" className="text-[10px] py-0 px-1.5">
                            Bản xem trước · Thẩm định
                          </Badge>
                        ) : (
                          <Badge variant="success" className="text-[10px] py-0 px-1.5">
                            Chính thức
                          </Badge>
                        )}
                        {isCompleted && (
                          <Badge
                            variant="outline"
                            className="text-[10px] py-0 px-1.5 border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold"
                          >
                            Đã hoàn thành
                          </Badge>
                        )}
                        {isInProgress && (
                          <Badge
                            variant="outline"
                            className="text-[10px] py-0 px-1.5 border-primary/30 bg-indigo-50 text-primary font-semibold"
                          >
                            Đang học · {completionPercent}%
                          </Badge>
                        )}
                        {!isCompleted && !isInProgress && isRecommendedNext && (
                          <Badge
                            variant="outline"
                            className="text-[10px] py-0 px-1.5 border-primary/30 bg-white text-primary font-semibold"
                          >
                            Bài tiếp theo
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          <span>{lesson.estimatedMinutes} phút học</span>
                        </span>
                        {lesson.skillTags && lesson.skillTags.length > 0 && (
                          <span className="text-slate-400 truncate">
                            Kỹ năng: {lesson.skillTags.join(", ")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/lessons/${lesson.id}`}
                    className={buttonVariants({
                      size: "sm",
                      variant: isRecommendedNext || isInProgress ? "default" : "outline",
                      className: "h-9 px-3.5 gap-1.5 text-xs font-semibold shrink-0 w-full sm:w-auto",
                    })}
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>{ctaLabel}</span>
                  </Link>
                </div>
              );
            })
          ) : (
            <div className="p-5 text-xs text-slate-500 text-center">
              Bài học của chương này đang được biên soạn.
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
