"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { ConflictError } from "@/lib/db/persistence-errors";
import { ExamAttempt, Examination, QuestionBankItem } from "@/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDuration } from "@/lib/utils";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import {
  Clock,
  Flag,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Save,
  Play,
  Pause,
  ShieldCheck,
  Mic,
  Square,
  Lock,
} from "lucide-react";
import { playSpeech, stopSpeech } from "@/lib/speech";
import { SentenceReorderWidget } from "@/components/shared/SentenceReorderWidget";
import {
  extractWordOrderTokens,
  prepareScrambledWordBank,
} from "@/lib/grammar/german-word-order";
import {
  AI_EVALUATION_DISCLAIMER_VI,
  SPEAKING_RUBRIC_CRITERIA,
  WRITING_RUBRIC_CRITERIA,
} from "@/lib/exams/exam-blueprints";

const formatExamFrameworkLabel = (framework: string): string => {
  switch (framework.toLowerCase()) {
    case "hsk_legacy":
      return "HSK 2.0";
    case "hsk_3_0":
      return "HSK 3.0";
    case "tocfl":
      return "TOCFL";
    case "goethe":
      return "Goethe";
    case "telc":
      return "telc";
    case "osd":
      return "ÖSD";
    default:
      return framework.toUpperCase();
  }
};

