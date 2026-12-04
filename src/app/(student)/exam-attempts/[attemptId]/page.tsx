"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { ExamResult, Examination, ExamAttempt } from "@/types";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import confetti from "canvas-confetti";
import {
  ArrowRight,
  RotateCcw,
  LayoutDashboard,
} from "lucide-react";
import { AI_EVALUATION_DISCLAIMER_VI } from "@/lib/exams/exam-blueprints";

export default function ExamResultPage() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.attemptId as string;

  const [result, setResult] = useState<ExamResult | null>(null);
  const [exam, setExam] = useState<Examination | null>(null);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<PersistenceStatusInfo | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const { result: res, attempt: att, exam: reviewedExam } =
        await browserLearningClient.getExamAttemptDetail(attemptId);

      if (res) {
        setResult(res);
        setAttempt(att);
        setExam(reviewedExam ?? null);

        if (res.isPassed && res.gradingStatus !== "pending_review") {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      } else {
        setAttempt(att);
      }
    } catch (err) {
      setLoadError(classifyPersistenceError(err));
    } finally {
      setLoading(false);
    }
  }, [attemptId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-500">Đang tải kết quả chấm điểm...</div>;
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg py-20 space-y-4">
        <PersistenceStatusBanner status={loadError} onRetry={() => void load()} />
        <div className="text-center">
          <Button variant="outline" onClick={() => router.push("/exams")}>
            Quay lại danh mục đề thi
          </Button>
        </div>
      </div>
    );
  }

  if (!result || !exam) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-lg font-bold text-slate-800">Không tìm thấy kết quả bài thi</h2>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/exams")}>
          Quay lại danh mục đề thi
        </Button>
      </div>
    );
  }

  const pendingReviewCount = result.pendingReviewCount ?? 0;
  const needsReview = result.gradingStatus === "pending_review";

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link href="/exams" className="text-xs text-slate-500 hover:text-slate-800 font-medium">
          ← Danh mục đề thi thử
        </Link>
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Về Bàn học</span>
          </Button>
        </Link>
      </div>

      {/* 1. SCORE SUMMARY HERO CARD */}
      <Card
        className={`border-2 shadow-md overflow-hidden ${needsReview
            ? "border-amber-300 bg-gradient-to-br from-amber-50/50 via-white to-amber-50/20"
            : result.isPassed ? "border-emerald-300 bg-gradient-to-br from-emerald-50/40 via-white to-emerald-50/20" : "border-rose-300 bg-gradient-to-br from-rose-50/40 via-white to-rose-50/20"
          }`}
      >
        <div className="p-8 text-center space-y-4">
          <Badge
            className={`text-xs px-3 py-1 font-bold ${needsReview
                ? "bg-amber-600 hover:bg-amber-600 text-white"
                : result.isPassed
                  ? "bg-emerald-600 hover:bg-emerald-600 text-white"
                  : "bg-rose-600 hover:bg-rose-600 text-white"
              }`}
          >
            {needsReview
              ? `Chờ chấm – Chưa xác định kết quả (${pendingReviewCount} câu)`
              : result.isPassed
                ? "ĐẠT YÊU CẦU"
                : "CHƯA ĐẠT"}
          </Badge>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {exam.title}
          </h1>

          <div className="flex items-baseline justify-center gap-2">
            <span
              className={`text-6xl font-black ${needsReview ? "text-amber-700" : result.isPassed ? "text-emerald-700" : "text-rose-700"
                }`}
            >
              {result.totalScore}
            </span>
            <span className="text-2xl text-slate-400 font-bold">/ {result.maxScore} điểm</span>
          </div>

          {needsReview ? (
            <div className="space-y-2 max-w-2xl mx-auto">
              <p className="text-xs font-medium text-amber-800">
                Chờ chấm – Chưa xác định kết quả. Điểm tạm tính trên phần trắc nghiệm ({result.totalScore}/{result.maxScore}); còn {pendingReviewCount} câu viết hoặc nói đang chờ chấm nên chưa kết luận Đạt hay Chưa đạt.
              </p>
              <p className="rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] text-amber-950 leading-relaxed">
                {AI_EVALUATION_DISCLAIMER_VI}
              </p>
            </div>
          ) : null}

          <p className="text-xs text-slate-600 max-w-md mx-auto">
            {needsReview
              ? "Kết quả chưa hoàn tất. Câu trả lời tự luận sẽ được đánh giá khi có giáo viên hoặc dịch vụ chấm khả dụng."
              : result.isPassed
                ? "Chúc mừng bạn! Kết quả này cho thấy bạn đã nắm vững các kỹ năng cốt lõi của kỳ thi."
                : "Đừng nản lòng! Hãy xem lại các câu trả lời sai bên dưới để rút kinh nghiệm cho lần thi tiếp theo."}
          </p>

          {/* Quick Metrics */}
          <div className={`grid ${needsReview ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"} gap-3 max-w-2xl mx-auto pt-4 border-t border-slate-200/60 text-xs`}>
            <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-sm">
              <span className="text-slate-400 block text-[11px]">Đúng</span>
              <span className="font-extrabold text-emerald-700 text-lg">{result.correctCount} câu</span>
            </div>
            <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-sm">
              <span className="text-slate-400 block text-[11px]">Sai</span>
              <span className="font-extrabold text-rose-700 text-lg">{result.incorrectCount} câu</span>
            </div>
            <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-sm">
              <span className="text-slate-400 block text-[11px]">Chưa làm</span>
              <span className="font-extrabold text-slate-600 text-lg">{result.unansweredCount} câu</span>
            </div>
            {needsReview ? (
              <div className="rounded-xl bg-amber-50 p-3 border border-amber-200 shadow-sm">
                <span className="text-amber-700 block text-[11px]">Chờ chấm</span>
                <span className="font-extrabold text-amber-800 text-lg">{pendingReviewCount} câu</span>
              </div>
            ) : null}
          </div>
        </div>
      </Card>

      {/* 2. SECTION SCORES BREAKDOWN */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-6 pb-2">
          <CardTitle className="text-base font-bold text-slate-900">
            Chi tiết điểm số từng phần thi
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-2 space-y-4">
          {Object.entries(result.sectionScores).map(([secId, sec]) => (
            <div key={secId} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-800">{sec.titleVi}</span>
                <span className="text-primary font-bold">
                  {sec.score} / {sec.maxScore} điểm ({sec.percentage}%)
                </span>
              </div>
              <Progress value={sec.percentage} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 3. QUESTION-BY-QUESTION REVIEW */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 uppercase tracking-wider">
          Xem lại đáp án và giải thích chi tiết:
        </h3>

        {exam.sections?.map((sec) => (
          <div key={sec.id} className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase">{sec.titleVi}</h4>

            {sec.questions?.map((q, qIdx) => {
              const studentRecord = attempt?.answers?.[q.id];
              const studentAnswer = studentRecord?.studentAnswer;
              const hasAnswered = studentAnswer !== undefined && studentAnswer !== null && studentAnswer !== "";

              const correctAnswerStr =
                typeof q.correctAnswer === "object"
                  ? JSON.stringify(q.correctAnswer)
                  : String(q.correctAnswer);

              const studentAnswerStr = !hasAnswered
                ? "(Chưa trả lời)"
                : typeof studentAnswer === "object"
                  ? JSON.stringify(studentAnswer)
                  : String(studentAnswer);

              return (
                <Card key={q.id} className="border-slate-200 shadow-sm">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-700">Câu hỏi {qIdx + 1}</span>
                        {!hasAnswered ? (
                          <Badge variant="outline" className="text-[10px] text-amber-700 bg-amber-50 border-amber-200">
                            Chưa làm
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] text-slate-700 bg-slate-50">
                            Đã nộp bài
                          </Badge>
                        )}
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        {q.points} điểm
                      </Badge>
                    </div>

                    <h5 className="font-semibold text-xs sm:text-sm text-slate-900">{q.promptVi}</h5>

                    {/* Display student's answer vs true answer vs explanation */}
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80 space-y-2 text-xs">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-slate-400 font-medium">Câu trả lời của bạn: </span>
                          <span className={`font-bold ${!hasAnswered ? "text-amber-600 italic" : "text-slate-900"}`}>
                            {studentAnswerStr}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-slate-200/60 pt-2">
                        <span className="text-slate-400 font-medium">Đáp án chính xác: </span>
                        <span className="font-bold text-emerald-700">{correctAnswerStr}</span>
                      </div>

                      {q.explanationVi && (
                        <div className="border-t border-slate-200/60 pt-2 text-slate-600 leading-relaxed">
                          <span className="font-semibold text-slate-900 block mb-0.5">Lời giải thích:</span>
                          <p>{q.explanationVi}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="flex justify-between items-center pt-6 border-t border-slate-200">
        <Link href="/exams">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Làm đề thi khác</span>
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button size="sm" className="gap-1.5 text-xs font-semibold">
            <span>Quay về Bàn học</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

