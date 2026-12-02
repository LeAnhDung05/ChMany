"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { summarizeExamSkills } from "@/lib/analytics-summary";
import { ExamResult } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [results, setResults] = useState<ExamResult[]>([]);
  const [isLoadingResults, setIsLoadingResults] = useState(true);
  const [statusInfo, setStatusInfo] = useState<PersistenceStatusInfo>({ state: "idle" });
  const skillSummaries = summarizeExamSkills(results);
  const weakestSkill = skillSummaries.reduce<(typeof skillSummaries)[number] | null>(
    (weakest, current) => !weakest || current.percentage < weakest.percentage ? current : weakest,
    null,
  );

  const skillLabel = (skill: string) => {
    const labels: Record<string, string> = {
      listening: "Nghe hiểu",
      reading: "Đọc hiểu",
      writing: "Viết",
      speaking: "Nói",
      grammar: "Ngữ pháp",
      vocabulary: "Từ vựng",
    };
    return labels[skill.toLowerCase()] ?? skill;
  };

  useEffect(() => {
    let isCurrent = true;
    setResults([]);

    async function load() {
      if (!user) {
        setIsLoadingResults(false);
        return;
      }
      setIsLoadingResults(true);
      setStatusInfo({ state: "syncing", message: "Đang tải phân tích bài thi..." });
      try {
        const data = await browserLearningClient.getExamResultsByUser();
        if (isCurrent) {
          setResults(data.filter((r) => r.languageCode === activeLanguage));
          setStatusInfo({ state: "idle" });
        }
      } catch (err) {
        if (isCurrent) {
          setResults([]);
          setStatusInfo(classifyPersistenceError(err));
        }
      } finally {
        if (isCurrent) setIsLoadingResults(false);
      }
    }
    load();

    return () => {
      isCurrent = false;
    };
  }, [user, activeLanguage]);

  return (
    <div className="space-y-8">
      {statusInfo.state !== "idle" && statusInfo.state !== "syncing" && (
        <PersistenceStatusBanner status={statusInfo} />
      )}
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Phân Tích Năng Lực & Điểm Yếu
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Tổng hợp từ bài thi đã chấm có thể truy cập. Bài đang chờ duyệt không được tính.
          </p>
        </div>

        {/* Language Switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => setActiveLanguage("de")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
              }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            onClick={() => setActiveLanguage("zh")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
              }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {/* Evidence-based skill summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="p-6 pb-2">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center justify-between">
              <span>Kết quả theo kỹ năng đã chấm</span>
              <Badge variant="outline" className="text-[10px]">
                {activeLanguage === "de" ? "Tiếng Đức" : "Tiếng Trung"}
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Tỷ lệ được tính từ điểm đạt và điểm tối đa trong kết quả thi đã chấm.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-3 space-y-4">
            {isLoadingResults ? (
              <div className="py-6 text-center text-sm text-slate-500" role="status">Đang tải kết quả đã chấm...</div>
            ) : !user ? (
              <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
                Đăng nhập để xem phân tích cá nhân.
              </div>
            ) : skillSummaries.length > 0 ? skillSummaries.map((summary) => (
              <div key={summary.skill} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">{skillLabel(summary.skill)}</span>
                  <span className="text-primary font-bold">{summary.percentage}% ({summary.score}/{summary.maxScore})</span>
                </div>
                <Progress value={summary.percentage} className="h-2" />
              </div>
            )) : (
              <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
                Chưa có kết quả thi đã chấm để tính chỉ số kỹ năng.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data-derived weak area */}
        <Card className="border-amber-200 bg-amber-50/20 shadow-sm">
          <CardHeader className="p-6 pb-2">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-base">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Kỹ năng cần ôn thêm</span>
            </div>
            <CardDescription className="text-xs">
              Chỉ hiển thị khi có kết quả thi đã chấm cho ngôn ngữ này.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-3 space-y-3">
            {isLoadingResults ? (
              <div className="rounded-xl bg-white p-4 border border-amber-200/60 text-sm text-slate-600" role="status">
                Đang tải dữ liệu đã chấm...
              </div>
            ) : !user ? (
              <div className="rounded-xl bg-white p-4 border border-amber-200/60 text-sm text-slate-600">
                Đăng nhập để xem kỹ năng cần ôn thêm.
              </div>
            ) : weakestSkill ? (
              <div className="rounded-xl bg-white p-4 border border-amber-200/60 text-sm space-y-2">
                <p className="font-bold text-slate-900">{skillLabel(weakestSkill.skill)}: {weakestSkill.percentage}%</p>
                <p className="text-slate-600 text-xs">Đây là tỷ lệ thấp nhất trong các kỹ năng có điểm. Mở lịch sử để xem bài thi nguồn.</p>
                <Link href="/exam-history" className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline">
                  <Lightbulb className="h-4 w-4" /> Xem kết quả đã chấm
                </Link>
              </div>
            ) : (
              <div className="rounded-xl bg-white p-4 border border-amber-200/60 text-sm text-slate-600">
                Chưa đủ dữ liệu đã chấm để xác định điểm cần cải thiện.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* RECENT EXAMS TREND */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-6 pb-2">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center justify-between">
            <span>Tiến trình điểm thi thử theo thời gian</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-3">
          {isLoadingResults ? (
            <div className="py-6 text-center text-xs text-slate-500" role="status">Đang tải lịch sử thi...</div>
          ) : !user ? (
            <div className="py-6 text-center text-xs text-slate-500">Đăng nhập để xem lịch sử thi của bạn.</div>
          ) : results.length > 0 ? (
            <div className="space-y-3">
              {results.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{r.examinationTitle}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">Ngày nộp bài: {r.gradedAt.split("T")[0]}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">{r.totalScore} / {r.maxScore}đ ({r.percentage}%)</span>
                    <Badge variant={r.gradingStatus === "pending_review" ? "warning" : r.isPassed ? "success" : "destructive"} className="text-[10px]">
                      {r.gradingStatus === "pending_review"
                        ? `Chờ chấm – Chưa xác định kết quả (${r.pendingReviewCount ?? 0})`
                        : r.isPassed
                          ? "Đạt"
                          : "Chưa đạt"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-slate-400">
              Chưa có dữ liệu bài thi thử gần đây.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

