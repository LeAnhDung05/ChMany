"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Clock,
  FileEdit,
  Layers,
  MessageSquare,
  Sparkles,
  Target,
} from "lucide-react";
import type { Course, LanguageCode, Lesson, Profile } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface LessonHeaderCardProps {
  lesson: Lesson;
  course: Course | null;
  lessonLanguage: LanguageCode;
  user: Profile | null;
  isCompleted: boolean;
  vocabCount: number;
  grammarCount: number;
  dialogueCount: number;
  completedBlocksCount: number;
  totalBlocksCount: number;
  progressPercent: number;
  checkedObjectives: Record<string, boolean>;
  onToggleObjective: (objective: string) => void;
  onOpenAITutor: () => void;
  onToggleMobileTools: () => void;
  mobileToolsOpen: boolean;
}

export function LessonHeaderCard({
  lesson,
  course,
  lessonLanguage,
  user,
  isCompleted,
  vocabCount,
  grammarCount,
  dialogueCount,
  completedBlocksCount,
  totalBlocksCount,
  progressPercent,
  checkedObjectives,
  onToggleObjective,
  onOpenAITutor,
  onToggleMobileTools,
  mobileToolsOpen,
}: LessonHeaderCardProps) {
  const isGerman = lessonLanguage === "de";
  const isStaff = Boolean(
    user?.roles.some((r) => ["admin", "super_admin", "content_editor"].includes(r))
  );

  return (
    <div className="space-y-4">
      {/* Top Action & Breadcrumb Strip */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Link
          href={course ? `/courses/${course.id}` : `/courses?lang=${lessonLanguage}`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-primary font-semibold transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate max-w-[260px] sm:max-w-md">
            {course ? course.titleVi : "Quay lại danh mục khóa học"}
          </span>
        </Link>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenAITutor}
            className="text-xs gap-1.5 h-8 border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 font-bold"
          >
            <Bot className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>Hỏi Gia Sư AI</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleMobileTools}
            aria-expanded={mobileToolsOpen}
            className="xl:hidden text-xs gap-1.5 h-8 border-slate-200 text-slate-700 bg-white"
          >
            <FileEdit className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{mobileToolsOpen ? "Ẩn mục lục & ghi chú" : "Mục lục & Ghi chú"}</span>
          </Button>

          {isCompleted && (
            <Badge variant="success" className="gap-1 py-1 px-2.5 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đã hoàn thành</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Main Lesson Hero Card */}
      <section
        aria-labelledby="lesson-player-title"
        className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] overflow-hidden"
      >
        <div
          className={`h-1 w-full ${isGerman ? "bg-amber-500" : "bg-red-600"}`}
          aria-hidden="true"
        />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px]">
                {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
              </Badge>
              {(lesson.levelCode || course?.levelCode) && (
                <Badge variant="outline" className="text-[11px] font-mono text-slate-700">
                  {lesson.levelCode || course?.levelCode}
                </Badge>
              )}
              {!lesson.isPublished && (
                <Badge variant="warning" className="text-[11px]">
                  Bản xem trước thẩm định
                </Badge>
              )}
            </div>

            <h2
              id="lesson-player-title"
              className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-snug"
            >
              {lesson.titleVi}
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 pt-0.5">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />~
                {lesson.estimatedMinutes} phút
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                {vocabCount} từ vựng
              </span>
              <span className="inline-flex items-center gap-1">
                <Layers className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                {grammarCount} điểm ngữ pháp
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                {dialogueCount} hội thoại
              </span>
            </div>
          </div>

          {/* Interactive Block Mastery Progress Bar */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Tiến độ làm chủ bài học ({completedBlocksCount}/{totalBlocksCount} phần)
              </span>
              <span className="font-bold text-primary tabular-nums">{progressPercent}%</span>
            </div>
            <Progress
              value={progressPercent}
              aria-label={`Tiến độ bài học: ${progressPercent}%`}
              className="h-2"
            />
          </div>

          {/* Preview warning (CMS link restricted strictly to staff!) */}
          {!lesson.isPublished && (
            <div
              role="status"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900"
            >
              <div>
                <span className="font-bold">Trạng thái bài học:</span> Bản xem trước đang thẩm định
                biên tập trước khi phát hành chính thức.
              </div>
              {isStaff && (
                <Link
                  href={`/admin/lessons/${lesson.id}`}
                  className="inline-flex items-center gap-1 font-bold text-amber-900 hover:text-amber-950 underline shrink-0"
                >
                  <span>Thẩm định bài này trong Admin CMS →</span>
                </Link>
              )}
            </div>
          )}

          {/* Can-Do Objectives Interactive Checklist */}
          {lesson.objectives && lesson.objectives.length > 0 && (
            <details
              open
              className="rounded-xl border border-indigo-100/90 bg-indigo-50/35 px-4 py-3 group"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold text-primary">
                <span className="inline-flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Mục tiêu bài học (Can-Do Objectives)</span>
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Nhấn để tự đánh giá
                </span>
              </summary>
              <ul className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-700">
                {lesson.objectives.map((objective) => {
                  const isChecked = Boolean(checkedObjectives[objective]) || isCompleted;
                  return (
                    <li key={objective}>
                      <button
                        type="button"
                        aria-pressed={isChecked}
                        onClick={() => onToggleObjective(objective)}
                        className={`w-full text-left flex items-start gap-2 rounded-lg p-1.5 transition-colors ${
                          isChecked ? "bg-emerald-50/80 text-emerald-950" : "hover:bg-white/80"
                        }`}
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
                            isChecked ? "text-emerald-600" : "text-slate-400"
                          }`}
                          aria-hidden="true"
                        />
                        <span className={isChecked ? "font-medium" : ""}>{objective}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}
        </div>
      </section>
    </div>
  );
}
