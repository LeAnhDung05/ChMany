"use client";

import Link from "next/link";
import type { ExamSkillSummary } from "@/lib/analytics-summary";
import { getAnalyticsSkillLabelVi } from "@/lib/analytics/analytics-view-selectors";
import type { LanguageCode } from "@/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { AlertTriangle, ArrowRight, Lightbulb } from "lucide-react";

interface GradedExamSkillsCardProps {
  activeLanguage: LanguageCode;
  isAuthenticated: boolean;
  isLoading: boolean;
  skillSummaries: ExamSkillSummary[];
  weakestSkill: ExamSkillSummary | null;
}

export function GradedExamSkillsCard({
  activeLanguage,
  isAuthenticated,
  isLoading,
  skillSummaries,
  weakestSkill,
}: GradedExamSkillsCardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Left: Exam-only graded skills breakdown */}
      <Card className="border-slate-200 shadow-2xs bg-white">
        <CardHeader className="p-5 pb-3 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center justify-between gap-2">
            <span>Kết quả kỹ năng trong bài thi đã chấm</span>
            <Badge variant="outline" className="text-[10px]">
              {activeLanguage === "de" ? "Tiếng Đức" : "Tiếng Trung"}
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs">
            Tỷ lệ tính trực tiếp từ điểm đạt và điểm tối đa của các phần thi đã chấm xong.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          {isLoading ? (
            <div className="space-y-3" role="status" aria-label="Đang tải kết quả kỹ năng">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="h-3.5 w-40 rounded bg-slate-200 animate-pulse" />
                  <div className="h-2 w-full rounded bg-slate-100 animate-pulse" />
                </div>
              ))}
            </div>
          ) : !isAuthenticated ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center space-y-2">
              <p className="text-xs text-slate-600">Đăng nhập để xem phân tích bài thi cá nhân.</p>
              <Link
                href="/login"
                className={cn(buttonVariants({ size: "sm" }), "text-xs font-semibold")}
              >
                Đăng nhập ngay
              </Link>
            </div>
          ) : skillSummaries.length > 0 ? (
            skillSummaries.map((summary) => (
              <div key={summary.skill} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800">{getAnalyticsSkillLabelVi(summary.skill)}</span>
                  <span
                    className={cn(
                      "font-bold tabular-nums",
                      summary.percentage >= 75
                        ? "text-emerald-700"
                        : summary.percentage >= 60
                          ? "text-primary"
                          : "text-rose-700"
                    )}
                  >
                    {summary.percentage}% ({summary.score}/{summary.maxScore}đ)
                  </span>
                </div>
                <Progress value={summary.percentage} className="h-2" />
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center space-y-2.5">
              <p className="text-xs text-slate-600">
                Chưa có kết quả thi đã chấm để tính chỉ số kỹ năng cho ngôn ngữ này.
              </p>
              <Link
                href={`/exams?lang=${activeLanguage}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "text-xs font-semibold gap-1.5"
                )}
              >
                <span>Thử sức đề thi đầu tiên</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right: Weakest Graded Skill Focus */}
      <Card className="border-amber-200/90 bg-amber-50/30 shadow-2xs">
        <CardHeader className="p-5 pb-3 border-b border-amber-100/80">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-base">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>Kỹ năng thi cần ôn thêm</span>
          </div>
          <CardDescription className="text-xs text-amber-900/75">
            Xác định tự động từ phần thi có tỷ lệ thấp nhất đã được chấm điểm.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          {isLoading ? (
            <div
              className="rounded-xl bg-white p-4 border border-amber-200/60 space-y-2"
              role="status"
            >
              <div className="h-4 w-36 rounded bg-slate-200 animate-pulse" />
              <div className="h-3 w-full rounded bg-slate-100 animate-pulse" />
            </div>
          ) : !isAuthenticated ? (
            <div className="rounded-xl bg-white p-4 border border-amber-200/60 text-xs text-slate-600">
              Đăng nhập để xem kỹ năng cần ôn thêm từ kết quả thi của bạn.
            </div>
          ) : weakestSkill ? (
            <div className="rounded-xl bg-white p-4 border border-amber-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-slate-900 text-sm">
                  {getAnalyticsSkillLabelVi(weakestSkill.skill)}
                </p>
                <Badge
                  variant={weakestSkill.percentage >= 60 ? "warning" : "destructive"}
                  className="text-xs tabular-nums"
                >
                  {weakestSkill.percentage}% ({weakestSkill.score}/{weakestSkill.maxScore}đ)
                </Badge>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Đây là kỹ năng có tỷ lệ thấp nhất trong các bài thi đã chấm. Bạn nên xem lại lời
                giải chi tiết hoặc luyện tập tập trung trước kỳ thi tiếp theo.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link
                  href={`/practice?lang=${activeLanguage}&skill=${
                    ["listening", "reading", "writing", "grammar", "vocabulary"].includes(
                      weakestSkill.skill.toLowerCase()
                    )
                      ? weakestSkill.skill.toLowerCase()
                      : "all"
                  }`}
                  className={cn(
                    buttonVariants({ size: "sm" }),
                    "h-8 text-xs font-semibold gap-1.5"
                  )}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Luyện kỹ năng này ngay</span>
                </Link>
                <Link
                  href="/exam-history"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 text-xs font-semibold"
                  )}
                >
                  Xem bài thi nguồn
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-white p-4 border border-amber-200/60 text-xs text-slate-600 leading-relaxed">
              Chưa đủ dữ liệu bài thi đã chấm để xác định kỹ năng cần cải thiện. Hãy hoàn thành một
              bài thi thử ở ngôn ngữ này.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
