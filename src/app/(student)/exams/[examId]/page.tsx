"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { repository } from "@/lib/db/repository";
import { ExamAttempt, Examination, QuestionBankItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDuration } from "@/lib/utils";
import confetti from "canvas-confetti";
import {
  Clock,
  Flag,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Save,
  HelpCircle,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Headphones,
} from "lucide-react";
import { playSpeech, stopSpeech } from "@/lib/speech";

export default function ExamTakingPage() {
  const params = useParams();
  const router = useRouter();
  const examId = params.examId as string;
  const { user } = useAuthStore();

  const [exam, setExam] = useState<Examination | null>(null);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [allQuestions, setAllQuestions] = useState<(QuestionBankItem & { points: number; sectionTitle: string })[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { studentAnswer: any; isFlagged: boolean }>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [autosaveStatus, setAutosaveStatus] = useState("Đã lưu");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1.0);
  const [listenCount, setListenCount] = useState<Record<string, number>>({});

  const [isLoadingExam, setIsLoadingExam] = useState(true);
  const [notFoundExam, setNotFoundExam] = useState(false);

  // Stop audio on question change
  useEffect(() => {
    stopSpeech();
    setIsPlayingAudio(false);
  }, [currentIndex]);

  // Initialize or recover attempt (Authoritative server-side state + client backup)
  useEffect(() => {
    async function init() {
      if (!user) {
        setIsLoadingExam(false);
        return;
      }
      setIsLoadingExam(true);
      const fullExam = await repository.getPublishedExaminationById(examId, true);
      if (!fullExam) {
        setNotFoundExam(true);
        setIsLoadingExam(false);
        return;
      }
      setExam(fullExam);

      // Flatten questions across all sections
      const flattened: (QuestionBankItem & { points: number; sectionTitle: string })[] = [];
      fullExam.sections?.forEach((sec) => {
        sec.questions?.forEach((q) => {
          flattened.push({ ...q, sectionTitle: sec.titleVi });
        });
      });
      setAllQuestions(flattened);

      // Resume existing in-progress attempt or create a fresh one
      const { attempt: activeAttempt, isResumed, remainingSeconds } =
        await repository.getOrResumeExamAttempt(user.id, examId);
      setAttempt(activeAttempt);
      setTimeLeftSeconds(remainingSeconds);

      // Restore saved answers from server attempt and local draft backup
      let mergedAnswers = { ...(activeAttempt.answers || {}) };
      try {
        const localDraft = localStorage.getItem(`exam_draft_${examId}`);
        if (localDraft) {
          const parsed = JSON.parse(localDraft);
          mergedAnswers = { ...mergedAnswers, ...parsed };
        }
      } catch (e) {
        // Ignore localStorage error
      }
      setAnswers(mergedAnswers);

      if (isResumed) {
        setAutosaveStatus(`Đã khôi phục bài làm (${remainingSeconds}s còn lại)`);
      }
      setIsLoadingExam(false);
    }
    init();
  }, [examId, user]);

  // Countdown Timer
  useEffect(() => {
    if (timeLeftSeconds <= 0 || isSubmitting) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam(); // Auto-submit when time expires!
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeftSeconds, isSubmitting]);

  // Periodic Autosave every 15s
  useEffect(() => {
    if (!attempt || isSubmitting) return;

    const autoSaveInterval = setInterval(async () => {
      setAutosaveStatus("Đang lưu...");
      try {
        await repository.saveExamAnswers(attempt.id, answers);
        setAutosaveStatus(`Đã lưu lúc ${new Date().toLocaleTimeString("vi-VN")}`);
      } catch (err: any) {
        if (err.message?.includes("expired")) {
          setAutosaveStatus("Bài thi đã hết giờ");
          handleSubmitExam();
        } else {
          setAutosaveStatus("Lỗi lưu nháp");
        }
      }
    }, 15000);

    return () => clearInterval(autoSaveInterval);
  }, [attempt, answers, isSubmitting]);

  const currentQ = allQuestions[currentIndex];

  const handleAnswerChange = (val: any) => {
    if (!currentQ) return;
    const existing = answers[currentQ.id] || { studentAnswer: null, isFlagged: false };
    const updated = {
      ...answers,
      [currentQ.id]: {
        ...existing,
        studentAnswer: val,
      },
    };
    setAnswers(updated);
    try {
      localStorage.setItem(`exam_draft_${examId}`, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleToggleFlag = () => {
    if (!currentQ) return;
    const existing = answers[currentQ.id] || { studentAnswer: null, isFlagged: false };
    const updated = {
      ...answers,
      [currentQ.id]: {
        ...existing,
        isFlagged: !existing.isFlagged,
      },
    };
    setAnswers(updated);
    try {
      localStorage.setItem(`exam_draft_${examId}`, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleSubmitExam = async () => {
    if (!attempt || isSubmitting) return;
    setIsSubmitting(true);

    try {
      await repository.submitExamAttempt(attempt.id, answers);
      try {
        localStorage.removeItem(`exam_draft_${examId}`);
      } catch (e) {}
      router.push(`/exam-attempts/${attempt.id}`);
    } catch (err: any) {
      setIsSubmitting(false);
      if (err.message?.includes("already been submitted")) {
        router.push(`/exam-attempts/${attempt.id}`);
      } else {
        alert(err.message || "Đã xảy ra lỗi khi nộp bài. Vui lòng thử lại.");
      }
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-lg py-16 px-4 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">Yêu Cầu Đăng Nhập Để Tham Gia Thi Thử</h1>
        <p className="text-sm text-slate-600">
          Vui lòng đăng nhập tài khoản học viên để khởi tạo đồng hồ làm bài và lưu kết quả đánh giá.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link href="/login">
            <Button size="sm">Đăng nhập ngay</Button>
          </Link>
          <Link href="/exams">
            <Button size="sm" variant="outline">Quay lại danh sách đề thi</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoadingExam) {
    return (
      <div className="py-20 text-center text-xs text-slate-500" role="status">
        Đang khởi tạo phòng thi trực tuyến...
      </div>
    );
  }

  if (notFoundExam || !exam || !currentQ) {
    return (
      <div className="mx-auto max-w-lg py-16 px-4 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">Đề Thi Không Khả Dụng</h1>
        <p className="text-sm text-slate-600">
          Không tìm thấy đề thi được yêu cầu hoặc đề thi chưa được xuất bản.
        </p>
        <Link href="/exams">
          <Button size="sm" variant="outline">Quay lại danh sách đề thi</Button>
        </Link>
      </div>
    );
  }

  const answeredCount = Object.values(answers).filter(
    (a) => a.studentAnswer !== null && a.studentAnswer !== "" && a.studentAnswer !== undefined
  ).length;

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-100/70 -m-4 sm:-m-6 lg:-m-8">
      {/* 1. TOP AUTHORITATIVE TIMER & HEADER BAR */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white px-4 sm:px-8 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <Badge className="bg-primary hover:bg-primary text-white text-[10px]">
            {exam.examFramework.toUpperCase()} • {exam.levelCode}
          </Badge>
          <span className="font-bold text-sm tracking-tight hidden sm:inline-block">
            {exam.title}
          </span>
        </div>

        {/* Real-time Server-Authoritative Timer */}
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 rounded-xl px-3 py-1 font-mono font-bold text-sm ${
              timeLeftSeconds < 300
                ? "bg-red-600 text-white animate-pulse"
                : "bg-slate-800 text-emerald-400 border border-slate-700"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatDuration(timeLeftSeconds)}</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-400">
            <Save className="h-3 w-3" />
            <span>{autosaveStatus}</span>
          </div>

          <Button
            size="sm"
            variant="destructive"
            onClick={() => setConfirmSubmitOpen(true)}
            disabled={isSubmitting}
            className="text-xs font-semibold px-4"
          >
            Nộp bài thi
          </Button>
        </div>
      </header>

      {/* 2. MAIN EXAM BODY (SPLIT VIEW) */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-4 sm:p-6 gap-6 max-w-7xl mx-auto w-full">
        {/* LEFT AREA: QUESTION CONTENT */}
        <div className="flex-1 flex flex-col justify-between space-y-6">
          <Card className="border-slate-200 shadow-sm flex-1 flex flex-col justify-between">
            <div className="p-6">
              {/* Question metadata */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 text-xs">
                <span className="font-bold text-primary">
                  Câu hỏi {currentIndex + 1} / {allQuestions.length} • {currentQ.sectionTitle}
                </span>
                <span className="text-slate-400">Điểm: {currentQ.points} điểm</span>
              </div>

              {/* LISTENING QUESTION AUDIO PLAYER */}
              {currentQ.skill === "listening" && (
                <div className="mt-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 p-4 sm:p-5 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (isPlayingAudio) {
                            stopSpeech();
                            setIsPlayingAudio(false);
                          } else {
                            setIsPlayingAudio(true);
                            setListenCount((prev) => ({
                              ...prev,
                              [currentQ.id]: (prev[currentQ.id] || 0) + 1,
                            }));
                            const textToPlay = currentQ.passageText || currentQ.promptVi;
                            playSpeech(textToPlay, exam?.languageCode || "de", audioSpeed, () => {
                              setIsPlayingAudio(false);
                            }, { variant: exam?.examFramework === "tocfl" ? "taiwan" : "standard" });
                          }
                        }}
                        className={`h-12 w-12 rounded-full flex items-center justify-center transition-all shadow-md ${
                          isPlayingAudio
                            ? "bg-red-600 text-white animate-pulse"
                            : "bg-primary text-white hover:bg-primary/90"
                        }`}
                        title={isPlayingAudio ? "Tạm dừng audio" : "Phát file nghe"}
                      >
                        {isPlayingAudio ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {isPlayingAudio ? "Đang phát giọng đọc tổng hợp..." : "Phát giọng đọc tổng hợp"}
                          </span>
                          <span className="text-[10px] rounded-full bg-blue-100 text-blue-800 px-2 py-0.5 font-semibold">
                            Đã nghe: {listenCount[currentQ.id] || 0} lần
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {exam?.languageCode === "de"
                            ? "Hören • Âm thanh tổng hợp tiếng Đức"
                            : exam?.examFramework === "tocfl"
                              ? "聽力 • Âm thanh tổng hợp tiếng Hoa Đài Loan"
                              : "听力 • Âm thanh tổng hợp tiếng Phổ thông"}
                        </p>
                      </div>
                    </div>

                    {/* Speed Controls */}
                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <span className="text-[11px] text-slate-500 font-medium mr-1">Tốc độ:</span>
                      {[0.8, 1.0, 1.2].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => {
                            setAudioSpeed(spd);
                            if (isPlayingAudio) {
                              stopSpeech();
                              setIsPlayingAudio(true);
                              const textToPlay = currentQ.passageText || currentQ.promptVi;
                              playSpeech(textToPlay, exam?.languageCode || "de", spd, () => {
                                setIsPlayingAudio(false);
                              }, { variant: exam?.examFramework === "tocfl" ? "taiwan" : "standard" });
                            }
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
                            audioSpeed === spd
                              ? "bg-primary text-white"
                              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Passage text if present (for reading comprehension) */}
              {currentQ.passageText && currentQ.skill !== "listening" && (
                <div className="mt-4 rounded-xl bg-slate-50 p-4 border border-slate-200/80 text-xs text-slate-800 leading-relaxed font-sans max-h-48 overflow-y-auto">
                  <p className="font-bold text-slate-900 mb-1">Văn bản / Dữ liệu đính kèm:</p>
                  <p>{currentQ.passageText}</p>
                </div>
              )}

              {/* Question prompt */}
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-4 leading-snug">
                {currentQ.promptVi}
              </h2>

              {/* Dynamic Answer Inputs by Question Type */}
              <div className="mt-6">
                {/* 1. SINGLE CHOICE / TRUE FALSE */}
                {(currentQ.questionType === "single_choice" ||
                  currentQ.questionType === "true_false" ||
                  currentQ.questionType === "audio_choice") && (
                  <div className="space-y-2">
                    {currentQ.options?.map((opt: string) => {
                      const isSelected = answers[currentQ.id]?.studentAnswer === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleAnswerChange(opt)}
                          className={`w-full rounded-xl border p-4 text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${
                            isSelected
                              ? "border-primary bg-primary text-white font-semibold shadow-xs"
                              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          <span>{opt}</span>
                          {isSelected && <CheckCircle2 className="h-4 w-4 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 2. MULTIPLE CHOICE */}
                {currentQ.questionType === "multiple_choice" && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400 mb-2">Chọn tất cả các đáp án đúng:</p>
                    {currentQ.options?.map((opt: string) => {
                      const currentPicks: string[] = answers[currentQ.id]?.studentAnswer || [];
                      const isPicked = currentPicks.includes(opt);

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            const updated = isPicked
                              ? currentPicks.filter((p) => p !== opt)
                              : [...currentPicks, opt];
                            handleAnswerChange(updated);
                          }}
                          className={`w-full rounded-xl border p-4 text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${
                            isPicked
                              ? "border-primary bg-primary text-white font-semibold shadow-xs"
                              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          <span>{opt}</span>
                          {isPicked && <CheckCircle2 className="h-4 w-4 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 3. TEXT INPUT */}
                {(currentQ.questionType === "text_input" || currentQ.questionType === "fill_in_blank") && (
                  <div className="space-y-2">
                    <label className="text-xs text-slate-500 font-semibold block">
                      Nhập câu trả lời chính xác:
                    </label>
                    <Input
                      placeholder="Gõ đáp án của bạn..."
                      value={answers[currentQ.id]?.studentAnswer || ""}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      className="text-sm font-medium p-3 h-11"
                    />
                  </div>
                )}

                {/* 4. SHORT RESPONSE / ESSAY */}
                {(currentQ.questionType === "short_response" || currentQ.questionType === "essay") && (
                  <div className="space-y-2">
                    <textarea
                      rows={6}
                      placeholder="Viết bài làm của bạn tại đây (đảm bảo độ dài yêu cầu)..."
                      value={answers[currentQ.id]?.studentAnswer || ""}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-4 text-xs sm:text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Đếm từ: {(answers[currentQ.id]?.studentAnswer || "").trim().split(/\s+/).filter(Boolean).length} từ</span>
                      <span>Được chấm theo thang điểm Rubric</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Nav inside Question Card */}
            <div className="p-4 px-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="gap-1.5 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Câu trước</span>
              </Button>

              <Button
                variant={answers[currentQ.id]?.isFlagged ? "warning" : "ghost"}
                size="sm"
                onClick={handleToggleFlag}
                className="gap-1.5 text-xs font-semibold"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{answers[currentQ.id]?.isFlagged ? "Bỏ cờ xem lại" : "Đặt cờ xem lại"}</span>
              </Button>

              <Button
                variant="default"
                size="sm"
                onClick={() => setCurrentIndex((prev) => Math.min(allQuestions.length - 1, prev + 1))}
                disabled={currentIndex === allQuestions.length - 1}
                className="gap-1.5 text-xs font-semibold"
              >
                <span>Câu tiếp theo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        </div>

        {/* RIGHT AREA: QUESTION NAVIGATION PALETTE */}
        <div className="w-full lg:w-80 space-y-4">
          <Card className="border-slate-200 shadow-sm p-5 space-y-4">
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 mb-1">
                Bảng câu hỏi bài thi
              </h3>
              <p className="text-[11px] text-slate-500">
                Đã hoàn thành: <span className="font-bold text-emerald-700">{answeredCount}</span> / {allQuestions.length} câu
              </p>
            </div>

            {/* Palette legend */}
            <div className="flex items-center gap-3 text-[10px] text-slate-500 border-y border-slate-100 py-2">
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded bg-emerald-600" />
                <span>Đã làm</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded bg-amber-500" />
                <span>Đã gắn cờ</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded bg-slate-200" />
                <span>Chưa làm</span>
              </div>
            </div>

            {/* Questions Grid */}
            <div className="grid grid-cols-5 gap-2">
              {allQuestions.map((q, idx) => {
                const ans = answers[q.id];
                const isAnswered = ans && ans.studentAnswer !== null && ans.studentAnswer !== "" && ans.studentAnswer !== undefined;
                const isFlagged = ans?.isFlagged;
                const isCurrent = idx === currentIndex;

                let bgClass = "bg-slate-100 text-slate-700 hover:bg-slate-200";
                if (isFlagged) {
                  bgClass = "bg-amber-500 text-white font-bold";
                } else if (isAnswered) {
                  bgClass = "bg-emerald-600 text-white font-bold";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg text-xs font-semibold transition-all relative flex items-center justify-center ${bgClass} ${
                      isCurrent ? "ring-2 ring-primary ring-offset-2" : ""
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Submit Action */}
            <Button
              onClick={() => setConfirmSubmitOpen(true)}
              className="w-full text-xs font-bold py-5 bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm mt-4"
            >
              Nộp bài thi ngay
            </Button>
          </Card>
        </div>
      </div>

      {/* CONFIRMATION MODAL BEFORE FINAL SUBMISSION */}
      {confirmSubmitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <Card className="w-full max-w-md border-slate-200 shadow-xl bg-white p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Xác nhận nộp bài thi?</h3>
                <p className="text-xs text-slate-500">
                  Bạn đã trả lời <strong>{answeredCount} / {allQuestions.length}</strong> câu hỏi.
                </p>
              </div>
            </div>

            {allQuestions.length - answeredCount > 0 && (
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200">
                ⚠️ Bạn vẫn còn {allQuestions.length - answeredCount} câu hỏi chưa trả lời. Các câu chưa làm sẽ nhận 0 điểm.
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmSubmitOpen(false)}
                className="text-xs"
              >
                Tiếp tục làm bài
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleSubmitExam}
                disabled={isSubmitting}
                className="text-xs font-semibold"
              >
                {isSubmitting ? "Đang chấm điểm..." : "Nộp bài ngay"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

