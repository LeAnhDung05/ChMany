"use client";

import Link from "next/link";
import {
  formatDurationClock,
  type PracticeResultEntry,
  type PracticeSessionSummaryStats,
} from "@/lib/practice/practice-selectors";
import type { GeneratedPracticeItem } from "@/lib/practice/practice-types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LanguageCode } from "@/types";
import { AlertTriangle, Award, RotateCcw, Sparkles, Target } from "lucide-react";

interface PracticeSessionSummaryProps {
  activeLanguage: LanguageCode;
  resultsLog: PracticeResultEntry[];
  summaryStats: PracticeSessionSummaryStats;
  elapsedSeconds: number;
  savingResult: boolean;
  savedXpMessage: string | null;
  saveError: string | null;
  startingSession: boolean;
  onRetrySameMode: () => void;
  onRetryMissedQuestions: (missedItems: GeneratedPracticeItem[]) => void;
  onBackToSetup: () => void;
}

export function PracticeSessionSummary({
  activeLanguage,
  resultsLog,
  summaryStats,
  elapsedSeconds,
  savingResult,
  savedXpMessage,
  saveError,
  startingSession,
  onRetrySameMode,
  onRetryMissedQuestions,
  onBackToSetup,
}: PracticeSessionSummaryProps) {
  const isGerman = activeLanguage === "de";

  return (
    <Card
      data-testid="practice-session-summary"
      className="max-w-3xl mx-auto border-slate-200 shadow-sm bg-white overflow-hidden"
    >
      <CardHeader className="p-6 bg-slate-50/90 border-b border-slate-100 text-center space-y-2.5">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-100 text-primary flex items-center justify-center">
          <Award className="h-6 w-6" />
        </div>
        <CardTitle className="text-2xl font-extrabold text-slate-900">
          Hoàn Thành Phiên Luyện Tập!
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm text-slate-600 tabular-nums">
          Kết quả: <strong className="text-slate-900">{summaryStats.correctCount}</strong> /{" "}
          {summaryStats.totalCount} câu đúng (
          <strong className="text-primary">{summaryStats.scorePercent}%</strong>) · Thời gian:{" "}
          {formatDurationClock(elapsedSeconds)}
        </CardDescription>

        {savedXpMessage && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{savedXpMessage}</span>
          </div>
        )}
        {savingResult && (
          <p className="text-xs text-slate-500">Đang lưu lịch sử luyện tập lên máy chủ...</p>
        )}
        {saveError && (
          <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 inline-block">
            {saveError}
          </p>
        )}
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-5">
        {/* Weak Topics & Instant Missed Retry */}
        {summaryStats.missedItems.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  Các điểm cần củng cố ({summaryStats.missedItems.length} câu chưa đúng):
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {summaryStats.weakTopics.map((topic) => (
                  <Badge key={topic} variant="warning" className="text-[10px]">
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              onClick={() => onRetryMissedQuestions(summaryStats.missedItems)}
              className="shrink-0 h-8 gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
            >
              <Target className="h-3.5 w-3.5" />
              <span>Luyện lại {summaryStats.missedItems.length} câu sai</span>
            </Button>
          </div>
        )}

        {/* Per-question Breakdown */}
        <div className="space-y-2.5">
          {resultsLog.map((entry, idx) => (
            <div
              key={`${entry.item.id}-${idx}`}
              className={cn(
                "rounded-xl border p-3.5 text-xs space-y-1.5",
                entry.isCorrect
                  ? "border-slate-200 bg-white"
                  : "border-rose-200/80 bg-rose-50/30"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-slate-900 leading-relaxed">
                  Câu {idx + 1}: {entry.item.promptVi}
                </span>
                <Badge
                  variant={entry.isCorrect ? "success" : "destructive"}
                  className="text-[10px] shrink-0"
                >
                  {entry.isCorrect ? "Đúng" : "Sai"}
                </Badge>
              </div>
              <div className="text-slate-600 leading-relaxed">
                Đáp án của bạn:{" "}
                <strong
                  lang={activeLanguage}
                  className={cn("text-slate-900", !isGerman && "font-chinese")}
                >
                  {entry.userAnswer}
                </strong>{" "}
                · Đáp án chuẩn:{" "}
                <strong
                  lang={activeLanguage}
                  className={cn("text-emerald-700", !isGerman && "font-chinese")}
                >
                  {entry.item.correctAnswer}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions (zero nested interactive controls) */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Button
            type="button"
            disabled={startingSession}
            onClick={onRetrySameMode}
            className="gap-1.5 text-xs font-bold"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Tạo bộ đề mới cùng chế độ</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onBackToSetup}
            className="text-xs font-semibold"
          >
            Chọn dạng bài khác
          </Button>
          <Link
            href={`/vocabulary?lang=${activeLanguage}`}
            className={cn(buttonVariants({ variant: "outline" }), "text-xs font-semibold")}
          >
            Ôn Flashcard SRS
          </Link>
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ variant: "ghost" }), "text-xs font-semibold")}
          >
            Về Bàn học
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
