"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import {
  browserLearningClient,
  type LearningSummaryResponse,
} from "@/lib/db/browser-learning-client";
import { summarizeExamSkills } from "@/lib/analytics-summary";
import type { LanguageCode } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Award,
  BookOpen,
  BrainCircuit,
  Calendar,
  CheckCircle2,
  Flame,
  Lock,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { formatDate } from "@/lib/utils";
import { LearnerAnalyticsPanel } from "@/components/analytics/LearnerAnalyticsPanel";

function inferRecordLanguage(idOrSlug: string | null | undefined): LanguageCode | null {
  if (!idOrSlug) return null;
  const lower = idOrSlug.toLowerCase();
  if (/(^|[_-])de([_-]|$)/.test(lower) || lower.includes("cefr") || lower.includes("goethe")) {
    return "de";
  }
  if (
    /(^|[_-])zh([_-]|$)/.test(lower) ||
    lower.includes("hsk") ||
    lower.includes("tocfl")
  ) {
    return "zh";
  }
  return null;
}

export default function ProgressPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [summary, setSummary] = useState<LearningSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusInfo, setStatusInfo] = useState<PersistenceStatusInfo>({ state: "idle" });

  const loadSummary = useCallback(async () => {
    if (!user) {
      setSummary(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setStatusInfo({ state: "syncing", message: "Đang tải tiến độ thật từ cơ sở dữ liệu..." });
    try {
      const data = await browserLearningClient.getLearningSummary();
      setSummary(data);
      setStatusInfo({ state: "idle" });
    } catch (err) {
      setStatusInfo(classifyPersistenceError(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  // Strictly separate German (CEFR) and Chinese (HSK/TOCFL) progress trackers
  const filteredCompletedLessons = useMemo(() => {
    const details = summary?.lessonProgressDetails ?? [];
    return details.filter((d) => {
      if (!d.isCompleted) return false;
      const lang = inferRecordLanguage(d.lessonSlug) ?? inferRecordLanguage(d.lessonId);
      return lang === activeLanguage;
    });
  }, [summary, activeLanguage]);

  const filteredSrsReviews = useMemo(() => {
    const reviews = summary?.srsReviews ?? [];
    return reviews.filter((r) => {
      const lang =
        r.vocabulary?.languageCode ?? inferRecordLanguage(r.vocabularyId);
      return lang === activeLanguage;
    });
  }, [summary, activeLanguage]);

  const filteredSrsHistoryCount = useMemo(() => {
    const history = summary?.srsHistory ?? [];
    const allowedVocabIds = new Set(filteredSrsReviews.map((r) => r.vocabularyId));
    return history.filter((h) => {
      if (allowedVocabIds.has(h.vocabularyId)) return true;
      return inferRecordLanguage(h.vocabularyId) === activeLanguage;
    }).length;
  }, [summary, filteredSrsReviews, activeLanguage]);

  const filteredExamResults = useMemo(() => {
    return (summary?.examResults ?? []).filter((r) => r.languageCode === activeLanguage);
  }, [summary, activeLanguage]);

  const skillSummary = useMemo(
    () => summarizeExamSkills(filteredExamResults, activeLanguage),
    [filteredExamResults, activeLanguage]
  );

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Tiến độ học tập
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Đăng nhập để đồng bộ chuỗi ngày học, XP, SRS và kết quả thi thử của riêng bạn.
          </p>
        </div>
        <Card className="border-amber-200 bg-amber-50/60">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Lock className="h-5 w-5" />
            </div>
            <CardTitle>Đăng nhập để xem tiến độ lưu trên máy chủ</CardTitle>
            <CardDescription>
              Chưa có phiên học viên đã xác thực. Chỉ số mẫu không được hiển thị như thành tích thật.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/login">
              <Button>Đăng nhập ngay</Button>
            </Link>
            <Link href="/courses">
              <Button variant="outline">Xem khóa học</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isGerman = activeLanguage === "de";
  const systemLabel = isGerman ? "Tiếng Đức (CEFR A1–C2)" : "Tiếng Trung (HSK & TOCFL)";
  const totalSrsCards = filteredSrsReviews.length;
  const masteredSrsCards = filteredSrsReviews.filter((r) => r.status === "mastered").length;
  const passedExams = filteredExamResults.filter(
    (r) => r.gradingStatus !== "pending_review" && r.isPassed === true
  ).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Tiến độ &amp; Thành tích học tập
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Hồ sơ theo dõi riêng biệt cho <strong>{systemLabel}</strong> · Tài khoản {user.email}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveLanguage("de")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isGerman
                  ? "bg-primary text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              🇩🇪 Tiếng Đức
            </button>
            <button
              type="button"
              onClick={() => setActiveLanguage("zh")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                !isGerman
                  ? "bg-primary text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              🇨🇳 Tiếng Trung
            </button>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadSummary()} disabled={loading}>
            Làm mới số liệu
          </Button>
        </div>
      </div>

      {statusInfo.state !== "idle" && (
        <PersistenceStatusBanner status={statusInfo} onRetry={() => void loadSummary()} />
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Tổng điểm XP tài khoản</span>
              <Sparkles className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">
              {loading ? "…" : `${summary?.totalXp ?? 0} XP`}
            </div>
            <p className="text-[11px] text-slate-500">
              Từ bài học, SRS và bài thi thử đã hoàn thành
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Chuỗi ngày học</span>
              <Flame className="h-4 w-4 text-orange-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">
              {loading ? "…" : `${summary?.streak.currentStreak ?? 0} ngày`}
            </div>
            <p className="text-[11px] text-slate-500">
              Kỷ lục: {summary?.streak.longestStreak ?? 0} ngày ({user.timezone || "Asia/Ho_Chi_Minh"})
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Bài học {isGerman ? "Tiếng Đức" : "Tiếng Trung"}</span>
              <BookOpen className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">
              {loading ? "…" : `${filteredCompletedLessons.length} bài`}
            </div>
            <p className="text-[11px] text-slate-500">
              Đã hoàn thành trong lộ trình {isGerman ? "CEFR" : "HSK / TOCFL"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Từ vựng SRS ({isGerman ? "Đức" : "Trung"})</span>
              <BrainCircuit className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">
              {loading ? "…" : `${totalSrsCards} từ`}
            </div>
            <p className="text-[11px] text-slate-500">
              Thành thạo: {masteredSrsCards} từ · {filteredSrsHistoryCount} lượt ôn
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Exam Progress & Recent XP Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              <span>
                Kết quả thi thử {isGerman ? "Tiếng Đức" : "Tiếng Trung"} ({filteredExamResults.length})
              </span>
            </CardTitle>
            <CardDescription className="text-xs">
              Số bài đạt yêu cầu: {passedExams} / {filteredExamResults.length}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-xs text-slate-500">Đang tải kết quả thi...</p>
            ) : filteredExamResults.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  Bạn chưa hoàn thành bài thi thử {isGerman ? "Tiếng Đức" : "Tiếng Trung"} nào.
                </p>
                <Link href={`/exams?lang=${activeLanguage}`}>
                  <Button size="sm" variant="outline">
                    Làm bài thi thử ngay
                  </Button>
                </Link>
              </div>
            ) : (
              filteredExamResults.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-900">
                      {r.examinationTitle || r.examinationId}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(r.gradedAt)}</span>
                      <Badge
                        variant={
                          r.gradingStatus === "pending_review"
                            ? "warning"
                            : r.isPassed
                              ? "success"
                              : "secondary"
                        }
                        className="text-[10px]"
                      >
                        {r.gradingStatus === "pending_review"
                          ? "Chờ chấm – Chưa xác định kết quả"
                          : `${r.percentage.toFixed(0)}%`}
                      </Badge>
                    </div>
                  </div>
                  <Link href={`/exam-attempts/${r.attemptId}`}>
                    <Button size="sm" variant="ghost" className="text-xs">
                      Xem lại
                    </Button>
                  </Link>
                </div>
              ))
            )}

            {skillSummary.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-xs font-semibold text-slate-700">
                  Phân tích kỹ năng ({isGerman ? "CEFR" : "HSK/TOCFL"})
                </div>
                {skillSummary.map((item) => (
                  <div key={item.skill} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span className="capitalize">{item.skill}</span>
                      <span className="font-semibold">{item.percentage}%</span>
                    </div>
                    <Progress value={item.percentage} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Award className="h-4 w-4 text-primary" />
              <span>Nhật ký XP &amp; Hoạt động gần đây</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Mỗi hoạt động chỉ được thưởng XP một lần duy nhất (idempotent).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-xs text-slate-500">Đang tải nhật ký XP...</p>
            ) : !summary || (summary.recentXpTransactions ?? []).length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  Chưa có giao dịch XP nào. Hãy hoàn thành một bài học hoặc ôn thẻ SRS!
                </p>
              </div>
            ) : (
              (summary.recentXpTransactions ?? []).slice(0, 6).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-medium text-slate-900">{tx.descriptionVi}</div>
                      <div className="text-[11px] text-slate-400">{formatDate(tx.createdAt)}</div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="font-bold text-indigo-700 bg-indigo-50">
                    +{tx.amount} XP
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Vocabulary Mastery Progress */}
      <Card className="border-slate-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">
            Mức độ làm chủ từ vựng SRS — {isGerman ? "Tiếng Đức" : "Tiếng Trung"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-xs text-slate-600">
            <span>
              Đã thành thạo {masteredSrsCards} / {totalSrsCards} thẻ đang theo dõi
            </span>
            <span>
              {totalSrsCards > 0 ? Math.round((masteredSrsCards / totalSrsCards) * 100) : 0}%
            </span>
          </div>
          <Progress
            value={totalSrsCards > 0 ? Math.round((masteredSrsCards / totalSrsCards) * 100) : 0}
          />
        </CardContent>
      </Card>

      {/* Phase 3 Real 4-Skill Analytics & Actionable Recommendations */}
      <LearnerAnalyticsPanel
        language={activeLanguage}
        summary={summary}
        dueSrsCount={Math.max(0, totalSrsCards - masteredSrsCards)}
      />
    </div>
  );
}
