"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  FileEdit,
  ListChecks,
} from "lucide-react";
import type { LessonBlock, Profile } from "@/types";
import {
  getBlockDisplayTitle,
  getBlockTypeLabelVi,
  type SiblingLessonRef,
  type StudyMode,
} from "@/lib/lessons/lesson-player-selectors";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface LessonToolSidebarProps {
  lessonId: string;
  blocks: LessonBlock[];
  completedBlockIds: Record<string, boolean>;
  isCompleted: boolean;
  studyMode: StudyMode;
  focusIndex: number;
  siblingLessons: SiblingLessonRef[];
  notes: string;
  notesSavedLabel: string | null;
  isSavingNotes: boolean;
  user: Profile | null;
  onSelectBlock: (index: number, blockId: string) => void;
  onNotesChange: (value: string) => void;
  onSaveNotes: () => void;
  onOpenAITutor: () => void;
}

export function LessonToolSidebar({
  lessonId,
  blocks,
  completedBlockIds,
  isCompleted,
  studyMode,
  focusIndex,
  siblingLessons,
  notes,
  notesSavedLabel,
  isSavingNotes,
  user,
  onSelectBlock,
  onNotesChange,
  onSaveNotes,
  onOpenAITutor,
}: LessonToolSidebarProps) {
  const [activeTab, setActiveTab] = useState<"outline" | "notes">("outline");

  return (
    <aside
      aria-label="Công cụ học tập trong bài học"
      className="space-y-4 xl:sticky xl:top-20"
    >
      <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        {/* Tool Tab Switcher */}
        <div
          className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/70 p-1.5 gap-1"
          role="tablist"
          aria-label="Chọn bảng công cụ bài học"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "outline"}
            onClick={() => setActiveTab("outline")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              activeTab === "outline"
                ? "bg-white text-primary shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ListChecks className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Mục lục ({blocks.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "notes"}
            onClick={() => setActiveTab("notes")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              activeTab === "notes"
                ? "bg-white text-primary shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileEdit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Ghi chú</span>
          </button>
        </div>

        <CardContent className="p-4">
          {activeTab === "outline" ? (
            <div className="space-y-4">
              {/* Block Outline Jump List */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  Nội dung bài học
                </p>
                <ol className="space-y-1">
                  {blocks.map((block, idx) => {
                    const done = Boolean(completedBlockIds[block.id]) || isCompleted;
                    const isFocused = studyMode === "focus" && focusIndex === idx;
                    return (
                      <li key={block.id}>
                        <button
                          type="button"
                          onClick={() => onSelectBlock(idx, block.id)}
                          aria-current={isFocused ? "step" : undefined}
                          className={`w-full text-left rounded-xl px-2.5 py-2 flex items-start gap-2.5 transition-colors text-xs ${
                            isFocused
                              ? "bg-indigo-50 text-primary font-bold ring-1 ring-primary/20"
                              : done
                                ? "bg-emerald-50/40 text-slate-800 hover:bg-emerald-50/80"
                                : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                              done
                                ? "bg-emerald-100 text-emerald-700"
                                : isFocused
                                  ? "bg-primary text-white"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                            aria-hidden="true"
                          >
                            {done ? <CheckCircle2 className="h-3 w-3" /> : idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="leading-snug line-clamp-1 font-semibold">
                              {getBlockDisplayTitle(block, idx)}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {getBlockTypeLabelVi(block.blockType)}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Sibling Course Lessons */}
              {siblingLessons.length > 1 && (
                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1 flex items-center gap-1.5">
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                    <span>Các bài trong khóa ({siblingLessons.length})</span>
                  </p>
                  <ul className="space-y-1 max-h-56 overflow-y-auto pr-1">
                    {siblingLessons.map((sib, idx) => {
                      const isCurrent = sib.id === lessonId;
                      return (
                        <li key={sib.id}>
                          <Link
                            href={`/lessons/${sib.id}`}
                            aria-current={isCurrent ? "page" : undefined}
                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                              isCurrent
                                ? "bg-primary/10 text-primary font-bold"
                                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                          >
                            <span className="text-[10px] font-mono text-slate-400 w-4 shrink-0">
                              {idx + 1}.
                            </span>
                            <span className="truncate">{sib.titleVi}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="lesson-notes-textarea"
                  className="text-xs font-bold text-slate-900"
                >
                  Sổ tay ghi chú cá nhân
                </label>
                {notesSavedLabel && (
                  <span className="text-[11px] text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{notesSavedLabel}</span>
                  </span>
                )}
              </div>

              <textarea
                id="lesson-notes-textarea"
                rows={7}
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
                placeholder="Ghi chú lại từ mới, cấu trúc ngữ pháp cần nhớ hoặc ví dụ của riêng bạn..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 p-3 text-xs text-slate-800 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
              />

              <Button
                type="button"
                size="sm"
                disabled={isSavingNotes}
                onClick={onSaveNotes}
                className="w-full h-9 text-xs font-bold"
              >
                {isSavingNotes
                  ? "Đang lưu..."
                  : user && studentDataReadiness.durablePersistence
                    ? "Lưu ghi chú lên máy chủ"
                    : "Lưu tạm trên trình duyệt"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Tutor Companion Card */}
      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
          <Bot className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>Cần giải thích thêm trong bài?</span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          Mở Gia Sư AI để hỏi ngữ pháp, cách dùng từ vựng hoặc sửa lỗi câu trực tiếp theo ngữ cảnh
          bài học này.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onOpenAITutor}
          className="w-full h-9 text-xs font-bold bg-white border-indigo-200 text-primary hover:bg-indigo-50 gap-1.5"
        >
          <Bot className="h-3.5 w-3.5" />
          <span>Mở Gia Sư AI</span>
        </Button>
      </div>
    </aside>
  );
}
