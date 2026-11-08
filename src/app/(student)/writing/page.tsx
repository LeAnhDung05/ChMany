"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { WritingSubmission } from "@/types";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PenTool,
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Lightbulb,
} from "lucide-react";

export default function WritingPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingSubmission["evaluation"] | null>(null);
  const [evaluationAvailable, setEvaluationAvailable] = useState(false);
  const [sharedWithAi, setSharedWithAi] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetch("/api/ai/evaluate-writing")
      .then((response) => response.json())
      .then((data) => setEvaluationAvailable(data.available === true))
      .catch(() => setEvaluationAvailable(false));
  }, []);

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;
  const chineseCharacterCount = Array.from(content).filter((character) => /\p{Script=Han}/u.test(character)).length;
  const contentCount = activeLanguage === "de" ? wordCount : chineseCharacterCount;

  const promptTitle =
    activeLanguage === "de"
      ? "Viết thư đặt lịch hẹn (Goethe B1 Schreiben Teil 1)"
      : "Viết đoạn văn ngắn giới thiệu sở thích (HSK 3 书写)";

  const promptInstructions =
    activeLanguage === "de"
      ? "Bạn muốn tham gia một khóa học tiếng Đức tại Munich vào tháng tới. Hãy viết một bức thư ngắn (khoảng 80-100 từ) cho trung tâm:\n1. Lý do viết thư và thời gian bạn có thể học.\n2. Trình độ hiện tại và mục tiêu thi cử của bạn.\n3. Hỏi về học phí và chỗ ở cho học viên quốc tế."
      : "Hãy viết một đoạn văn ngắn (khoảng 80-100 chữ Hán) giới thiệu về một sở thích của bạn (đọc sách, thể thao, du lịch hoặc âm nhạc):\n1. Sở thích của bạn là gì?\n2. Bạn bắt đầu sở thích này từ khi nào?\n3. Sở thích này mang lại lợi ích gì cho bạn?";

  const handleEvaluate = async () => {
    if (!user || contentCount < 10 || !evaluationAvailable || !sharedWithAi) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/ai/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: activeLanguage,
          targetLevel: activeLanguage === "de" ? "B1" : "HSK 3",
          prompt: promptInstructions,
          content,
        }),
      });

      const responseBody: unknown = await res.json();
      if (!res.ok) {
        const error = z.object({ error: z.string().optional() }).safeParse(responseBody);
        throw new Error(error.success ? error.data.error || "Không thể chấm bài viết qua AI" : "Không thể chấm bài viết qua AI");
      }

      const evaluationSchema = z.object({
        overallScore: z.number().min(0).max(100),
        maxScore: z.number().min(1).max(100),
        estimatedBand: z.string().min(1),
        taskAchievement: z.number().min(0).max(10),
        grammarAccuracy: z.number().min(0).max(10),
        vocabularyRange: z.number().min(0).max(10),
        coherence: z.number().min(0).max(10),
        feedbackVi: z.string().min(1),
        corrections: z.array(z.object({ original: z.string(), suggested: z.string(), explanationVi: z.string() })),
      });
      const evalData = evaluationSchema.parse(responseBody);
      const writingEval: NonNullable<WritingSubmission["evaluation"]> = {
        overallScore: evalData.overallScore,
        maxScore: evalData.maxScore,
        estimatedBand: evalData.estimatedBand,
        taskAchievement: evalData.taskAchievement,
        grammarAccuracy: evalData.grammarAccuracy,
        vocabularyRange: evalData.vocabularyRange,
        coherence: evalData.coherence,
        feedbackVi: evalData.feedbackVi,
        corrections: evalData.corrections,
      };

      setEvaluation(writingEval);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Không thể đánh giá bài viết lúc này.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Xưởng Luyện Viết Tiếng Đức (Schreiben)" : "Xưởng Luyện Viết Tiếng Trung (书写)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Viết bài luyện tập theo đề gợi ý. Chấm bài chỉ khả dụng khi nhà cung cấp AI được cấu hình.
          </p>
        </div>

        {/* Language switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => {
              setActiveLanguage("de");
              setEvaluation(null);
            }}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            onClick={() => {
              setActiveLanguage("zh");
              setEvaluation(null);
            }}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
            }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {/* Prompt Card */}
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="bg-slate-50/70 p-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PenTool className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-bold text-slate-800">
                {promptTitle}
              </CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px]">
              {activeLanguage === "de" ? "Yêu cầu: 80 - 100 từ" : "Yêu cầu: 80 - 100 chữ Hán"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-5 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
          {promptInstructions}
        </CardContent>
      </Card>

      {/* Interactive Editor */}
      {!evaluationAvailable && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          Chấm bài viết chưa khả dụng. Bài của bạn không được gửi đi hoặc chấm bằng điểm mẫu.
        </div>
      )}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-5 space-y-4">
          <textarea
            rows={10}
            placeholder={
              activeLanguage === "de"
                ? "Sehr geehrte Damen und Herren, ich schreibe Ihnen, vì tôi muốn đăng ký khóa học..."
                : "大家好！我最喜欢的爱好是看书..."
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-input bg-background p-4 text-xs sm:text-sm shadow-inner focus:outline-none focus:ring-2 focus:ring-primary leading-relaxed font-sans"
          />

          {/* Quick Connectors & Formula Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Từ nối & Cấu trúc gợi ý (Nhấp để chèn):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(activeLanguage === "de"
                ? [
                    "Sehr geehrte Damen und Herren,",
                    "Zuerst,",
                    "Danach,",
                    "Außerdem,",
                    "Deshalb,",
                    "Meiner Meinung nach,",
                    "Ich möchte gerne,",
                    "Mit freundlichen Grüßen,",
                  ]
                : [
                    "大家好！",
                    "首先，",
                    "然后，",
                    "不但...而且...",
                    "虽然...但是...",
                    "比如，",
                    "我认为，",
                    "总之，",
                  ]
              ).map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setContent((prev) => (prev ? prev + " " + chip : chip))}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-primary hover:bg-primary/5 hover:text-primary transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-4 text-slate-500">
              <span>
                {activeLanguage === "de" ? "Số từ:" : "Số chữ Hán:"} <strong className="text-slate-800">{activeLanguage === "de" ? wordCount : chineseCharacterCount}</strong>
              </span>
              <span>•</span>
              <span>
                Số ký tự: <strong className="text-slate-800">{charCount}</strong> ký tự
              </span>
            </div>

            <label className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600 sm:max-w-xs">
              <input type="checkbox" checked={sharedWithAi} onChange={(event) => setSharedWithAi(event.target.checked)} className="mt-0.5" />
              <span>Cho phép gửi bài viết này đến nhà cung cấp AI để đánh giá khi tính năng khả dụng.</span>
            </label>
            <Button
              onClick={handleEvaluate}
              disabled={contentCount < 10 || isSubmitting || !evaluationAvailable || !sharedWithAi}
              className="gap-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isSubmitting ? "Đang chấm điểm & sửa lỗi..." : "Chấm điểm theo Rubric"}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {errorMessage && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{errorMessage}</p>}

      {/* Evaluation Result Report */}
      {evaluation && (
        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/30 to-white shadow-sm animate-in fade-in slide-in-from-bottom-2">
          <CardHeader className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Báo Cáo Đánh Giá & Gợi Ý Chỉnh Sửa</span>
              </div>
              <Badge className="bg-emerald-600 text-white text-xs">
                Ước tính: {evaluation.estimatedBand} ({evaluation.overallScore}/100)
              </Badge>
            </div>
            <CardDescription className="text-xs text-slate-500">
              * Điểm số ước lượng phục vụ mục đích học tập và rèn luyện, không thay thế chứng chỉ chính thức.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 pt-2 space-y-4">
            {/* Criteria Scores */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Hoàn thành đề</span>
                <span className="font-bold text-slate-900">{evaluation.taskAchievement} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Ngữ pháp</span>
                <span className="font-bold text-slate-900">{evaluation.grammarAccuracy} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Từ vựng</span>
                <span className="font-bold text-slate-900">{evaluation.vocabularyRange} / 10</span>
              </div>
              <div className="rounded-xl bg-white p-3 border border-slate-100 shadow-2xs">
                <span className="text-slate-400 block text-[10px]">Mạch lạc</span>
                <span className="font-bold text-slate-900">{evaluation.coherence} / 10</span>
              </div>
            </div>

            {/* General Feedback */}
            <div className="rounded-xl bg-white p-4 border border-slate-100 text-xs text-slate-700 leading-relaxed">
              <h5 className="font-bold text-slate-900 mb-1">Nhận xét tổng quát:</h5>
              <p>{evaluation.feedbackVi}</p>
            </div>

            {/* Corrections */}
            {evaluation.corrections.length > 0 && (
              <div className="space-y-2">
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                  Gợi ý sửa lỗi chi tiết:
                </h5>
                {evaluation.corrections.map((corr, cIdx) => (
                  <div key={cIdx} className="rounded-xl bg-white p-4 border border-amber-200/80 text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="line-through text-rose-600 font-semibold">{corr.original}</span>
                      <span>→</span>
                      <span className="font-bold text-emerald-700">{corr.suggested}</span>
                    </div>
                    <p className="text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                      💡 {corr.explanationVi}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
      {evaluation && <p className="text-xs text-slate-500">Kết quả chỉ tồn tại trên trang này và chưa được lưu vào hồ sơ học tập.</p>}
    </div>
  );
}

