"use client";

import { useEffect, useMemo, useState } from "react";
import type { LanguageCode } from "@/types";
import type { FourSkillType, PublicFourSkillTask } from "@/lib/skills/four-skills-types";
import {
  AI_EVALUATION_DISCLAIMER_VI,
  SPEAKING_RUBRIC_CRITERIA,
  WRITING_RUBRIC_CRITERIA,
} from "@/lib/exams/exam-blueprints";
import { playSpeech, stopSpeech } from "@/lib/speech";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  XCircle,
  Volume2,
  Play,
  Pause,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Save,
} from "lucide-react";

interface SkillBankPracticeWidgetProps {
  language: LanguageCode;
  skill: FourSkillType;
  titleVi: string;
}

interface CheckedTaskResult {
  isCorrect: boolean;
  correctAnswer: string;
  explanationVi: string;
}

export function SkillBankPracticeWidget({
  language,
  skill,
  titleVi,
}: SkillBankPracticeWidgetProps) {
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [tasks, setTasks] = useState<PublicFourSkillTask[]>([]);
  const [totalBankCount, setTotalBankCount] = useState<number>(0);
  const [loadingTasks, setLoadingTasks] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState<number>(0);

  useEffect(() => {
    setSelectedLevel("all");
  }, [language]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [checkedResults, setCheckedResults] = useState<Record<string, CheckedTaskResult>>({});
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingTasks(true);
    setLoadError(null);
    setResponses({});
    setCheckedResults({});
    setCurrentIdx(0);
    setShowTranscript(false);
    setSaveStatus(null);

    const params = new URLSearchParams({
      lang: language,
      skill,
      level: selectedLevel,
      limit: "10",
    });

    fetch(`/api/skills/bank?${params.toString()}`, {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => ({}))) as {
          tasks?: PublicFourSkillTask[];
          total?: number;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error || "Không thể tải ngân hàng luyện tập.");
        }
        setTasks(json.tasks ?? []);
        setTotalBankCount(Number(json.total ?? json.tasks?.length ?? 0));
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setTasks([]);
        setTotalBankCount(0);
        setLoadError(err instanceof Error ? err.message : "Không thể tải ngân hàng luyện tập.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingTasks(false);
      });

    return () => controller.abort();
  }, [language, skill, selectedLevel, retryNonce]);

  const levelOptions = useMemo(() => {
    if (language === "de") {
      return ["all", "A1", "A2", "B1", "B2", "C1", "C2"];
    }
    return ["all", "HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6", "7-9", "Band B"];
  }, [language]);

  if (loadingTasks) {
    return (
      <Card
        className="border-indigo-200/80 shadow-sm bg-white"
        data-testid={`skill-bank-widget-${skill}`}
        aria-busy="true"
      >
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-4 w-48 rounded bg-slate-100 animate-pulse" />
            <div className="h-7 w-28 rounded-lg bg-slate-100 animate-pulse" />
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 animate-pulse" />
          <div className="h-20 w-full rounded-xl bg-slate-50 animate-pulse" />
          <p className="text-[11px] text-slate-400">Đang tải ngân hàng nhiệm vụ chuyên sâu...</p>
        </CardContent>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card
        className="border-amber-200 shadow-sm bg-amber-50/60"
        data-testid={`skill-bank-widget-${skill}`}
      >
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
          <span>{loadError}</span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 text-xs bg-white"
            onClick={() => setRetryNonce((n) => n + 1)}
          >
            Thử tải lại
          </Button>
        </CardContent>
      </Card>
    );
  }

  const currentTask = tasks[currentIdx] ?? tasks[0];
  if (!currentTask) {
    return (
      <Card
        className="border-slate-200 shadow-sm bg-white"
        data-testid={`skill-bank-widget-${skill}`}
      >
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>Chưa có nhiệm vụ chuyên sâu cho bộ lọc cấp độ &ldquo;{selectedLevel}&rdquo;.</span>
          {selectedLevel !== "all" && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => setSelectedLevel("all")}
            >
              Xem tất cả cấp độ
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  const completedCount = Object.keys(checkedResults).length;
  const correctCount = tasks.filter((t) => checkedResults[t.id]?.isCorrect).length;

  const currentResult = checkedResults[currentTask.id];
  const isCurrentSubmitted = Boolean(currentResult);
  const currentResponse = responses[currentTask.id] || "";
  const isCurrentCorrect = Boolean(currentResult?.isCorrect);

  const handleCheckAnswer = async () => {
    if (!currentResponse.trim() || checkingId === currentTask.id) return;
    setCheckingId(currentTask.id);
    try {
      const res = await fetch("/api/skills/bank", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          skill,
          taskId: currentTask.id,
          answer: currentResponse.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as Partial<CheckedTaskResult> & {
        error?: string;
      };
      if (res.ok && typeof json.isCorrect === "boolean" && typeof json.correctAnswer === "string") {
        setCheckedResults((prev) => ({
          ...prev,
          [currentTask.id]: {
            isCorrect: json.isCorrect!,
            correctAnswer: json.correctAnswer!,
            explanationVi:
              json.explanationVi ||
              "Đối chiếu đáp án mẫu và tiêu chí ngữ pháp/từ vựng của cấp độ tương ứng.",
          },
        }));
      } else {
        setSaveStatus(json.error || "Không thể chấm đáp án lúc này, vui lòng thử lại.");
      }
    } catch {
      setSaveStatus("Không thể kết nối máy chủ để chấm đáp án lúc này.");
    } finally {
      setCheckingId(null);
    }
  };

  const handleSaveSessionLog = async () => {
    if (saving || completedCount === 0) return;
    setSaving(true);
    setSaveStatus(null);
    try {
      const res = await fetch("/api/skills/practice-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          languageCode: language,
          skill,
          levelCode: selectedLevel === "all" ? currentTask.levelCode : selectedLevel,
          topicLabel: currentTask.topicLabel,
          taskId: `studio_${language}_${skill}_${selectedLevel}_${tasks.length}`,
          scoreEarned: correctCount * 10,
          maxScore: Math.max(10, completedCount * 10),
          durationSeconds: completedCount * 35,
          isAiReference: skill === "writing" || skill === "speaking",
        }),
      });
      const json = await res.json();
      if (res.ok && json.saved) {
        setSaveStatus(`Đã lưu kết quả kỹ năng (${Math.round(json.percentage)}%) vào hồ sơ phân tích!`);
      } else {
        setSaveStatus("Đã ghi nhận cục bộ (đăng nhập để đồng bộ kết quả lên hồ sơ).");
      }
    } catch {
      setSaveStatus("Không thể đồng bộ lúc này — bạn có thể tiếp tục luyện tập.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      className="border-indigo-200/80 shadow-sm bg-white"
      data-testid={`skill-bank-widget-${skill}`}
    >
      <CardHeader className="p-5 pb-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 to-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-primary text-white text-[10px]">
                <Sparkles className="h-3 w-3 mr-1" />
                Ngân hàng 10 câu/nhiệm vụ chuyên sâu
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                Tổng kho hiện có: {totalBankCount} câu {language === "de" ? "Đức" : "Trung"}
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-900 mt-1.5">
              {titleVi}
            </CardTitle>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              aria-label="Lọc cấp độ ngân hàng kỹ năng"
              value={selectedLevel}
              onChange={(e) => {
                setSelectedLevel(e.target.value);
                setCurrentIdx(0);
                setShowTranscript(false);
              }}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700"
            >
              {levelOptions.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === "all" ? "Tất cả cấp độ" : lvl}
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 text-xs gap-1"
              onClick={() => {
                setResponses({});
                setCheckedResults({});
                setCurrentIdx(0);
                setSaveStatus(null);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Làm lại</span>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        {/* Progress bar & Task Navigator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Nhiệm vụ {currentIdx + 1} / {tasks.length} • Cấp độ{" "}
              <strong className="text-primary">{currentTask.levelCode}</strong>
            </span>
            <span className="text-slate-500">
              Đã hoàn thành: <strong>{completedCount}/{tasks.length}</strong> ({correctCount} đạt)
            </span>
          </div>
          <Progress value={Math.round((completedCount / Math.max(1, tasks.length)) * 100)} className="h-2" />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {tasks.map((t, idx) => {
              const done = Boolean(checkedResults[t.id]);
              const isCur = idx === currentIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setIsPlaying(false);
                    setCurrentIdx(idx);
                    setShowTranscript(false);
                  }}
                  className={`h-7 w-7 rounded-lg text-[11px] font-bold border transition-all ${
                    isCur
                      ? "bg-primary text-white border-primary ring-2 ring-primary/25"
                      : done
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Audio controls for Listening / Speaking (Practice mode allows speed + transcript toggle!) */}
        {currentTask.audioTranscript && (
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="h-8 gap-1.5 text-xs"
                  onClick={() => {
                    if (isPlaying) {
                      stopSpeech();
                      setIsPlaying(false);
                    } else {
                      setIsPlaying(true);
                      playSpeech(
                        currentTask.audioTranscript!,
                        language,
                        audioSpeed,
                        () => setIsPlaying(false)
                      );
                    }
                  }}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? "Dừng nghe" : "Phát âm thanh luyện tập"}</span>
                </Button>

                <div className="flex items-center gap-1 text-[11px]">
                  <Volume2 className="h-3.5 w-3.5 text-slate-500" />
                  {[0.8, 1.0, 1.2].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setAudioSpeed(spd)}
                      className={`px-2 py-0.5 rounded font-bold border ${
                        audioSpeed === spd
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-[11px] gap-1 bg-white"
                onClick={() => setShowTranscript((v) => !v)}
              >
                {showTranscript ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                <span>{showTranscript ? "Ẩn transcript" : "Xem transcript"}</span>
              </Button>
            </div>

            {showTranscript && (
              <div className="rounded-lg bg-white border border-blue-100 p-3 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                {currentTask.audioTranscript}
              </div>
            )}
          </div>
        )}

        {/* Reading passage */}
        {currentTask.passageText && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
            {currentTask.passageText}
          </div>
        )}

        {/* Prompt */}
        <p className="text-sm font-bold text-slate-900 leading-snug">{currentTask.promptVi}</p>

        {/* MCQ or Open Response */}
        {currentTask.taskKind === "mcq" && currentTask.options ? (
          <div className="space-y-2">
            {currentTask.options.map((opt) => {
              const selected = currentResponse === opt;
              const isRightOpt = Boolean(currentResult && opt === currentResult.correctAnswer);
              let cls = "border-slate-200 bg-white hover:bg-slate-50 text-slate-800";
              if (isCurrentSubmitted) {
                if (isRightOpt) cls = "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                else if (selected && !isRightOpt) cls = "border-rose-400 bg-rose-50 text-rose-900";
              } else if (selected) {
                cls = "border-primary bg-indigo-50 text-primary font-semibold";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isCurrentSubmitted}
                  onClick={() =>
                    setResponses((prev) => ({ ...prev, [currentTask.id]: opt }))
                  }
                  className={`w-full rounded-xl border p-3 text-left text-xs transition-all flex items-center justify-between ${cls}`}
                >
                  <span>{opt}</span>
                  {isCurrentSubmitted && isRightOpt && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  )}
                  {isCurrentSubmitted && selected && !isRightOpt && (
                    <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {Array.isArray(currentTask.options) && currentTask.options.length > 0 && (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-indigo-900">
                    Các từ / cụm từ cần sắp xếp (bấm để ghép vào câu):
                  </span>
                  {currentResponse.length > 0 && !isCurrentSubmitted && (
                    <button
                      type="button"
                      onClick={() =>
                        setResponses((prev) => ({ ...prev, [currentTask.id]: "" }))
                      }
                      className="text-[11px] font-semibold text-indigo-700 hover:underline"
                    >
                      Xóa nháp
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentTask.options.map((chunk, chunkIdx) => {
                    const isUsed = currentResponse.includes(chunk);
                    return (
                      <button
                        key={`${chunk}_${chunkIdx}`}
                        type="button"
                        disabled={isCurrentSubmitted}
                        onClick={() =>
                          setResponses((prev) => {
                            const existing = prev[currentTask.id] || "";
                            const joiner =
                              existing.length === 0 || language === "zh" ? "" : " ";
                            return {
                              ...prev,
                              [currentTask.id]: `${existing}${joiner}${chunk}`,
                            };
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                          isUsed
                            ? "border-indigo-300 bg-indigo-100 text-indigo-900"
                            : "border-slate-200 bg-white text-slate-800 hover:border-primary hover:text-primary shadow-xs"
                        }`}
                      >
                        {chunk}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <textarea
              rows={4}
              placeholder={
                skill === "writing"
                  ? "Viết câu trả lời của bạn tại đây..."
                  : "Nhập nội dung bài nói / dàn ý trả lời để đối chiếu đáp án mẫu & rubric..."
              }
              value={currentResponse}
              onChange={(e) =>
                setResponses((prev) => ({ ...prev, [currentTask.id]: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <details className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <summary className="cursor-pointer text-[11px] font-bold text-slate-700 select-none">
                Xem tiêu chí tự đánh giá ({skill === "writing" ? "Viết" : "Nói"})
              </summary>
              <div className="mt-2 space-y-1.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-600">
                  {(skill === "writing" ? WRITING_RUBRIC_CRITERIA : SPEAKING_RUBRIC_CRITERIA).map(
                    (r) => (
                      <span key={r.key}>• {r.criterionVi} ({r.maxPoints}đ)</span>
                    )
                  )}
                </div>
                <p className="text-[10px] text-amber-800 pt-1 border-t border-slate-200">
                  {AI_EVALUATION_DISCLAIMER_VI}
                </p>
              </div>
            </details>
          </div>
        )}

        {/* Submit / Next / Save actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            {!isCurrentSubmitted ? (
              <Button
                type="button"
                size="sm"
                className="text-xs font-bold"
                disabled={!currentResponse.trim() || checkingId === currentTask.id}
                onClick={() => void handleCheckAnswer()}
              >
                {checkingId === currentTask.id ? "Đang chấm..." : "Kiểm tra & Xem lời giải"}
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="text-xs font-bold"
                onClick={() => {
                  setCurrentIdx((idx) => (idx + 1) % tasks.length);
                  setShowTranscript(false);
                }}
              >
                Sang nhiệm vụ tiếp theo →
              </Button>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={completedCount === 0 || saving}
            onClick={() => void handleSaveSessionLog()}
            className="gap-1.5 text-xs font-bold"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Đang lưu..." : `Lưu tiến độ (${correctCount}/${completedCount})`}</span>
          </Button>
        </div>

        {/* Feedback & Explanation */}
        {isCurrentSubmitted && currentResult && (
          <div
            className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
              isCurrentCorrect
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : "border-amber-200 bg-amber-50/70 text-amber-950"
            }`}
          >
            <p className="font-bold">
              {currentTask.taskKind === "mcq"
                ? isCurrentCorrect
                  ? "Chính xác!"
                  : `Chưa đúng — Đáp án đúng: ${currentResult.correctAnswer}`
                : "Đã ghi nhận bài làm — Đối chiếu đáp án tham khảo:"}
            </p>
            {currentTask.taskKind === "open_response" && (
              <p className="font-semibold text-slate-900 bg-white/80 rounded-lg p-2 border border-slate-200">
                {currentResult.correctAnswer}
              </p>
            )}
            <p className="leading-relaxed text-slate-700">{currentResult.explanationVi}</p>
          </div>
        )}

        {saveStatus && (
          <p className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2">
            {saveStatus}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
