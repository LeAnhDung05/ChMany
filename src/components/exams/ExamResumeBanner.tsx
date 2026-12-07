"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { InProgressExamResumeItem } from "@/lib/exams/exam-center-selectors";
import { ArrowRight, Clock, PlayCircle } from "lucide-react";

interface ExamResumeBannerProps {
  items: InProgressExamResumeItem[];
}

export function ExamResumeBanner({ items }: ExamResumeBannerProps) {
  if (items.length === 0) return null;

  const primary = items[0];

  return (
    <section
      data-testid="exam-resume-banner"
      aria-label="Bài thi đang làm dở"
      className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
            <PlayCircle className="h-4 w-4 shrink-0" />
            <span>Bạn có bài thi đang làm dở</span>
          </span>
          <Badge variant="outline" className="bg-white text-[10px] border-indigo-200 text-indigo-800">
            {primary.frameworkLabel} · {primary.levelCode}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            <span>Còn khoảng {primary.remainingMinutes} phút</span>
          </span>
        </div>

        <p className="text-sm font-bold text-slate-900 truncate">{primary.examinationTitle}</p>
        <p className="text-xs text-slate-600">
          Đã lưu nháp {primary.answeredCount} câu trả lời trên máy chủ.
          {items.length > 1 ? ` (Còn ${items.length - 1} bài thi khác đang chờ hoàn thành.)` : ""}
        </p>
      </div>

      <Link
        href={`/exams/${primary.examinationId}`}
        className={cn(
          buttonVariants({ size: "sm" }),
          "shrink-0 h-9 gap-1.5 text-xs font-bold shadow-2xs"
        )}
      >
        <span>Tiếp tục bài thi</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}
