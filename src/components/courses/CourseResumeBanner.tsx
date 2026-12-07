"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, PlayCircle } from "lucide-react";
import type { CourseExplorerItem } from "@/lib/courses/course-explorer-selectors";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { buttonVariants } from "@/components/ui/button";

interface CourseResumeBannerProps {
  item: CourseExplorerItem;
}

export function CourseResumeBanner({ item }: CourseResumeBannerProps) {
  const { course, nextLesson, completedLessonsCount, accessibleLessonsCount, progressPercent } =
    item;
  if (!nextLesson) return null;

  const isGerman = course.languageCode === "de";

  return (
    <section
      aria-label="Tiếp tục khóa học đang học"
      className="rounded-2xl border border-primary/25 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] overflow-hidden"
    >
      <div className="h-1 w-full bg-primary" aria-hidden="true" />
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-primary uppercase tracking-wider text-[11px]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tiếp tục khóa học gần nhất</span>
            </span>
            <Badge variant={isGerman ? "german" : "chinese"} className="text-[10px] py-0">
              {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
              {course.levelCode ? ` · ${course.levelCode}` : ""}
            </Badge>
            {nextLesson.isResumed && nextLesson.completionPercent > 0 && (
              <Badge variant="outline" className="text-[10px] py-0 text-primary border-primary/25 bg-indigo-50/50">
                Đang học dở {nextLesson.completionPercent}%
              </Badge>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">{course.titleVi}</p>
            <h3 className="text-base font-bold text-slate-900 leading-snug mt-0.5">
              {nextLesson.titleVi}
            </h3>
          </div>

          <div className="max-w-md space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Tiến độ khóa học</span>
              <span className="font-bold text-slate-800 tabular-nums">
                {progressPercent}% ({completedLessonsCount}/{accessibleLessonsCount} bài)
              </span>
            </div>
            <Progress value={progressPercent} className="h-1.5" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={`/lessons/${nextLesson.id}`}
            className={buttonVariants({
              className: "h-10 px-4 text-xs font-bold gap-1.5",
            })}
          >
            <PlayCircle className="h-4 w-4" />
            <span>Tiếp tục bài học</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/courses/${course.id}`}
            className={buttonVariants({
              variant: "outline",
              className: "h-10 px-3.5 text-xs font-semibold",
            })}
          >
            Xem giáo trình
          </Link>
        </div>
      </div>
    </section>
  );
}
