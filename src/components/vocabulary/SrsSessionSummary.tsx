"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SrsSessionOutcome } from "@/hooks/use-vocabulary-srs";
import type { SmartFlashcardSessionPlan } from "@/services/srs/smart-flashcard-engine";
import type { LanguageCode } from "@/types";
import { ArrowRight, Check, ListChecks } from "lucide-react";

interface SrsSessionSummaryProps {
  activeLanguage: LanguageCode;
  sessionNumber: number;
  sessionsCompletedToday: number;
  sessionOutcome: SrsSessionOutcome;
  nextSessionPlan: SmartFlashcardSessionPlan;
  hasAnyQueueCards: boolean;
  onReviewMissedNow: () => void;
  onStartNextSmartSession: () => void;
  onReplayCurrentList: () => void;
}

export function SrsSessionSummary({
  activeLanguage,
  sessionNumber,
  sessionsCompletedToday,
  sessionOutcome,
  nextSessionPlan,
  hasAnyQueueCards,
  onReviewMissedNow,
  onStartNextSmartSession,
  onReplayCurrentList,
}: SrsSessionSummaryProps) {
  const isGerman = activeLanguage === "de";

  return (
    <div
      className="max-w-xl mx-auto rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
      role="status"
      data-testid="smart-flashcard-session-summary"
    >
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <Check className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">
          {hasAnyQueueCards ? `Hoàn Thành Phiên #${sessionNumber}!` : "Chưa có thẻ đến hạn ôn tập"}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          {hasAnyQueueCards ? (
            <>
              Đã cập nhật chu kỳ ghi nhớ SM-2. Hôm nay bạn đã hoàn thành{" "}
              <strong className="tabular-nums">
                {sessionsCompletedToday} / {nextSessionPlan.dailySessionsCap}
              </strong>{" "}
              phiên từ vựng theo mục tiêu ngày.
            </>
          ) : (
            "Hiện không còn thẻ SRS đến hạn trong bộ lọc này. Bạn có thể mở phiên từ mới thông minh bên dưới hoặc tra cứu kho từ vựng."
          )}
        </p>
      </div>

      {/* Session Outcome Breakdown */}
      {hasAnyQueueCards && (
        <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3">
            <span className="text-emerald-700 block text-[11px]">Đúng hoàn toàn</span>
            <span className="text-lg font-black text-emerald-800 tabular-nums">
              {sessionOutcome.exact}
            </span>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-3">
            <span className="text-amber-700 block text-[11px]">Đúng một phần</span>
            <span className="text-lg font-black text-amber-800 tabular-nums">
              {sessionOutcome.partial}
            </span>
          </div>
          <div className="rounded-xl bg-rose-50 border border-rose-100 p-3">
            <span className="text-rose-700 block text-[11px]">Cần ôn lại</span>
            <span className="text-lg font-black text-rose-800 tabular-nums">
              {sessionOutcome.missedItems.length}
            </span>
          </div>
        </div>
      )}

      {/* Missed Words Quick Review Box */}
      {sessionOutcome.missedItems.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-rose-900">
              Từ cần ôn tập ngay ({sessionOutcome.missedItems.length} từ):
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onReviewMissedNow}
              className="h-7 text-[11px] font-bold border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
            >
              Ôn ngay các từ sai
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sessionOutcome.missedItems.map((m) => (
              <Badge
                key={m.id}
                variant="outline"
                className={cn(
                  "bg-white border-rose-200 text-rose-900 text-[11px]",
                  !isGerman && "font-chinese"
                )}
              >
                {m.word} — {m.translationVi}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Next Smart Session Preview OR Daily Cap Reached */}
      {nextSessionPlan.dailyCapReached ? (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-xs text-indigo-950 space-y-1.5">
          <p className="font-bold">🎯 Bạn đã hoàn thành trọn vẹn mục tiêu từ vựng hôm nay!</p>
          <p className="text-slate-600 leading-relaxed">
            Hệ thống không tự mở thêm phiên mới để tránh quá tải trí nhớ. Hãy quay lại vào ngày mai
            theo lịch SRS hoặc luyện tập tổng hợp.
          </p>
        </div>
      ) : nextSessionPlan.cards.length > 0 ? (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-indigo-950">
              Xem trước Phiên #{sessionNumber + 1} (không trùng phiên vừa học)
            </span>
            <Badge variant="outline" className="bg-white text-[10px] text-primary border-indigo-200">
              Mức tiếp theo: {nextSessionPlan.targetDifficultyLabelVi}
            </Badge>
          </div>
          <p className="text-[11px] text-slate-600">
            Gồm <strong>{nextSessionPlan.cards.length} thẻ mới</strong>:{" "}
            {nextSessionPlan.composition.missedCount} từ ôn sai ·{" "}
            {nextSessionPlan.composition.dueCount} từ đến hạn SRS ·{" "}
            {nextSessionPlan.composition.newCount} từ mới.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {nextSessionPlan.cards.slice(0, 6).map((c) => (
              <span
                key={c.vocabularyId}
                lang={activeLanguage}
                className={cn(
                  "rounded-lg bg-white border border-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700",
                  !isGerman && "font-chinese"
                )}
              >
                {c.vocabulary?.word}
              </span>
            ))}
            {nextSessionPlan.cards.length > 6 && (
              <span className="text-[11px] text-slate-400 self-center">
                +{nextSessionPlan.cards.length - 6} từ nữa
              </span>
            )}
          </div>
          <Button
            type="button"
            onClick={onStartNextSmartSession}
            data-testid="start-next-smart-session-btn"
            className="w-full h-10 text-xs font-bold gap-1.5"
          >
            <span>Bắt đầu Phiên #{sessionNumber + 1}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="text-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs"
            onClick={onReplayCurrentList}
          >
            Ôn tập lại danh sách này
          </Button>
        </div>
      )}

      {/* Next Step Link to Practice Center */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2">
        <Link
          href={`/practice?lang=${activeLanguage}&skill=vocabulary`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 text-xs font-semibold")}
        >
          <ListChecks className="h-3.5 w-3.5 text-primary" />
          <span>Áp dụng từ vựng vào bài luyện tập</span>
        </Link>
      </div>
    </div>
  );
}