export default function ExamTakingPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = params.examId as string;
  const skillFilterParam = (searchParams.get("skill") || "").trim().toLowerCase();
  const { user } = useAuthStore();

  const [exam, setExam] = useState<Examination | null>(null);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [allQuestions, setAllQuestions] = useState<(QuestionBankItem & { points: number; sectionTitle: string })[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { studentAnswer: any; isFlagged: boolean }>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [autosaveStatus, setAutosaveStatus] = useState("Đang đồng bộ...");
  const [persistenceStatus, setPersistenceStatus] = useState<PersistenceStatusInfo>({
    state: "idle",
  });
  const [initError, setInitError] = useState<PersistenceStatusInfo | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [listenCount, setListenCount] = useState<Record<string, number>>({});
  const [showBriefing, setShowBriefing] = useState(false);
  const [isRecordingSpeaking, setIsRecordingSpeaking] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const [isLoadingExam, setIsLoadingExam] = useState(true);
  const [notFoundExam, setNotFoundExam] = useState(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const getScopedDraftKey = useCallback(
    (uid: string) => `chmany_exam_draft_${uid}_${examId}`,
    [examId]
  );

  // Stop audio on question change
  useEffect(() => {
    stopSpeech();
    setIsPlayingAudio(false);
  }, [currentIndex]);

  // Initialize or recover attempt (Authoritative server-side state + scoped client backup)
  useEffect(() => {
    let active = true;
    async function init() {
      if (!user) {
        setIsLoadingExam(false);
        return;
      }
      setIsLoadingExam(true);
      setInitError(null);

      try {
        const fullExam = await browserCatalogClient.getPublishedExaminationById(examId);
        if (!active) return;
        if (!fullExam) {
          setNotFoundExam(true);
          setIsLoadingExam(false);
          return;
        }
        setExam(fullExam);

        const flattened: (QuestionBankItem & { points: number; sectionTitle: string })[] = [];
        const sectionsSource = fullExam.sections ?? [];
        const matchingSections = skillFilterParam
          ? sectionsSource.filter((sec) => sec.skill.toLowerCase() === skillFilterParam)
          : sectionsSource;
        const effectiveSections = matchingSections.length > 0 ? matchingSections : sectionsSource;
        effectiveSections.forEach((sec) => {
          sec.questions?.forEach((q) => {
            flattened.push({ ...q, sectionTitle: sec.titleVi });
          });
        });
        setAllQuestions(flattened);

        // Resume existing in-progress attempt or create a fresh one on PostgreSQL
        const { attempt: activeAttempt, isResumed, remainingSeconds } =
          await browserLearningClient.getOrResumeExamAttempt(examId);
        if (!active) return;

        setAttempt(activeAttempt);
        setTimeLeftSeconds(remainingSeconds);

        // Clean legacy unscoped key if leftover
        try {
          localStorage.removeItem(`exam_draft_${examId}`);
        } catch { }

        // Restore saved answers from server attempt first, then user-scoped local draft if fresher
        let mergedAnswers = { ...(activeAttempt.answers || {}) };
        try {
          const scopedDraft = localStorage.getItem(getScopedDraftKey(user.id));
          if (scopedDraft) {
            const parsed = JSON.parse(scopedDraft);
            if (parsed && typeof parsed === "object") {
              mergedAnswers = { ...mergedAnswers, ...parsed };
            }
          }
        } catch { }
        setAnswers(mergedAnswers);

        if (isResumed) {
          setShowBriefing(false);
          setAutosaveStatus(`Đã khôi phục phiên thi (${remainingSeconds}s còn lại)`);
          setPersistenceStatus({
            state: "saved",
            message: "Đã khôi phục bài làm từ cơ sở dữ liệu.",
            updatedAt: new Date().toISOString(),
          });
        } else {
          setShowBriefing(Object.keys(mergedAnswers).length === 0);
          setAutosaveStatus("Sẵn sàng lưu tự động");
        }
      } catch (err) {
        if (!active) return;
        setInitError(classifyPersistenceError(err));
      } finally {
        if (active) setIsLoadingExam(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [examId, user, reloadNonce, getScopedDraftKey, skillFilterParam]);

  const flushAutosave = useCallback(
    async (answersSnapshot: Record<string, { studentAnswer: any; isFlagged: boolean }>) => {
      if (!attempt || isSubmitting) return;
      setAutosaveStatus("Đang lưu...");
      setPersistenceStatus({ state: "saving", message: "Đang lưu nháp bài thi lên máy chủ..." });

      try {
        await browserLearningClient.saveExamAnswers(attempt.id, answersSnapshot);
        const now = new Date();
        setAutosaveStatus(`Đã lưu lúc ${now.toLocaleTimeString("vi-VN")}`);
        setPersistenceStatus({
          state: "saved",
          message: "Đã lưu bài làm lên máy chủ.",
          updatedAt: now.toISOString(),
        });
      } catch (err) {
        if (err instanceof ConflictError && /hết|expired|quá thời hạn/i.test(err.message)) {
          setAutosaveStatus("Bài thi đã hết giờ");
          setPersistenceStatus(classifyPersistenceError(err));
          void handleSubmitExam();
          return;
        }
        const info = classifyPersistenceError(err);
        setAutosaveStatus(
          info.state === "offline"
            ? "Ngoại tuyến — chưa lưu lên máy chủ"
            : info.state === "session_expired"
              ? "Hết phiên đăng nhập"
              : "Lỗi lưu nháp"
        );
        setPersistenceStatus(info);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attempt, isSubmitting]
  );

  // Countdown Timer (stable interval: does not tear down & recreate every second)
  const timerActive = Boolean(attempt) && !isSubmitting && timeLeftSeconds > 0;
  useEffect(() => {
    if (!timerActive) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          void handleSubmitExam(); // Auto-submit when time expires!
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerActive]);

  // Debounced autosave (2s after answer change) + Periodic 15s sync
  useEffect(() => {
    if (!attempt || isSubmitting) return;
    const debounce = setTimeout(() => {
      if (Object.keys(answers).length > 0) {
        void flushAutosave(answers);
      }
    }, 2000);
    return () => clearTimeout(debounce);
  }, [answers, attempt, isSubmitting, flushAutosave]);

  useEffect(() => {
    if (!attempt || isSubmitting) return;
    const autoSaveInterval = setInterval(() => {
      void flushAutosave(answersRef.current);
    }, 15000);

    const handleOnline = () => {
      void flushAutosave(answersRef.current);
    };
    window.addEventListener("online", handleOnline);

    return () => {
      clearInterval(autoSaveInterval);
      window.removeEventListener("online", handleOnline);
    };
  }, [attempt, isSubmitting, flushAutosave]);

  const currentQ = allQuestions[currentIndex];

  const handleAnswerChange = (val: any) => {
    if (!currentQ || !user) return;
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
      localStorage.setItem(getScopedDraftKey(user.id), JSON.stringify(updated));
    } catch { }
  };

  const handleToggleFlag = () => {
    if (!currentQ || !user) return;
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
      localStorage.setItem(getScopedDraftKey(user.id), JSON.stringify(updated));
    } catch { }
  };

  const handleSubmitExam = async () => {
    if (!attempt || isSubmitting) return;
    setIsSubmitting(true);
    setConfirmSubmitOpen(false);
    setPersistenceStatus({ state: "saving", message: "Đang nộp bài và chấm điểm trên máy chủ..." });

    try {
      await browserLearningClient.submitExamAttempt(attempt.id, answersRef.current);
      if (user) {
        try {
          localStorage.removeItem(getScopedDraftKey(user.id));
        } catch { }
      }
      router.push(`/exam-attempts/${attempt.id}`);
    } catch (err: unknown) {
      setIsSubmitting(false);
      if (err instanceof Error && /already been submitted|nộp trước đó/i.test(err.message)) {
        router.push(`/exam-attempts/${attempt.id}`);
        return;
      }
      setPersistenceStatus(classifyPersistenceError(err));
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
          <Link href="/login" className={buttonVariants({ size: "sm" })}>
            Đăng nhập ngay
          </Link>
          <Link href="/exams" className={buttonVariants({ size: "sm", variant: "outline" })}>
            Quay lại danh sách đề thi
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

  if (initError) {
    return (
      <div className="mx-auto max-w-lg py-16 px-4 space-y-4">
        <PersistenceStatusBanner
          status={initError}
          onRetry={() => setReloadNonce((n) => n + 1)}
        />
        <div className="text-center">
          <Link href="/exams" className={buttonVariants({ size: "sm", variant: "outline" })}>
            Quay lại danh sách đề thi
          </Link>
        </div>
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
        <Link href="/exams" className={buttonVariants({ size: "sm", variant: "outline" })}>
          Quay lại danh sách đề thi
        </Link>
      </div>
    );
  }

  const answeredCount = Object.values(answers).filter(
    (a) => a.studentAnswer !== null && a.studentAnswer !== "" && a.studentAnswer !== undefined
  ).length;

  if (showBriefing) {
    return (
      <div className="mx-auto max-w-3xl py-8 px-4 space-y-6" data-testid="exam-briefing-screen">
        <Card className="border-slate-200 shadow-md bg-white overflow-hidden">
          <div className="bg-slate-900 text-white p-6 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-primary text-white text-[11px]">
                {formatExamFrameworkLabel(exam.examFramework)} • {exam.levelCode}
              </Badge>
              {exam.examCode && (
                <Badge variant="outline" className="text-[11px] font-mono border-slate-600 text-slate-200">
                  Mã đề: {exam.examCode}
                </Badge>
              )}
              {skillFilterParam && (
                <Badge className="bg-emerald-600 text-white text-[11px]">
                  Chế độ Mô-đun: {skillFilterParam.toUpperCase()}
                </Badge>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold leading-snug">{exam.title}</h1>
            <p className="text-xs text-slate-300 leading-relaxed">{exam.descriptionVi}</p>
          </div>

          <div className="p-6 space-y-5 text-xs text-slate-700">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[11px] text-slate-500 block">Thời gian còn lại</span>
                <span className="font-extrabold text-slate-900 text-sm">{Math.ceil(timeLeftSeconds / 60)} phút</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[11px] text-slate-500 block">Tổng câu hỏi</span>
                <span className="font-extrabold text-slate-900 text-sm">{allQuestions.length} câu</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[11px] text-slate-500 block">Thang điểm</span>
                <span className="font-extrabold text-slate-900 text-sm">{exam.totalScore} điểm</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[11px] text-slate-500 block">Ngưỡng đạt</span>
                <span className="font-extrabold text-emerald-700 text-sm">
                  {exam.passingScore} điểm ({Math.round((exam.passingScore / exam.totalScore) * 100)}%)
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-2">
              <div className="flex items-center gap-2 font-bold text-indigo-950">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>Quy định phòng thi chuẩn quốc tế</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-indigo-950/90 leading-relaxed">
                <li>Không hiển thị đáp án hay transcript trong suốt thời gian làm bài thi chính thức.</li>
                <li>Phần Nghe khóa tốc độ chuẩn <strong>1.0x</strong> và giới hạn đúng số lượt nghe theo định dạng kỳ thi.</li>
                <li>Bài làm tự động lưu định kỳ lên máy chủ; hết giờ hệ thống tự động thu bài và chấm điểm.</li>
                {exam.passingRulesVi && <li><strong>Quy tắc xét đạt:</strong> {exam.passingRulesVi}</li>}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-[11px] text-amber-950 leading-relaxed">
              {AI_EVALUATION_DISCLAIMER_VI}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <Link
                href="/exams"
                className={buttonVariants({ variant: "outline", size: "sm", className: "text-xs gap-1.5" })}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Quay lại danh mục đề thi</span>
              </Link>
              <Button
                size="sm"
                data-testid="exam-start-from-briefing-btn"
                onClick={() => setShowBriefing(false)}
                className="gap-2 text-xs font-bold px-6"
              >
                <span>Bắt đầu làm bài ngay</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-100/70 -m-4 sm:-m-6 lg:-m-8">
      {/* 1. TOP AUTHORITATIVE TIMER & HEADER BAR */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white px-4 sm:px-8 py-3 flex items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={async () => {
              await flushAutosave(answersRef.current).catch(() => {});
              router.push("/exams");
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-colors shrink-0"
            title="Lưu nháp và quay lại danh sách đề thi"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Thoát</span>
          </button>
          <Badge className="bg-primary hover:bg-primary text-white text-[10px] shrink-0">
            {formatExamFrameworkLabel(exam.examFramework)} • {exam.levelCode}
          </Badge>
          <span className="font-bold text-sm tracking-tight hidden md:inline-block truncate">
            {exam.title}
          </span>
        </div>

        {/* Real-time Server-Authoritative Timer */}
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 rounded-xl px-3 py-1 font-mono font-bold text-sm ${timeLeftSeconds < 300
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

      {(persistenceStatus.state === "offline" ||
        persistenceStatus.state === "session_expired" ||
        persistenceStatus.state === "database_unavailable" ||
        persistenceStatus.state === "error") && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-3">
            <PersistenceStatusBanner
              status={persistenceStatus}
              onRetry={() => void flushAutosave(answersRef.current)}
            />
          </div>
        )}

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

              {/* LISTENING QUESTION AUDIO PLAYER (Exam-locked 1.0x speed & max replay count) */}
              {currentQ.skill === "listening" && (() => {
                const maxListens = currentQ.maxListenCount ?? 2;
                const usedListens = listenCount[currentQ.id] || 0;
                const exhausted = !isPlayingAudio && usedListens >= maxListens;

                return (
                  <div className="mt-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 p-4 sm:p-5 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={exhausted}
                          onClick={() => {
                            if (isPlayingAudio) {
                              stopSpeech();
                              setIsPlayingAudio(false);
                            } else if (usedListens < maxListens) {
                              setIsPlayingAudio(true);
                              setListenCount((prev) => ({
                                ...prev,
                                [currentQ.id]: (prev[currentQ.id] || 0) + 1,
                              }));
                              const textToPlay = currentQ.passageText || currentQ.promptVi;
                              playSpeech(textToPlay, exam?.languageCode || "de", 1.0, () => {
                                setIsPlayingAudio(false);
                              }, { variant: exam?.examFramework === "tocfl" ? "taiwan" : "standard" });
                            }
                          }}
                          className={`h-12 w-12 rounded-full flex items-center justify-center transition-all shadow-md ${
                            exhausted
                              ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                              : isPlayingAudio
                                ? "bg-red-600 text-white animate-pulse"
                                : "bg-primary text-white hover:bg-primary/90"
                          }`}
                          title={exhausted ? "Đã hết số lượt nghe quy định" : isPlayingAudio ? "Dừng phát" : "Phát file nghe"}
                        >
                          {isPlayingAudio ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              {exhausted
                                ? "Đã hết lượt nghe cho câu này"
                                : isPlayingAudio
                                  ? "Đang phát audio chuẩn phòng thi..."
                                  : "Phát audio đề thi"}
                            </span>
                            <span className="text-[10px] rounded-full bg-blue-100 text-blue-800 px-2 py-0.5 font-semibold">
                              Lượt nghe: {usedListens} / {maxListens}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {exam?.languageCode === "de"
                              ? "Hören • Âm thanh chuẩn phòng thi tiếng Đức"
                              : exam?.examFramework === "tocfl"
                                ? "聽力 • Âm thanh chuẩn phòng thi tiếng Hoa Đài Loan"
                                : "听力 • Âm thanh chuẩn phòng thi tiếng Phổ thông"}
                          </p>
                        </div>
                      </div>

                      {/* Exam-mode locked speed indicator */}
                      <div className="flex items-center gap-1.5 self-end sm:self-auto rounded-lg border border-slate-200 bg-white/90 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                        <Lock className="h-3 w-3 text-slate-500" />
                        <span>Chế độ thi: Khóa 1.0x · Ẩn transcript</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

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
                {/* 1. SINGLE CHOICE / TRUE FALSE / READING COMPREHENSION */}
                {(currentQ.questionType === "single_choice" ||
                  currentQ.questionType === "true_false" ||
                  currentQ.questionType === "audio_choice" ||
                  currentQ.questionType === "reading_comprehension") && (
                    <div className="space-y-2">
                      {currentQ.options?.map((opt: string) => {
                        const isSelected = answers[currentQ.id]?.studentAnswer === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleAnswerChange(opt)}
                            className={`w-full rounded-xl border p-4 text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${isSelected
                                ? "border-primary bg-primary text-white font-semibold shadow-sm"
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
                          className={`w-full rounded-xl border p-4 text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${isPicked
                              ? "border-primary bg-primary text-white font-semibold shadow-sm"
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
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <label htmlFor={`exam-q-${currentQ.id}`} className="text-xs text-slate-500 font-semibold block">
                        Nhập câu trả lời chính xác:
                      </label>
                      {exam.languageCode === "de" && (
                        <div className="flex items-center gap-1" aria-label="Chèn ký tự tiếng Đức">
                          {["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map((ch) => (
                            <button
                              key={ch}
                              type="button"
                              onClick={() =>
                                handleAnswerChange(`${answers[currentQ.id]?.studentAnswer || ""}${ch}`)
                              }
                              className="h-6 min-w-[24px] rounded border border-slate-200 bg-white px-1.5 text-xs font-bold text-slate-700 hover:border-primary hover:bg-indigo-50"
                            >
                              {ch}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <Input
                      id={`exam-q-${currentQ.id}`}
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
                    {exam.languageCode === "de" && (
                      <div className="flex items-center gap-1 flex-wrap" aria-label="Chèn ký tự tiếng Đức">
                        <span className="text-[11px] text-slate-500 mr-1">Ký tự Đức:</span>
                        {["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() =>
                              handleAnswerChange(`${answers[currentQ.id]?.studentAnswer || ""}${ch}`)
                            }
                            className="h-6 min-w-[24px] rounded border border-slate-200 bg-white px-1.5 text-xs font-bold text-slate-700 hover:border-primary hover:bg-indigo-50"
                          >
                            {ch}
                          </button>
                        ))}
                      </div>
                    )}
                    <textarea
                      id={`exam-q-${currentQ.id}`}
                      rows={6}
                      placeholder="Viết bài làm của bạn tại đây (đảm bảo độ dài yêu cầu)..."
                      value={answers[currentQ.id]?.studentAnswer || ""}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-4 text-xs sm:text-sm shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Đếm từ: {(answers[currentQ.id]?.studentAnswer || "").trim().split(/\s+/).filter(Boolean).length} từ</span>
                      <span>Đánh giá theo thang Rubric chuẩn</span>
                    </div>

                    {/* Official Writing Rubric Checklist */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2 mt-2">
                      <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                        Tiêu chí Rubric đánh giá phần Viết (100 điểm):
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {WRITING_RUBRIC_CRITERIA.map((r) => (
                          <div key={r.key} className="text-[11px] text-slate-600">
                            <span className="font-semibold text-slate-800">• {r.criterionVi}</span> ({r.maxPoints}đ)
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-amber-800 pt-1 border-t border-slate-200">
                        {AI_EVALUATION_DISCLAIMER_VI}
                      </p>
                    </div>
                  </div>
                )}

                {/* 4B. AUDIO RECORDING / SPEAKING RESPONSE */}
                {currentQ.questionType === "audio_recording" && (
                  <div className="space-y-3" data-testid="speaking-exam-widget">
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-indigo-950">
                          Ghi âm câu trả lời nói (Sprechen / 口语)
                        </p>
                        <p className="text-[11px] text-indigo-900/80">
                          Nhấn nút ghi âm hoặc nhập lại nội dung bài nói của bạn bên dưới để lưu bài thi.
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant={isRecordingSpeaking ? "destructive" : "default"}
                        className="gap-1.5 text-xs shrink-0"
                        onClick={async () => {
                          if (isRecordingSpeaking) {
                            mediaRecorderRef.current?.stop();
                            setIsRecordingSpeaking(false);
                            return;
                          }
                          try {
                            if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
                              const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                              const rec = new MediaRecorder(stream);
                              mediaRecorderRef.current = rec;
                              rec.onstop = () => {
                                stream.getTracks().forEach((t) => t.stop());
                                const existing = String(answers[currentQ.id]?.studentAnswer || "").trim();
                                if (!existing) {
                                  handleAnswerChange("[Đã ghi âm bài nói thành công]");
                                }
                              };
                              rec.start();
                              setIsRecordingSpeaking(true);
                            } else {
                              handleAnswerChange(
                                String(answers[currentQ.id]?.studentAnswer || "[Ghi chú bài nói của học viên]")
                              );
                            }
                          } catch {
                            setIsRecordingSpeaking(false);
                          }
                        }}
                      >
                        {isRecordingSpeaking ? (
                          <>
                            <Square className="h-3.5 w-3.5" />
                            <span>Dừng ghi âm</span>
                          </>
                        ) : (
                          <>
                            <Mic className="h-3.5 w-3.5" />
                            <span>Bắt đầu ghi âm</span>
                          </>
                        )}
                      </Button>
                    </div>

                    <textarea
                      id={`exam-speaking-${currentQ.id}`}
                      rows={4}
                      placeholder="Nhập dàn ý hoặc nội dung câu trả lời nói (bắt buộc lưu nếu thiết bị không có micro)..."
                      value={answers[currentQ.id]?.studentAnswer || ""}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-3.5 text-xs sm:text-sm shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />

                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2">
                      <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                        Tiêu chí Rubric đánh giá phần Nói (100 điểm):
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {SPEAKING_RUBRIC_CRITERIA.map((r) => (
                          <div key={r.key} className="text-[11px] text-slate-600">
                            <span className="font-semibold text-slate-800">• {r.criterionVi}</span> ({r.maxPoints}đ)
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-amber-800 pt-1 border-t border-slate-200">
                        {AI_EVALUATION_DISCLAIMER_VI}
                      </p>
                    </div>
                  </div>
                )}

                {/* 5. SENTENCE ORDER / WORD ORDER */}
                {(currentQ.questionType === "sentence_order" ||
                  currentQ.questionType === "word_order") && (() => {
                  const rawTokens = extractWordOrderTokens({
                    options: currentQ.options,
                    promptVi: currentQ.promptVi,
                    languageCode: exam.languageCode,
                  });
                  const scrambledTokens = prepareScrambledWordBank(
                    rawTokens,
                    undefined,
                    currentQ.id,
                    exam.languageCode
                  );
                  const currentVal = answers[currentQ.id]?.studentAnswer;
                  const normalizedValue = Array.isArray(currentVal)
                    ? currentVal.join(exam.languageCode === "zh" ? "" : " ")
                    : typeof currentVal === "string"
                      ? currentVal
                      : "";

                  return (
                    <SentenceReorderWidget
                      questionId={currentQ.id}
                      tokens={scrambledTokens}
                      value={normalizedValue}
                      languageCode={exam.languageCode}
                      onChange={(assembled) => handleAnswerChange(assembled)}
                    />
                  );
                })()}

                {/* 6. MATCHING */}
                {currentQ.questionType === "matching" &&
                  currentQ.options &&
                  typeof currentQ.options === "object" &&
                  Array.isArray(currentQ.options.left) &&
                  Array.isArray(currentQ.options.right) && (
                    <div className="space-y-3" data-testid="matching-question-widget">
                      <p className="text-xs text-slate-500">
                        Chọn nghĩa tương ứng ở cột bên phải cho từng mục bên trái:
                      </p>
                      {(currentQ.options.left as string[]).map((leftItem) => {
                        const currentMap: Record<string, string> =
                          answers[currentQ.id]?.studentAnswer &&
                          typeof answers[currentQ.id]?.studentAnswer === "object"
                            ? answers[currentQ.id].studentAnswer
                            : {};
                        return (
                          <div
                            key={leftItem}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3"
                          >
                            <span className="text-xs sm:text-sm font-bold text-slate-900">
                              {leftItem}
                            </span>
                            <select
                              aria-label={`Chọn cặp cho ${leftItem}`}
                              value={currentMap[leftItem] || ""}
                              onChange={(e) =>
                                handleAnswerChange({
                                  ...currentMap,
                                  [leftItem]: e.target.value,
                                })
                              }
                              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-primary focus:outline-none"
                            >
                              <option value="">-- Chọn cặp tương ứng --</option>
                              {(currentQ.options.right as string[]).map((rightItem) => (
                                <option key={rightItem} value={rightItem}>
                                  {rightItem}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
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
                const rawVal = ans?.studentAnswer;
                const isAnswered =
                  rawVal !== null &&
                  rawVal !== undefined &&
                  rawVal !== "" &&
                  (!Array.isArray(rawVal) || rawVal.length > 0) &&
                  (typeof rawVal !== "object" ||
                    Array.isArray(rawVal) ||
                    Object.values(rawVal as Record<string, unknown>).some(
                      (v) => v !== "" && v !== null && v !== undefined
                    ));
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
                    className={`h-9 rounded-lg text-xs font-semibold transition-all relative flex items-center justify-center ${bgClass} ${isCurrent ? "ring-2 ring-primary ring-offset-2" : ""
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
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

