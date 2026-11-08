"use client";

import { useEffect, useState, useRef } from "react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { QuestionBankItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { playSpeech, stopSpeech } from "@/lib/speech";
import {
  Headphones,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

export default function ListeningPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showTranscript, setShowTranscript] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      setQuestions([]);
      try {
        const allQ = await repository.getQuestions({
          language: activeLanguage,
          skill: "listening",
        });
        if (!isCurrent) return;
        setQuestions(allQ);
        setCurrentIndex(0);
        setSelectedAnswers({});
        setIsSubmitted(false);
        setShowTranscript(false);
        setPlayCount(0);
        stopSpeech();
        setIsPlaying(false);
      } catch {
        if (!isCurrent) return;
        setQuestions([]);
        setLoadError("Không thể tải bài tập nghe. Vui lòng thử tải lại trang.");
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    void load();
    return () => {
      isCurrent = false;
      stopSpeech();
    };
  }, [activeLanguage]);

  const activeQuestion = questions[currentIndex] || questions[0];

  const handleTogglePlay = () => {
    if (!activeQuestion?.passageText) return;

    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      setPlayCount((prev) => prev + 1);
      playSpeech(activeQuestion.passageText, activeLanguage, playbackSpeed, () => {
        setIsPlaying(false);
      });
    }
  };

  const handleChangeSpeed = (newSpeed: number) => {
    setPlaybackSpeed(newSpeed);
    if (isPlaying && activeQuestion?.passageText) {
      playSpeech(activeQuestion.passageText, activeLanguage, newSpeed, () => {
        setIsPlaying(false);
      });
    }
  };

  const handleSelectOption = (opt: string) => {
    if (isSubmitted || !activeQuestion) return;
    setSelectedAnswers({ ...selectedAnswers, [activeQuestion.id]: opt });
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  const handleNextQuestion = () => {
    stopSpeech();
    setIsPlaying(false);
    setIsSubmitted(false);
    setShowTranscript(false);
    setPlayCount(0);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Luyện Nghe Tiếng Đức (Hören)" : "Luyện Nghe Tiếng Trung (听力)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Luyện nghe giọng bản xứ với các thông báo nhà ga, đối thoại đời sống và phỏng vấn thực tế.
          </p>
        </div>

        {/* Language switch */}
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

      {/* Question Selector Bar */}
      {questions.length > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <span>Bài nghe {currentIndex + 1} / {questions.length}</span>
            {activeQuestion?.levelCode && (
              <Badge variant="outline" className="text-[10px] ml-1">
                {activeQuestion.levelCode}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => {
                  setCurrentIndex(idx);
                  setIsSubmitted(false);
                  setShowTranscript(false);
                  setPlayCount(0);
                  stopSpeech();
                  setIsPlaying(false);
                }}
                className={`h-7 w-7 rounded-lg text-xs font-bold transition-all ${
                  currentIndex === idx
                    ? "bg-primary text-white shadow-xs"
                    : selectedAnswers[q.id]
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                title={`Bài ${idx + 1}: ${q.levelCode}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeQuestion ? (
        <div className="space-y-6">
          {/* Custom Audio Player Console */}
          <Card className="border-indigo-100 bg-gradient-to-r from-indigo-50/60 to-white shadow-xs">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleTogglePlay}
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-md hover:bg-primary/90 transition-all"
                  >
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
                  </button>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900">
                      {activeLanguage === "de" ? "Đoạn ghi âm: Thông báo nhà ga xe lửa" : "Đoạn ghi âm: Hội thoại mua sắm đời sống"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Đã nghe: <span className="font-bold text-primary">{playCount}</span> lần • Định dạng: Audio MP3 Chuẩn
                    </p>
                  </div>
                </div>

                {/* Playback speed controls (0.75x, 1.0x, 1.25x, 1.5x) */}
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
                  <span className="text-[11px] text-slate-400 px-1">Tốc độ:</span>
                  {[0.75, 1.0, 1.25, 1.5].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => handleChangeSpeed(speed)}
                      className={`px-2 py-1 rounded-lg transition-all ${
                        playbackSpeed === speed
                          ? "bg-white text-primary shadow-xs font-bold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress visualizer */}
              <div className="mt-4 flex items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full bg-primary transition-all duration-300 ${isPlaying ? "w-2/3 animate-pulse" : "w-1/3"}`}
                  />
                </div>
                <span className="text-[11px] font-mono text-slate-400">00:45 / 01:30</span>
              </div>

              {/* Transcript Toggle */}
              <div className="mt-4 flex items-center justify-between border-t border-indigo-100/60 pt-3">
                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-primary font-medium"
                >
                  {showTranscript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showTranscript ? "Ẩn lời thoại (Transcript)" : "Xem lời thoại (Transcript)"}</span>
                </button>

                <span className="text-[11px] text-slate-400">
                  Lưu ý: Trong kỳ thi thật, lời thoại sẽ bị khóa hoàn toàn.
                </span>
              </div>

              {showTranscript && (
                <div className="mt-3 rounded-xl bg-white p-4 border border-indigo-100 text-xs text-slate-700 leading-relaxed font-sans animate-in fade-in">
                  <span className="font-bold text-primary block mb-1">Lời thoại chi tiết:</span>
                  {activeQuestion.passageText}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Question & Options */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="p-6 pb-2">
              <Badge variant="outline" className="w-fit text-[10px] mb-1">
                Câu hỏi nghe hiểu
              </Badge>
              <CardTitle className="text-base font-bold text-slate-900">
                {activeQuestion.promptVi}
              </CardTitle>
            </CardHeader>

            <CardContent className="p-6 pt-2 space-y-3">
              <div className="space-y-2">
                {activeQuestion.options?.map((opt: string) => {
                  const isSelected = selectedAnswers[activeQuestion.id] === opt;
                  const isCorrect = isSubmitted && opt === activeQuestion.correctAnswer;
                  const isWrong = isSubmitted && isSelected && !isCorrect;

                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelectOption(opt)}
                      disabled={isSubmitted}
                      className={`w-full rounded-xl border p-4 text-left text-xs font-medium transition-all flex items-center justify-between ${
                        isCorrect
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold"
                          : isWrong
                          ? "border-red-500 bg-red-50 text-red-900"
                          : isSelected
                          ? "border-primary bg-primary text-white font-semibold shadow-xs"
                          : "border-slate-200 bg-white hover:bg-slate-50 text-slate-800"
                      }`}
                    >
                      <span>{opt}</span>
                      {isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                {!isSubmitted ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={!selectedAnswers[activeQuestion.id]}
                    className="text-xs font-semibold"
                  >
                    Kiểm tra đáp án
                  </Button>
                ) : (
                  <div className="space-y-4 w-full animate-in fade-in">
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs">
                      <span className="font-bold text-slate-900 block mb-1">Giải thích đáp án:</span>
                      <p className="text-slate-600">{activeQuestion.explanationVi}</p>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        onClick={handleNextQuestion}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <span>Bài tập nghe kế tiếp</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="py-12 text-center text-sm text-slate-500" role={isLoading ? "status" : loadError ? "alert" : "status"}>
          {isLoading ? "Đang tải bài tập nghe..." : loadError || "Chưa có bài tập nghe nào cho ngôn ngữ này."}
        </div>
      )}
    </div>
  );
}

