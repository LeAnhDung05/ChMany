"use client";

import type { ExamFilterOption } from "@/lib/exams/exam-center-selectors";
import { cn } from "@/lib/utils";

interface ExamFilterBarProps {
  trackOptions: ExamFilterOption[];
  levelOptions: ExamFilterOption[];
  selectedTrack: string;
  selectedLevel: string;
  onSelectTrack: (track: string) => void;
  onSelectLevel: (level: string) => void;
  totalMatched: number;
  totalExams: number;
}

export function ExamFilterBar({
  trackOptions,
  levelOptions,
  selectedTrack,
  selectedLevel,
  onSelectTrack,
  onSelectLevel,
  totalMatched,
  totalExams,
}: ExamFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            1. Chọn Phiên Bản / Hệ Thống Khảo Thí
          </span>
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
            Hiển thị {totalMatched} / {totalExams} bộ đề
          </span>
        </div>
        <div
          className="flex items-center gap-2 overflow-x-auto py-1"
          data-testid="exam-track-filter"
          role="group"
          aria-label="Lọc theo hệ thống khảo thí"
        >
          {trackOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={selectedTrack === opt.value}
              onClick={() => onSelectTrack(opt.value)}
              className={cn(
                "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border",
                selectedTrack === opt.value
                  ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
          2. Lọc Đề Thi Theo Cấp Độ
        </span>
        <div
          className="flex items-center gap-2 overflow-x-auto py-1"
          data-testid="exam-level-filter"
          role="group"
          aria-label="Lọc theo cấp độ đề thi"
        >
          {levelOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={selectedLevel === opt.value}
              onClick={() => onSelectLevel(opt.value)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border",
                selectedLevel === opt.value
                  ? "bg-primary text-white border-primary shadow-2xs"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
