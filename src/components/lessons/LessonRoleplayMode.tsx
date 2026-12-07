"use client";

import { Eye, EyeOff, Mic } from "lucide-react";
import type { LanguageCode, LessonBlock } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LessonRoleplayModeProps {
  lessonLanguage: LanguageCode;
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
  allSpeakers,
  dialogueBlocks,
  selectedRoleSpeaker,
  showDialogueTranslation,
  onSelectRoleSpeaker,
  onToggleDialogueTranslation,
  onSwitchToMastery,
  renderBlock,
}: LessonRoleplayModeProps) {
  return (
    <div className="space-y-5">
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
