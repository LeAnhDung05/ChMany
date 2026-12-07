"use client";

import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Layers,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import type { Course } from "@/types";
import type { CourseDetailSummary } from "@/lib/courses/course-explorer-selectors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CourseDetailSidebarProps {
  course: Course;
  summary: CourseDetailSummary;
  isAuthenticated: boolean;
}

export function CourseDetailSidebar({
  course,
  summary,
  isAuthenticated,
}: CourseDetailSidebarProps) {
  const lang = course.languageCode;
  const langLabel = lang === "de" ? "Tiếng Đức" : "Tiếng Trung";

  const companionLinks = [
    {
      label: "Ôn từ vựng SRS",
      description: `Củng cố từ vựng ${langLabel} theo SM-2`,
      href: `/vocabulary?lang=${lang}`,
      icon: BrainCircuit,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Ngữ pháp chuyên sâu",
      description: "Tra cứu cấu trúc & bài tập ngữ pháp",
      href: `/grammar?lang=${lang}`,
      icon: Layers,
      tone: "bg-indigo-50 text-primary",
    },
    {
      label: "Trung tâm Luyện tập",
      description: "Luyện bài tập tương tác đa dạng",
      href: `/practice?lang=${lang}`,
      icon: Zap,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Phiên 5 bước hôm nay",
      description: "Học có hướng dẫn 20 phút mỗi ngày",
      href: `/learning-loop?lang=${lang}`,
      icon: Sparkles,
      tone: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <aside
      aria-label="Mục tiêu khóa học và luyện tập bổ trợ"
      className="space-y-5 min-w-0"
    >
      {course.learningObjectivesVi && course.learningObjectivesVi.length > 0 && (
        <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <CardHeader className="p-5 pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Target className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>Mục tiêu học tập</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
              {course.learningObjectivesVi.map((objective) => (
                <li key={objective} className="flex items-start gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {isAuthenticated && (
        <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <CardHeader className="p-5 pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold text-slate-900">
              Tổng hợp tiến độ
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-slate-200/80 bg-emerald-50/40 p-2.5">
                <div className="text-lg font-extrabold text-emerald-700 tabular-nums">
                  {summary.completedCount}
                </div>
                <div className="text-[10px] font-medium text-slate-600">Hoàn thành</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-indigo-50/40 p-2.5">
                <div className="text-lg font-extrabold text-primary tabular-nums">
                  {summary.inProgressCount}
                </div>
                <div className="text-[10px] font-medium text-slate-600">Đang học</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5">
                <div className="text-lg font-extrabold text-slate-800 tabular-nums">
                  {summary.remainingCount}
                </div>
                <div className="text-[10px] font-medium text-slate-600">Chưa học</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardHeader className="p-5 pb-3 border-b border-slate-100">
          <CardTitle className="text-sm font-bold text-slate-900">
            Luyện tập bổ trợ ({langLabel})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-2">
          {companionLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 hover:border-primary/40 hover:bg-white transition-colors"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.tone}`}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 group-hover:text-primary transition-colors truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{item.description}</div>
                </div>
                <ArrowRight
                  className="h-3.5 w-3.5 text-slate-400 group-hover:text-primary shrink-0"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </aside>
  );
}
