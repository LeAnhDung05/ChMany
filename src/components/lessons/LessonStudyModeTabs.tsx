"use client";

import { Brain, Focus, Layers, Mic, type LucideIcon } from "lucide-react";
import type { StudyMode } from "@/lib/lessons/lesson-player-selectors";

interface LessonStudyModeTabsProps {
  studyMode: StudyMode;
  onChangeMode: (mode: StudyMode) => void;
}

const MODE_DEFS: Array<{
  mode: StudyMode;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconColor: string;
}> = [
  {
    mode: "all",
    title: "1. Tổng quan bài",
    subtitle: "Từ vựng, Ngữ pháp & Ví dụ",
    icon: Layers,
    iconColor: "text-primary",
  },
  {
    mode: "focus",
    title: "2. Thẻ từng bước",
    subtitle: "Gọn từng thẻ, dễ tập trung",
    icon: Focus,
    iconColor: "text-indigo-600",
  },
  {
    mode: "roleplay",
    title: "3. Hội thoại & AI",
    subtitle: "Nhập vai 2 chiều & Shadowing",
    icon: Mic,
    iconColor: "text-emerald-600",
  },
  {
    mode: "mastery",
    title: "4. Thực chiến & Quiz",
    subtitle: "Ghép câu, Nghe mù & +15 XP",
    icon: Brain,
    iconColor: "text-amber-600",
  },
];

export function LessonStudyModeTabs({
  studyMode,
  onChangeMode,
}: LessonStudyModeTabsProps) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between px-1.5 pb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          4 Chế Độ Học Bài (Learn → Understand → Practice → Remember)
        </span>
      </div>

      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        role="tablist"
        aria-label="Chế độ học tập trong bài"
      >
        {MODE_DEFS.map((item) => {
          const Icon = item.icon;
          const active = studyMode === item.mode;
          return (
            <button
              key={item.mode}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`lesson-mode-${item.mode}`}
              onClick={() => onChangeMode(item.mode)}
              className={`flex items-center gap-2.5 rounded-xl border p-2.5 sm:p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                active
                  ? "border-primary bg-indigo-50/75 text-primary ring-1 ring-primary/20 shadow-2xs"
                  : "border-slate-200/90 bg-white text-slate-700 hover:border-indigo-200 hover:bg-slate-50"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${item.iconColor}`} aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{item.title}</div>
                <div className="text-[10px] text-slate-500 truncate">{item.subtitle}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
