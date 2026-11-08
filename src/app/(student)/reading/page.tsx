"use client";

import { useEffect, useState } from "react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { QuestionBankItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BookOpen,
  ZoomIn,
  ZoomOut,
  Bookmark,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Volume2,
  ArrowRight,
} from "lucide-react";
import { playSpeech, stopSpeech } from "@/lib/speech";

export default function ReadingPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg">("base");
  const [isReadingAudio, setIsReadingAudio] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      setQuestions([]);
      try {
        const allQ = await repository.getQuestions({
          language: activeLanguage,
          skill: "reading",
        });
        if (!isCurrent) return;
        setQuestions(allQ);
        setCurrentIndex(0);
        setSelectedAnswers({});
        setIsSubmitted(false);
        stopSpeech();
        setIsReadingAudio(false);
      } catch {
        if (!isCurrent) return;
        setLoadError("Không thể tải bài tập đọc hiểu. Vui lòng thử tải lại trang.");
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

  const handleSelect = (opt: string) => {
    if (isSubmitted || !activeQuestion) return;
    setSelectedAnswers({ ...selectedAnswers, [activeQuestion.id]: opt });
  };

  const handleNext = () => {
    stopSpeech();
    setIsReadingAudio(false);
    setIsSubmitted(false);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const toggleReadAloud = () => {
    if (isReadingAudio) {
      stopSpeech();
      setIsReadingAudio(false);
    } else {
      setIsReadingAudio(true);
      playSpeech(passage, activeLanguage, 1.0, () => {
        setIsReadingAudio(false);
      });
    }
  };

  const passage =
    activeQuestion?.passageText ||
    (activeLanguage === "de"
      ? "Guten Tag! Ich bin Anna Becker. Ich wohne in Berlin und arbeite als Lehrerin an einer Sprachschule. Am Wochenende trinke ich gerne Kaffee im Café am Alexanderplatz und lese deutsche Zeitungen."
      : "我叫张伟，是北京大学的一名留学生。我每天早上八点去教室上课，下午在图书馆看书和学习中文。星期天我和朋友们一起去长城旅游。");

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Luyện Đọc Hiểu Tiếng Đức (Lesen)" : "Luyện Đọc Hiểu Tiếng Trung (阅读)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Luyện đọc các đoạn văn bản đời sống, email công việc, thông báo ngắn và bài viết học thuật.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Text Zoom */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 text-xs">
            <button
              onClick={() => setFontSize("sm")}
              className={`p-1.5 rounded ${fontSize === "sm" ? "bg-slate-200" : "hover:bg-slate-100"}`}
              title="Cỡ chữ nhỏ"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => setFontSize("base")}
              className={`p-1.5 rounded ${fontSize === "base" ? "bg-slate-200" : "hover:bg-slate-100"}`}
              title="Cỡ chữ vừa"
            >
              A
            </button>
            <button
              onClick={() => setFontSize("lg")}
              className={`p-1.5 rounded ${fontSize === "lg" ? "bg-slate-200" : "hover:bg-slate-100"}`}
              title="Cỡ chữ to"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          {/* Bookmark */}
          <Button
            variant="outline"
            size="sm"
            disabled
            className="gap-1.5 text-xs"
            title="Lưu bài đọc chưa khả dụng vì chưa có lưu trữ bền vững."
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>Lưu bài chưa khả dụng</span>
          </Button>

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
      </div>

      {/* Question Selector Bar */}
      {questions.length > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <span>Bài đọc {currentIndex + 1} / {questions.length}</span>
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
                  stopSpeech();
                  setIsReadingAudio(false);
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* LEFT: PASSAGE PANEL */}
          <Card className="border-slate-200 shadow-2xs sticky top-20">
            <CardHeader className="bg-slate-50/70 py-3.5 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-bold text-slate-800">
                  Đoạn văn bản đọc hiểu
                </CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleReadAloud}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    isReadingAudio
                      ? "bg-primary text-white animate-pulse"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                  title="Nghe máy đọc mẫu đoạn văn"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{isReadingAudio ? "Đang đọc..." : "Đọc mẫu"}</span>
                </button>
                <Badge variant="outline" className="text-[10px]">
                  {activeQuestion.levelCode}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <p
                className={`leading-relaxed text-slate-800 font-sans ${
                  fontSize === "sm" ? "text-xs" : fontSize === "base" ? "text-sm" : "text-base leading-loose"
                }`}
              >
                {passage}
              </p>
            </CardContent>
          </Card>

          {/* RIGHT: QUESTION & COMPREHENSION PANEL */}
          <div className="space-y-6">
            <Card className="border-slate-200 shadow-2xs">
              <CardHeader className="p-6 pb-2">
                <Badge variant="outline" className="w-fit text-[10px] mb-1">
                  Câu hỏi kiểm tra đọc hiểu
                </Badge>
                <CardTitle className="text-base font-bold text-slate-900 leading-snug">
                  {activeQuestion.promptVi}
                </CardTitle>
              </CardHeader>

              <CardContent className="p-6 pt-3 space-y-3">
                <div className="space-y-2">
                  {activeQuestion.options?.map((opt: string) => {
                    const isSelected = selectedAnswers[activeQuestion.id] === opt;
                    const isCorrect = isSubmitted && opt === activeQuestion.correctAnswer;
                    const isWrong = isSubmitted && isSelected && !isCorrect;

                    return (
                      <button
                        key={opt}
                        onClick={() => handleSelect(opt)}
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

                <div className="pt-4 border-t border-slate-100">
                  {!isSubmitted ? (
                    <Button
                      onClick={() => setIsSubmitted(true)}
                      disabled={!selectedAnswers[activeQuestion.id]}
                      className="text-xs font-semibold"
                    >
                      Kiểm tra đáp án
                    </Button>
                  ) : (
                    <div className="space-y-4 animate-in fade-in">
                      <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs space-y-1">
                        <span className="font-bold text-slate-900 block">Lời giải thích chi tiết:</span>
                        <p className="text-slate-600 leading-relaxed">{activeQuestion.explanationVi}</p>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          onClick={handleNext}
                          className="gap-1.5 text-xs font-semibold"
                        >
                          <span>Bài đọc kế tiếp</span>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-sm text-slate-500" role={isLoading ? "status" : loadError ? "alert" : "status"}>
          {isLoading ? "Đang tải bài tập đọc hiểu..." : loadError || "Chưa có bài tập đọc hiểu cho ngôn ngữ này."}
        </div>
      )}
    </div>
  );
}

