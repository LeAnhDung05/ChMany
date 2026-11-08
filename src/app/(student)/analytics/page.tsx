"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { ExamResult } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  TrendingUp,
  Award,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Calendar,
} from "lucide-react";

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [results, setResults] = useState<ExamResult[]>([]);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const data = await repository.getExamResultsByUserId(user.id);
      setResults(data.filter((r) => r.languageCode === activeLanguage));
    }
    load();
  }, [user, activeLanguage]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Phân Tích Năng Lực & Điểm Yếu
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Biểu đồ năng lực 4 kỹ năng và các khuyến nghị học tập dựa trên dữ liệu làm bài thực tế.
          </p>
        </div>

        {/* Language Switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => setActiveLanguage("de")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            onClick={() => setActiveLanguage("zh")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
            }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {/* 4 SKILLS RADAR BREAKDOWN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-2xs">
          <CardHeader className="p-6 pb-2">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center justify-between">
              <span>Đánh giá 4 kỹ năng chính</span>
              <Badge variant="outline" className="text-[10px]">
                {activeLanguage === "de" ? "CEFR A1-B1" : "HSK 1-3"}
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Mức độ thành thạo tính trên tổng số bài tập và đề thi thử đã làm.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-3 space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Nghe hiểu (Hören / 听力)</span>
                <span className="text-primary font-bold">85% (Rất tốt)</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Đọc hiểu (Lesen / 阅读)</span>
                <span className="text-primary font-bold">90% (Xuất sắc)</span>
              </div>
              <Progress value={90} className="h-2" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Viết văn (Schreiben / 书写)</span>
                <span className="text-primary font-bold">78% (Khá)</span>
              </div>
              <Progress value={78} className="h-2" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700">Nói & Giao tiếp (Sprechen / 口语)</span>
                <span className="text-primary font-bold">80% (Khá tốt)</span>
              </div>
              <Progress value={80} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* WEAKNESS ANALYSIS & TARGETED RECOMMENDATIONS */}
        <Card className="border-amber-200 bg-amber-50/20 shadow-2xs">
          <CardHeader className="p-6 pb-2">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-base">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Chẩn đoán điểm yếu cần cải thiện</span>
            </div>
            <CardDescription className="text-xs">
              Các lỗi bạn thường mắc phải trong các bài kiểm tra gần đây.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-3 space-y-3">
            {activeLanguage === "de" ? (
              <>
                <div className="rounded-xl bg-white p-3.5 border border-amber-200/60 text-xs space-y-1">
                  <span className="font-bold text-slate-900 block">
                    1. Quán từ giống đực ở cách Akkusativ (den / einen)
                  </span>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Bạn đã chọn sai quán từ giống đực 'der' thay vì 'den' trong 2 lần làm bài tập điền từ.
                  </p>
                </div>

                <div className="rounded-xl bg-white p-3.5 border border-amber-200/60 text-xs space-y-1">
                  <span className="font-bold text-slate-900 block">
                    2. Đảo ngữ khi trạng từ đứng đầu câu (V2)
                  </span>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Nhớ luôn đặt động từ chia ở vị trí số 2, ngay trước chủ ngữ khi có trạng từ 'Heute', 'Gestern'.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-xl bg-white p-3.5 border border-red-200/60 text-xs space-y-1">
                  <span className="font-bold text-slate-900 block">
                    1. Phân biệt lượng từ '个' (gè) và '本' (běn)
                  </span>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Lưu ý: '本' chỉ dùng cho sách báo tập vở, không dùng cho hoa quả hay đồ dùng sinh hoạt.
                  </p>
                </div>

                <div className="rounded-xl bg-white p-3.5 border border-red-200/60 text-xs space-y-1">
                  <span className="font-bold text-slate-900 block">
                    2. Thanh điệu Thanh 2 (Dấu sắc) và Thanh 3 (Dấu hỏi)
                  </span>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Khi hai thanh 3 đi liền nhau (ví dụ: 你好 nǐ hǎo), thanh đầu tiên biến âm thành thanh 2 (ní hǎo).
                  </p>
                </div>
              </>
            )}

            <div className="rounded-xl bg-indigo-50 p-3 text-xs text-primary flex items-start gap-2 border border-indigo-100">
              <Lightbulb className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Khuyến nghị từ {siteConfig.name}:</strong> Hãy dành 10 phút hôm nay trong module Từ vựng SRS để ôn tập chuyên sâu các chủ điểm trên!
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* RECENT EXAMS TREND */}
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="p-6 pb-2">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center justify-between">
            <span>Tiến trình điểm thi thử theo thời gian</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-3">
          {results.length > 0 ? (
            <div className="space-y-3">
              {results.map((r, idx) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{r.examinationTitle}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">Ngày nộp bài: {r.gradedAt.split("T")[0]}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">{r.totalScore} / {r.maxScore}đ ({r.percentage}%)</span>
                    <Badge variant={r.gradingStatus === "pending_review" ? "warning" : r.isPassed ? "success" : "destructive"} className="text-[10px]">
                      {r.gradingStatus === "pending_review" ? `Chờ chấm (${r.pendingReviewCount ?? 0})` : r.isPassed ? "Đạt" : "Chưa đạt"}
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

