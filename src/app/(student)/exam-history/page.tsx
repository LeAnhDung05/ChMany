"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { ExamResult } from "@/types";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { Award, ArrowRight, Calendar } from "lucide-react";

export default function ExamHistoryPage() {
  const { user } = useAuthStore();
  const [results, setResults] = useState<ExamResult[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<"all" | "de" | "zh">("all");
  const [statusInfo, setStatusInfo] = useState<PersistenceStatusInfo>({ state: "idle" });

  const load = useCallback(async () => {
    if (!user) return;
    setStatusInfo({ state: "syncing", message: "Đang tải lịch sử bài thi..." });
    try {
      const data = await browserLearningClient.getExamResultsByUser();
      setResults(data);
      setStatusInfo({ state: "idle" });
    } catch (err) {
      setStatusInfo(classifyPersistenceError(err));
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredResults = results.filter((r) => {
    if (selectedLanguage === "all") return true;
    return r.languageCode === selectedLanguage;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      {statusInfo.state !== "idle" && (
        <PersistenceStatusBanner status={statusInfo} onRetry={() => void load()} />
      )}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Lịch Sử Thi & Kết Quả Đánh Giá
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Theo dõi sự tiến bộ qua từng bài thi thử Goethe, telc, HSK và TOCFL.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => setSelectedLanguage("all")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${selectedLanguage === "all" ? "bg-white text-primary shadow-sm" : "text-slate-600"
              }`}
          >
            Tất cả bài thi
          </button>
          <button
            onClick={() => setSelectedLanguage("de")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${selectedLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
              }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            onClick={() => setSelectedLanguage("zh")}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${selectedLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
              }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {filteredResults.length > 0 ? (
        <div className="space-y-4">
          {filteredResults.map((r) => (
            <Card key={r.id} className="border-slate-200 shadow-sm hover:border-primary/50 transition-all">
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant={r.languageCode === "de" ? "german" : "chinese"}>
                      {r.languageCode === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} • {r.levelCode}
                    </Badge>
                    <Badge
                      className={
                        r.gradingStatus === "pending_review"
                          ? "bg-amber-600 text-white text-[10px]"
                          : r.isPassed
                            ? "bg-emerald-600 text-white text-[10px]"
                            : "bg-rose-600 text-white text-[10px]"
                      }
                    >
                      {r.gradingStatus === "pending_review"
                        ? `Chờ chấm – Chưa xác định kết quả (${r.pendingReviewCount ?? 0})`
                        : r.isPassed
                          ? "Đạt"
                          : "Chưa đạt"}
                    </Badge>
                  </div>

                  <h3 className="font-bold text-base text-slate-900">{r.examinationTitle}</h3>

                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{formatDate(r.gradedAt)}</span>
                    </div>
                    <span>•</span>
                    <span>Đúng: {r.correctCount} / {r.correctCount + r.incorrectCount + r.unansweredCount + (r.pendingReviewCount ?? 0)} câu</span>
                  </div>
                </div>

                <div className="flex items-center gap-6 self-end sm:self-auto">
                  <div className="text-right">
                    <div className="text-2xl font-black text-slate-900">
                      {r.totalScore}
                      <span className="text-sm font-normal text-slate-400"> / {r.maxScore}</span>
                    </div>
                    <span className="text-xs text-slate-500 font-semibold">{r.percentage}%</span>
                  </div>

                  <Link href={`/exam-attempts/${r.attemptId}`}>
                    <Button size="sm" variant="outline" className="gap-1 text-xs font-semibold">
                      <span>Xem lại</span>
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-slate-200 p-12 text-center space-y-3">
          <Award className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-sm text-slate-800">Chưa có kết quả bài thi nào</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Hãy bắt đầu làm một đề thi thử mô phỏng ngay bây giờ để kiểm tra trình độ của bạn!
          </p>
          <Link href="/exams">
            <Button size="sm" className="mt-2 text-xs font-semibold">
              Vào làm bài thi thử ngay
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
}

