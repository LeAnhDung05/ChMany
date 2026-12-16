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
      <Card className="border-border/90 bg-card chmany-soft-shadow overflow-hidden">
        {/* Tool Tab Switcher */}
        <div
          className="grid grid-cols-2 border-b border-border/80 bg-muted/50 p-1.5 gap-1"
          role="tablist"
          aria-label="Chọn bảng công cụ bài học"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "outline"}
            onClick={() => setActiveTab("outline")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors ${
              activeTab === "outline"
                ? "bg-card text-primary shadow-2xs font-bold"
                : "text-muted-foreground hover:text-foreground"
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
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors ${
              activeTab === "notes"
                ? "bg-card text-primary shadow-2xs font-bold"
                : "text-muted-foreground hover:text-foreground"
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
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-1">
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
                              ? "bg-accent text-primary font-bold ring-1 ring-primary/25"
                              : done
                                ? "bg-emerald-50/50 dark:bg-emerald-950/30 text-foreground hover:bg-emerald-50/90 dark:hover:bg-emerald-950/45"
                                : "text-foreground/85 hover:bg-muted/60"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                              done
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200"
                                : isFocused
                                  ? "chmany-violet-gradient text-white"
                                  : "bg-muted text-muted-foreground"
                            }`}
                            aria-hidden="true"
                          >
                            {done ? <CheckCircle2 className="h-3 w-3" /> : idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="leading-snug line-clamp-1 font-semibold">
                              {getBlockDisplayTitle(block, idx)}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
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
                <div className="pt-3 border-t border-border/80 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-1 flex items-center gap-1.5">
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
                                ? "bg-accent text-primary font-bold"
                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                            }`}
                          >
                            <span className="text-[10px] font-mono text-muted-foreground w-4 shrink-0">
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
                  className="text-xs font-bold text-foreground"
                >
                  Sổ tay ghi chú cá nhân
                </label>
                {notesSavedLabel && (
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold inline-flex items-center gap-1">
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
                className="w-full rounded-xl border border-input bg-muted/35 p-3 text-xs text-foreground leading-relaxed focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/25"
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
      <div className="rounded-[22px] border border-primary/20 bg-accent/50 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-foreground">
          <Bot className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>Cần giải thích thêm trong bài?</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Mở Gia Sư AI để hỏi ngữ pháp, cách dùng từ vựng hoặc sửa lỗi câu trực tiếp theo ngữ cảnh
          bài học này.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onOpenAITutor}
          className="w-full h-9 text-xs font-bold bg-card border-primary/25 text-primary hover:bg-accent gap-1.5"
        >
          <Bot className="h-3.5 w-3.5" />
          <span>Mở Gia Sư AI</span>
        </Button>
      </div>
    </aside>
  );
}
