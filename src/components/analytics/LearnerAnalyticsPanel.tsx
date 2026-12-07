"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LanguageCode } from "@/types";
import type { LearningSummaryResponse } from "@/lib/db/browser-learning-client";
import type { SkillPracticeLogRecord } from "@/app/api/skills/practice-log/route";
import { buildLearnerAnalyticsReport } from "@/lib/analytics/learner-analytics-engine";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  Target,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Award,
} from "lucide-react";

interface LearnerAnalyticsPanelProps {
  language: LanguageCode;
  summary: LearningSummaryResponse | null;
  dueSrsCount?: number;
  compact?: boolean;
  /** Optional preloaded skill logs from parent (e.g. Dashboard) to prevent duplicate network fetches. */
  preloadedSkillLogs?: SkillPracticeLogRecord[];
}

export function LearnerAnalyticsPanel({
  language,
  summary,
  dueSrsCount = 0,
  compact = false,
  preloadedSkillLogs,
}: LearnerAnalyticsPanelProps) {
  const [fetchedSkillLogs, setFetchedSkillLogs] = useState<SkillPracticeLogRecord[]>([]);

  useEffect(() => {
    if (preloadedSkillLogs !== undefined) return;
    let active = true;
    async function loadLogs() {
      try {
        const res = await fetch(`/api/skills/practice-log?lang=${language}`);
        if (!res.ok) return;
        const json = await res.json();
        if (active && Array.isArray(json.logs)) {
          setFetchedSkillLogs(json.logs);
        }
      } catch {
        // Fallback gracefully to exam results only
      }
    }
    void loadLogs();
    return () => {
      active = false;
    };
  }, [language, preloadedSkillLogs]);

  const skillLogs = preloadedSkillLogs ?? fetchedSkillLogs;

  const report = useMemo(
    () =>
      buildLearnerAnalyticsReport({
        language,
        summary,
        skillLogs,
        dueSrsCount,
      }),
    [language, summary, skillLogs, dueSrsCount]
  );

  return (
    <Card
      className="border-slate-200 shadow-sm bg-white"
      data-testid="learner-analytics-panel"
    >
      <CardHeader className="p-5 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span>
                Phân tích năng lực 4 kỹ năng & Gợi ý học tập (
                {language === "de" ? "Tiếng Đức CEFR" : "Tiếng Trung HSK/TOCFL"})
              </span>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Tổng hợp trực tiếp từ bài thi thử và phiên luyện 4 kỹ năng đã lưu trên tài khoản của bạn.
            </CardDescription>
          </div>
          {report.latestExamDelta !== null && (
            <Badge
              variant={report.latestExamDelta >= 0 ? "default" : "destructive"}
              className="text-[11px]"
            >
              Tiến bộ thi thử gần nhất: {report.latestExamDelta >= 0 ? "+" : ""}
              {report.latestExamDelta}%
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        {/* 1. 4-Skill Score Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {report.skillMetrics.map((m) => (
            <div
              key={m.skill}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-slate-800">{m.labelVi}</span>
                {m.averagePercentage !== null ? (
                  <span
                    className={`text-xs font-extrabold ${
                      m.status === "strong"
                        ? "text-emerald-700"
                        : m.status === "developing"
                          ? "text-amber-700"
                          : "text-rose-700"
                    }`}
                  >
                    {m.averagePercentage}%
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400">Chưa có dữ liệu</span>
                )}
              </div>
              <Progress value={m.averagePercentage ?? 0} className="h-1.5" />
              <p className="text-[10px] text-slate-500">
                {m.sampleCount > 0
                  ? `Từ ${m.sampleCount} lượt đánh giá thực tế`
                  : "Chưa có lượt chấm ở kỹ năng này"}
              </p>
            </div>
          ))}
        </div>

        {/* 2. Strongest vs Weakest Skill Diagnostic */}
        {!compact && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 flex items-start gap-2.5">
              <Award className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-emerald-950">Điểm mạnh nổi bật</p>
                <p className="text-emerald-900/80 mt-0.5">
                  {report.strongestSkill
                    ? `${report.strongestSkill.labelVi} đạt trung bình ${report.strongestSkill.averagePercentage}% (${report.strongestSkill.sampleCount} lượt).`
                    : "Hoàn thành một đề thi thử hoặc phiên luyện kỹ năng để xác định điểm mạnh thực tế."}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-amber-950">Kỹ năng cần ưu tiên cải thiện</p>
                <p className="text-amber-900/80 mt-0.5">
                  {report.weakestSkill
                    ? `${report.weakestSkill.labelVi} đang ở mức ${report.weakestSkill.averagePercentage}%. Hãy ưu tiên luyện thêm 10 câu chuyên sâu.`
                    : "Chưa phát hiện kỹ năng tụt điểm — duy trì nhịp học đều đặn mỗi ngày."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Actionable Recommendations */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Đề xuất hành động tiếp theo dành cho bạn</span>
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {report.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between gap-2.5 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <Badge
                      variant={rec.priority === "high" ? "default" : "outline"}
                      className="text-[10px]"
                    >
                      {rec.priority === "high" ? "Ưu tiên cao" : "Gợi ý"}
                    </Badge>
                    <Target className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-snug">{rec.titleVi}</p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{rec.descriptionVi}</p>
                </div>
                <Link
                  href={rec.href}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "w-full h-7 text-[11px] font-bold gap-1",
                  })}
                >
                  <span>Mở ngay</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
