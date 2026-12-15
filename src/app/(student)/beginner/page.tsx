"use client";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { SpeakingLesson } from "@/components/lessons/SpeakingLesson";


import { studyChoices } from "@/lib/learning/choices";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { getBeginnerSteps, type BeginnerStep } from "@/lib/curriculum/beginner-path";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  BookOpen,
  Clock,
  GraduationCap,
  Check,
  X,
  Compass,
  Award,
} from "lucide-react";

interface StepProgressRecord {
  stepId: string;
  status: "not_started" | "in_progress" | "completed";
  quizScore: number;
}

export default function BeginnerPathPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();

  const steps = useMemo(() => getBeginnerSteps(activeLanguage), [activeLanguage]);
  const [selectedStepId, setSelectedStepId] = useState<string>(steps[0].id);
  const [chineseScript, setChineseScript] = useState<"simplified" | "traditional">("simplified");
  const [progressMap, setProgressMap] = useState<Record<string, StepProgressRecord>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const [savingStep, setSavingStep] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Sync selected step when switching language
  useEffect(() => {
    setSelectedStepId(steps[0].id);
    setQuizAnswers({});
    setQuizSubmitted({});
    setSaveFeedback(null);
  }, [steps]);

  // Load real progress from backend API
  const loadProgress = useCallback(async (signal: AbortSignal) => {
    if (!user) {
      setProgressMap({});
      return;
    }
    try {
      const res = await fetch(`/api/progress/beginner?language=${activeLanguage}`, {
        credentials: "include",
        cache: "no-store",
        signal,
      });
      if (!res.ok || signal.aborted) return;
      const data = (await res.json()) as { progress?: StepProgressRecord[] };
      const map: Record<string, StepProgressRecord> = {};
      for (const item of data.progress || []) {
        map[item.stepId] = item;
      }
      if (signal.aborted) return;
      setProgressMap(map);

      // Jump automatically to first uncompleted step
      const firstUncompleted = steps.find((s) => map[s.id]?.status !== "completed");
      if (firstUncompleted) {
        setSelectedStepId(firstUncompleted.id);
      }
    } catch {
      // Keep UI functional on network hiccup
    }
  }, [user, activeLanguage, steps]);

  useEffect(() => {
    const controller = new AbortController();
    setProgressMap({});
    void loadProgress(controller.signal);
    return () => controller.abort();
  }, [loadProgress]);

  const activeStep: BeginnerStep =
    steps.find((s) => s.id === selectedStepId) ?? steps[0];

  const completedCount = steps.filter((s) => progressMap[s.id]?.status === "completed").length;
  const completionPercent = Math.round((completedCount / steps.length) * 100);
  const isActiveStepCompleted = progressMap[activeStep.id]?.status === "completed";

  const correctQuizCount = activeStep.quiz.filter(
    (q) => quizSubmitted[q.id] && quizAnswers[q.id] === q.correctAnswer
  ).length;
  const allQuizzesAnswered = activeStep.quiz.every((q) => quizSubmitted[q.id]);

  const handleSelectOption = (questionId: string, option: string) => {
    const question = activeStep.quiz.find(q => q.id === questionId);
    if (question && question.correctAnswer !== option && option !== quizAnswers[questionId]) {
      useMistakeNotebookStore.getState().recordMistake({ languageCode: activeLanguage,
        prompt: question.promptVi, correctAnswer: question.correctAnswer, userWrongAnswer: option,
        explanationVi: question.explanationVi, source: "lesson_drill" });
    }
    setQuizAnswers((prev) => ({ ...prev, [questionId]: option }));
    setQuizSubmitted((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleCompleteStep = async () => {
    const scorePercent =
      activeStep.quiz.length > 0
        ? Math.round((correctQuizCount / activeStep.quiz.length) * 100)
        : 100;

    setSavingStep(true);
    setSaveFeedback(null);

    try {
      if (user) {
        const res = await fetch("/api/progress/beginner", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            languageCode: activeLanguage,
            stepId: activeStep.id,
            answers: Object.fromEntries(activeStep.quiz.map((q) => [q.id, quizAnswers[q.id]])),
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error || "Không thể lưu tiến độ lúc này.");
        }
        const json = (await res.json()) as { xpResult?: { awarded?: boolean } };
        setSaveFeedback(
          json.xpResult?.awarded
            ? "Đã lưu tiến độ bước này lên tài khoản và cộng +20 XP!"
            : "Đã lưu tiến độ bước học nền tảng!"
        );
      } else {
        setSaveFeedback("Hoàn thành bước học! Đăng nhập để lưu tiến độ & cộng +20 XP lâu dài.");
      }

      setProgressMap((prev) => ({
        ...prev,
        [activeStep.id]: {
          stepId: activeStep.id,
          status: "completed",
          quizScore: scorePercent,
        },
      }));
    } catch (err) {
      setSaveFeedback(err instanceof Error ? err.message : "Lỗi lưu tiến độ.");
    } finally {
      setSavingStep(false);
    }
  };

  const nextStep = steps.find((s) => s.stepNumber === activeStep.stepNumber + 1);
  const isGerman = activeLanguage === "de";

  return (
    <div className="space-y-6 pb-10">
      {/* HEADER BANNER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-primary mb-2">
              <Compass className="h-3.5 w-3.5" />
              <span>Lộ trình cho người mới</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {isGerman
                ? "Nhập Môn Tiếng Đức Từ Số 0 (12 Bước)"
                : "Nhập Môn Tiếng Trung Từ Số 0 (12 Bước)"}
            </h1>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl leading-relaxed">
              {isGerman
                ? "Thử một đoạn hội thoại, rồi khám phá cách phát âm và ghép câu."
                : "Nghe và nói theo câu mẫu, rồi tìm hiểu âm đầu, vần và thanh điệu."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setActiveLanguage("de")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                  isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>🇩🇪</span>
                <span>Tiếng Đức</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveLanguage("zh")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                  !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>🇨🇳</span>
                <span>Tiếng Trung</span>
              </button>
            </div>

            {!isGerman && (
              <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setChineseScript("simplified")}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${
                    chineseScript === "simplified" ? "bg-red-600 text-white" : "text-slate-600"
                  }`}
                >
                  Giản thể (HSK)
                </button>
                <button
                  type="button"
                  onClick={() => setChineseScript("traditional")}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${
                    chineseScript === "traditional" ? "bg-red-600 text-white" : "text-slate-600"
                  }`}
                >
                  Phồn thể (TOCFL)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress + Placement Bypass */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Tiến độ lộ trình nền tảng: {completedCount} / {steps.length} bước
              </span>
              <span className="font-bold text-primary">{completionPercent}%</span>
            </div>
            <Progress value={completionPercent} className="h-2" />
          </div>

          <Link href="/onboarding" className="shrink-0">
            <Button variant="outline" size="sm" className="text-xs font-semibold gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-primary" />
              <span>Đã có nền tảng? Làm bài xếp lớp</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* MAIN 2-COLUMN LAYOUT: 12-STEP ROADMAP (LEFT) + INTERACTIVE STEP LESSON (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: 12 STEPS NAVIGATION */}
        <Card className="order-last lg:order-first lg:col-span-4 border-slate-200 shadow-2xs bg-white">
          <CardHeader className="p-4 border-b border-slate-100">
            <CardTitle className="text-sm font-bold text-slate-900">
              12 Bước Chinh Phục Nền Tảng
            </CardTitle>
            <CardDescription className="text-[11px]">
              Bấm vào từng bước để học lý thuyết, nghe phát âm và làm bài kiểm tra nhỏ.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2 divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {steps.map((step) => {
              const isSelected = step.id === activeStep.id;
              const isDone = progressMap[step.id]?.status === "completed";
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    setSelectedStepId(step.id);
                    setSaveFeedback(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-3 ${
                    isSelected
                      ? "bg-indigo-50/90 border border-indigo-200"
                      : "hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : isSelected ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {step.stepNumber}
                      </span>
                    ) : (
                      <Circle className="h-4 w-4 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold leading-snug ${
                          isSelected ? "text-primary" : "text-slate-800"
                        }`}
                      >
                        Bước {step.stepNumber}: {step.titleVi}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {step.subtitleVi}
                    </p>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* RIGHT: ACTIVE STEP WORKSPACE */}
        <div className="lg:col-span-8 min-w-0 space-y-5">
          <SpeakingLesson language={activeLanguage} contentRef={activeStep.id} traditional={chineseScript === "traditional"} />
          <Card className="border-slate-200 shadow-xs bg-white overflow-hidden">
            <CardHeader className="p-6 border-b border-slate-100 bg-slate-50/60">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <Badge variant={isGerman ? "german" : "chinese"}>
                    Bước {activeStep.stepNumber} / {steps.length}
                  </Badge>
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {activeStep.estimatedMinutes} phút
                  </span>
                </div>
                {isActiveStepCompleted && (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Đã hoàn thành
                  </Badge>
                )}
              </div>
              <CardTitle className="text-xl font-extrabold text-slate-900">
                {activeStep.titleVi}
              </CardTitle>
              <CardDescription className="text-xs text-slate-600 mt-1 leading-relaxed">
                {activeStep.summaryVi}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              {/* 1. KEY RULES */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>1. Kiến thức cốt lõi cần nắm</span>
                </h3>
                <ul className="space-y-2">
                  {activeStep.keyRulesVi.map((rule, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs text-slate-700 leading-relaxed"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-bold mt-0.5">
                        {i + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. INTERACTIVE EXAMPLES WITH AUDIO */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <span>2. Ví dụ thực tế & Luyện nghe phát âm</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeStep.examples.map((ex, idx) => {
                    const displaySource =
                      !isGerman && chineseScript === "traditional" && ex.traditional
                        ? ex.traditional
                        : ex.source;
                    const articleColor =
                      ex.article === "der"
                        ? "border-blue-200 bg-blue-50/40"
                        : ex.article === "die"
                          ? "border-rose-200 bg-rose-50/40"
                          : ex.article === "das"
                            ? "border-emerald-200 bg-emerald-50/40"
                            : "border-slate-200 bg-white";

                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2 ${articleColor}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div
                              className={`font-bold text-slate-900 ${
                                !isGerman ? "text-lg font-chinese" : "text-sm"
                              }`}
                            >
                              {displaySource}
                            </div>
                            <div className="text-[11px] font-mono text-primary mt-0.5">
                              {ex.pronunciation}
                            </div>
                          </div>
                          <AudioPronounceButton
                            text={displaySource.replace(/^[A-Za-z]+:\s*/, "")}
                            language={activeLanguage}
                            variant={chineseScript === "traditional" ? "taiwan" : "standard"}
                            size="sm"
                          />
                        </div>
                        <div className="text-xs text-slate-700 border-t border-slate-200/60 pt-2">
                          {ex.meaningVi}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. COMMON MISTAKE WARNING */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950 leading-relaxed">
                  <strong className="block mb-0.5">Lỗi người Việt thường gặp:</strong>
                  {activeStep.commonMistakeVi}
                </div>
              </div>

              {/* 4. MINI-QUIZ CHECKPOINT */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-emerald-600" />
                    <span>3. Kiểm tra nhanh trước khi qua bước ({activeStep.quiz.length} câu)</span>
                  </h3>
                  {allQuizzesAnswered && (
                    <Badge variant={correctQuizCount === activeStep.quiz.length ? "success" : "warning"}>
                      Đúng {correctQuizCount}/{activeStep.quiz.length} câu
                    </Badge>
                  )}
                </div>

                <div className="space-y-4">
                  {activeStep.quiz.map((q, qIdx) => {
                    const picked = quizAnswers[q.id];
                    const submitted = quizSubmitted[q.id];
                    const isRight = picked === q.correctAnswer;

                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
                      >
                        <p className="text-xs font-bold text-slate-900">
                          Câu {qIdx + 1}: {q.promptVi}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {studyChoices(q.id, q.options).map((opt) => {
                            const isPicked = picked === opt;
                            const isCorrectOpt = opt === q.correctAnswer;
                            let btnStyle =
                              "border-slate-200 bg-white text-slate-700 hover:border-primary/50";
                            if (submitted) {
                              if (isCorrectOpt) {
                                btnStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                              } else if (isPicked && !isCorrectOpt) {
                                btnStyle = "border-rose-400 bg-rose-50 text-rose-900";
                              }
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleSelectOption(q.id, opt)}
                                className={`text-left px-3 py-2.5 rounded-lg border text-xs transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {submitted && isCorrectOpt && (
                                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                                )}
                                {submitted && isPicked && !isCorrectOpt && (
                                  <X className="h-4 w-4 text-rose-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {submitted && (
                          <div
                            className={`rounded-lg p-3 text-xs leading-relaxed ${
                              isRight
                                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                : "bg-amber-50 text-amber-950 border border-amber-200"
                            }`}
                          >
                            <strong>{isRight ? "Chính xác!" : "Gợi ý sửa lỗi:"}</strong>{" "}
                            {q.explanationVi}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SAVE FEEDBACK & NAVIGATION FOOTER */}
              {saveFeedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                  {saveFeedback}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  onClick={() => void handleCompleteStep()}
                  disabled={savingStep || isActiveStepCompleted || correctQuizCount !== activeStep.quiz.length}
                  className="gap-2 text-xs font-bold"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {savingStep
                      ? "Đang lưu tiến độ..."
                      : isActiveStepCompleted
                        ? "Đã hoàn thành bước này"
                        : !allQuizzesAnswered ? "Trả lời các câu bên trên"
                        : correctQuizCount < activeStep.quiz.length ? "Thử lại câu sai để hoàn thành" : "Hoàn thành bước này"}
                  </span>
                </Button>

                {nextStep ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSelectedStepId(nextStep.id);
                      setSaveFeedback(null);
                    }}
                    className="gap-1.5 text-xs font-semibold"
                  >
                    <span>Sang Bước {nextStep.stepNumber}: {nextStep.titleVi}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Link href={activeStep.nextCourseLessonId ? `/lessons/${activeStep.nextCourseLessonId}` : `/courses?lang=${activeLanguage}`}>
                    <Button className="gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white">
                      <span>Vào bài học chính thức đầu tiên</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
