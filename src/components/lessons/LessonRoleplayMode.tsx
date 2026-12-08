"use client";

import Link from "next/link";
import { ArrowRight, Eye, EyeOff, MessageSquare, Mic } from "lucide-react";
import type { LanguageCode, LessonBlock } from "@/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LessonRoleplayModeProps {
  lessonLanguage: LanguageCode;
  lessonTitle?: string;
  lessonLevel?: string;
  keyPhrases?: string[];
  allSpeakers: string[];
  dialogueBlocks: LessonBlock[];
  selectedRoleSpeaker: string;
  showDialogueTranslation: boolean;
  onSelectRoleSpeaker: (speaker: string) => void;
  onToggleDialogueTranslation: () => void;
  onSwitchToMastery: () => void;
  renderBlock: (block: LessonBlock, index: number) => React.ReactNode;
}

export function LessonRoleplayMode({
  lessonLanguage,
  lessonTitle,
  lessonLevel,
  keyPhrases = [],
  allSpeakers,
  dialogueBlocks,
  selectedRoleSpeaker,
  showDialogueTranslation,
  onSelectRoleSpeaker,
  onToggleDialogueTranslation,
  onSwitchToMastery,
  renderBlock,
}: LessonRoleplayModeProps) {
  const aiRoleplayParams = new URLSearchParams({ lang: lessonLanguage });
  if (lessonTitle) aiRoleplayParams.set("topic", lessonTitle);
  if (lessonLevel) aiRoleplayParams.set("level", lessonLevel);
  if (keyPhrases.length > 0) aiRoleplayParams.set("phrases", keyPhrases.slice(0, 5).join("|"));

  return (
    <div className="space-y-5">
      {/* Direct Bridge to Live 2-Way AI Roleplay */}
      <div className="rounded-3xl border border-primary/30 bg-accent/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="space-y-0.5 min-w-0">
            <p className="text-sm font-extrabold text-foreground">
              Thực chiến 2 chiều với AI ngay với chủ đề bài này (3 phút)
            </p>
            <p className="text-xs text-muted-foreground">
              Thay vì chỉ đọc lại thoại có sẵn, hãy trò chuyện thật với AI bản xứ có sửa câu tự nhiên và 3 mục tiêu giao tiếp.
            </p>
          </div>
        </div>
        <Link
          href={`/roleplay?${aiRoleplayParams.toString()}`}
          className={buttonVariants({ size: "sm", className: "gap-1.5 shrink-0" })}
        >
          <span>Vào hội thoại AI</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <Card className="border-emerald-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <CardHeader className="p-5 pb-3 bg-emerald-50/45 border-b border-emerald-100/80">
          <CardTitle className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <Mic className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Phòng Luyện Nhập Vai Hội Thoại &amp; Shadowing</span>
          </CardTitle>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Chọn một nhân vật để ẩn lời thoại, tự nói to bằng{" "}
            {lessonLanguage === "de" ? "tiếng Đức" : "tiếng Trung"} theo gợi ý tiếng Việt rồi nhấn
            mở để đối chiếu phát âm chuẩn.
          </p>
        </CardHeader>
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-700 mr-1">Chọn vai:</span>
            <button
              type="button"
              aria-pressed={selectedRoleSpeaker === "all"}
              onClick={() => onSelectRoleSpeaker("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedRoleSpeaker === "all"
                  ? "bg-primary text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Nghe tất cả (Shadowing)
            </button>
            {allSpeakers.map((speaker) => (
              <button
                key={speaker}
                type="button"
                aria-pressed={selectedRoleSpeaker === speaker}
                onClick={() => onSelectRoleSpeaker(speaker)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedRoleSpeaker === speaker
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Đóng vai: {speaker}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleDialogueTranslation}
            className="h-8 text-xs gap-1.5"
          >
            {showDialogueTranslation ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Ẩn dịch tiếng Việt</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Hiện dịch tiếng Việt</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {dialogueBlocks.length > 0 ? (
        dialogueBlocks.map((block, idx) => renderBlock(block, idx))
      ) : (
        <Card className="border-slate-200/90 bg-white p-8 text-center space-y-3">
          <p className="text-xs text-slate-600 leading-relaxed">
            Bài học này tập trung vào ngữ pháp và từ vựng (không có khối hội thoại). Chuyển sang chế
            độ <strong>Flashcard &amp; Quiz</strong> để luyện thẻ nhớ và bài tập củng cố!
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSwitchToMastery}
            className="text-xs font-semibold"
          >
            Mở Flashcard &amp; Quiz
          </Button>
        </Card>
      )}
    </div>
  );
}
