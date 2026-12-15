"use client";

import Link from "next/link";
import type { LanguageCode } from "@/types";
import type { GuidedCompletionSummary } from "@/hooks/use-guided-learning-session";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Sparkles, Clock, BookOpen, ArrowRight, MessageSquare } from "lucide-react";

interface SessionSummaryProps {
  languageCode: LanguageCode;
  titleVi: string;
  learnItemCount: number;
  freeLearningHref: string;
  summary: GuidedCompletionSummary;
}

export function SessionSummary({
  languageCode,
  titleVi,
  learnItemCount,
  freeLearningHref,
  summary,
}: SessionSummaryProps) {
  const isGerman = languageCode === "de";
  const elapsedMinutes = Math.max(1, Math.round(summary.elapsedSeconds / 60));

  return (
    <Card className="border-emerald-200 bg-white shadow-sm overflow-hidden max-w-2xl mx-auto">
      <CardHeader className="p-6 text-center bg-gradient-to-b from-emerald-50/80 to-white border-b border-emerald-100 space-y-2">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="flex items-center justify-center gap-2">
          <Badge variant={isGerman ? "german" : "chinese"} className="text-xs">
            {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
          </Badge>
          {summary.xpAwarded > 0 && (
            <Badge className="bg-emerald-600 text-white text-xs gap-1">
              <Sparkles className="h-3 w-3" />
              +{summary.xpAwarded} XP
            </Badge>
          )}
        </div>
        <CardTitle className="text-2xl font-extrabold text-slate-900">
          {summary.isFullCompletion
            ? "Bạn đã hoàn thành cả 5 bước!"
            : "Đã kết thúc phiên học hôm nay"}
        </CardTitle>
        <p className="text-xs text-slate-600">{titleVi}</p>
      </CardHeader>

      <CardContent className="p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="text-[11px] text-slate-500 font-medium">Số bước đạt</div>
            <div className="text-xl font-extrabold text-emerald-700 mt-1">
              {summary.completedCount}/5
            </div>
            {summary.skippedCount > 0 && (
              <div className="text-[10px] text-amber-700 mt-0.5">
                ({summary.skippedCount} bỏ qua)
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="text-[11px] text-slate-500 font-medium">Mục trong bài / Thẻ ôn</div>
            <div className="text-xl font-extrabold text-primary mt-1">
              {learnItemCount} / {summary.srsReviewedCount ?? "—"}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">gạch ngang khi chưa có số liệu</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="text-[11px] text-slate-500 font-medium">Đúng ngay lần đầu</div>
            <div className="text-xl font-extrabold text-slate-900 mt-1">
              {summary.practiceCorrect !== null && summary.practiceTotal > 0
                ? `${summary.practiceCorrect}/${summary.practiceTotal}`
                : "Chưa có kết quả"}
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">câu trả lời đúng</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Thời lượng</span>
            </div>
            <div className="text-xl font-extrabold text-slate-900 mt-1">
              ~{elapsedMinutes}p
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">ước tính phiên</div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={`/roleplay?lang=${languageCode}&topic=${encodeURIComponent(titleVi)}`}
          className="w-full sm:w-auto"
        >
          <Button className="w-full sm:w-auto gap-1.5 text-xs font-bold px-5">
            <MessageSquare className="h-4 w-4" />
            <span>Thực chiến AI 3 phút với bài vừa học</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>

        <Link href="/dashboard" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto gap-1.5 text-xs font-semibold px-5">
            <span>Về Bàn học</span>
          </Button>
        </Link>

        <Link href={freeLearningHref} className="w-full sm:w-auto">
          <Button variant="ghost" className="w-full sm:w-auto gap-1.5 text-xs font-semibold px-4">
            <BookOpen className="h-4 w-4" />
            <span>Xem bài đầy đủ</span>
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
