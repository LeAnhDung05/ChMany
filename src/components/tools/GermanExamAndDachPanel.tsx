"use client";

import { useMemo, useState } from "react";
import {
  GERMAN_B2_IDIOMS,
  GERMAN_DACH_VARIANTS,
  GERMAN_EXAM_INSTRUCTIONS,
  GERMAN_MEDICAL_SPECIALISTS,
} from "@/lib/german/practical-a1-b2";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Zap,
} from "lucide-react";

type SubMode = "instructions" | "quiz" | "dach" | "idioms";

interface ExamQuizQuestion {
  term: string;
  correctMeaning: string;
  options: string[];
  levelCode: string;
}

function buildExamInstructionQuiz(): ExamQuizQuestion[] {
  const focus = [
    GERMAN_EXAM_INSTRUCTIONS[0], // ankreuzen
    GERMAN_EXAM_INSTRUCTIONS[14], // streichen
    GERMAN_EXAM_INSTRUCTIONS[2], // zuordnen
    GERMAN_EXAM_INSTRUCTIONS[10], // übertragen
    GERMAN_EXAM_INSTRUCTIONS[17], // begründen
  ];
  return focus.map((item, idx) => {
    const distractors = GERMAN_EXAM_INSTRUCTIONS.filter((d) => d.id !== item.id)
      .slice(idx * 2, idx * 2 + 3)
      .map((d) => d.meaningVi);
    const options = [item.meaningVi, ...distractors].sort((a, b) =>
      `${item.id}_${a}`.localeCompare(`${item.id}_${b}`)
    );
    return {
      term: item.term,
      correctMeaning: item.meaningVi,
      options,
      levelCode: item.levelCode,
    };
  });
}

export function GermanExamAndDachPanel() {
  const [subMode, setSubMode] = useState<SubMode>("instructions");
  const [levelFilter, setLevelFilter] = useState<"all" | "A1" | "A2" | "B1" | "B2">("all");
  const [dachCategory, setDachCategory] = useState<string>("all");

  // Quick 5-question exam-command quiz state
  const quizQuestions = useMemo(() => buildExamInstructionQuiz(), []);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const recordMistake = useMistakeNotebookStore((s) => s.recordMistake);

  const filteredInstructions = useMemo(() => {
    if (levelFilter === "all") return GERMAN_EXAM_INSTRUCTIONS;
    return GERMAN_EXAM_INSTRUCTIONS.filter((item) => item.levelCode === levelFilter);
  }, [levelFilter]);

  const filteredDach = useMemo(() => {
    if (dachCategory === "all") return GERMAN_DACH_VARIANTS;
    return GERMAN_DACH_VARIANTS.filter((item) => item.category === dachCategory);
  }, [dachCategory]);

  const currentQuestion = quizQuestions[quizIndex];
  const quizFinished = quizIndex >= quizQuestions.length;

  const handleQuizPick = (option: string) => {
    if (quizPicked || !currentQuestion) return;
    setQuizPicked(option);
    if (option === currentQuestion.correctMeaning) {
      setQuizScore((s) => s + 1);
    } else {
      recordMistake({
        languageCode: "de",
        prompt: `Khẩu lệnh thi Goethe (${currentQuestion.levelCode}): "${currentQuestion.term}" nghĩa là gì?`,
        correctAnswer: currentQuestion.correctMeaning,
        userWrongAnswer: option,
        source: "practice",
      });
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizPicked(null);
    setQuizScore(0);
  };

  return (
    <div className="space-y-4">
      {/* Sub-mode switcher bar */}
      <div className="rounded-3xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="de-exam-submode-instructions"
            onClick={() => setSubMode("instructions")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              subMode === "instructions"
                ? "bg-[#2F665D] text-white"
                : "bg-[#F4F1EA] dark:bg-[#2A2622] text-[#4C4840] dark:text-[#D1CBC0] hover:bg-[#E6E0D6]/70"
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>24 Khẩu lệnh Goethe A1–B2</span>
          </button>

          <button
            type="button"
            data-testid="de-exam-submode-quiz"
            onClick={() => {
              resetQuiz();
              setSubMode("quiz");
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              subMode === "quiz"
                ? "bg-[#2F665D] text-white"
                : "bg-[#F4F1EA] dark:bg-[#2A2622] text-[#4C4840] dark:text-[#D1CBC0] hover:bg-[#E6E0D6]/70"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Quiz 5 lệnh đề thi</span>
          </button>

          <button
            type="button"
            data-testid="de-exam-submode-dach"
            onClick={() => setSubMode("dach")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              subMode === "dach"
                ? "bg-[#2F665D] text-white"
                : "bg-[#F4F1EA] dark:bg-[#2A2622] text-[#4C4840] dark:text-[#D1CBC0] hover:bg-[#E6E0D6]/70"
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>Đối chiếu D-A-CH (🇩🇪🇦🇹🇨🇭)</span>
          </button>

          <button
            type="button"
            data-testid="de-exam-submode-idioms"
            onClick={() => setSubMode("idioms")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              subMode === "idioms"
                ? "bg-[#2F665D] text-white"
                : "bg-[#F4F1EA] dark:bg-[#2A2622] text-[#4C4840] dark:text-[#D1CBC0] hover:bg-[#E6E0D6]/70"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Thành ngữ B2 &amp; Bác sĩ</span>
          </button>
        </div>

        <span className="text-[11px] font-medium text-[#6F6A61] dark:text-[#A8A095] px-2">
          Tổng hợp chuẩn thực chiến CEFR A1 → B2 (Đức · Áo · Thụy Sĩ)
        </span>
      </div>

      {/* MODE 1: 24 EXAM INSTRUCTIONS */}
      {subMode === "instructions" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "A1", "A2", "B1", "B2"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
                  levelFilter === lvl
                    ? "bg-[#1F1D1A] dark:bg-[#F5F2EB] text-white dark:text-[#161412] border-[#1F1D1A]"
                    : "bg-[#FCFBF8] dark:bg-[#1F1C19] text-[#6F6A61] dark:text-[#A8A095] border-[#E6E0D6] dark:border-[#37332E]"
                }`}
              >
                {lvl === "all" ? `Tất cả (${GERMAN_EXAM_INSTRUCTIONS.length})` : lvl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredInstructions.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-[#2F665D]/10 text-[#2F665D] dark:text-[#7FD1C2] border border-[#2F665D]/20 text-[10px] font-bold">
                        Goethe {item.levelCode}
                      </Badge>
                      <span className="text-sm font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
                        {item.term}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#6D5CAE] dark:text-[#B3A4E8] mt-1">
                      {item.meaningVi}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <AudioPronounceButton text={item.term} language="de" size="sm" />
                    <QuickSaveToSrsButton
                      compact
                      languageCode="de"
                      word={item.term}
                      meaningVi={item.meaningVi}
                    />
                  </div>
                </div>
                <p className="text-xs text-[#6F6A61] dark:text-[#A8A095] leading-relaxed">
                  {item.examContextVi}
                </p>
                {item.trapWarningVi && (
                  <div className="rounded-xl bg-[#B85D38]/10 border border-[#B85D38]/25 px-3 py-2 text-[11px] font-medium text-[#8C3D1E] dark:text-[#F2A685] flex items-start gap-2">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{item.trapWarningVi}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: 5-QUESTION EXAM COMMAND QUIZ */}
      {subMode === "quiz" && (
        <div className="rounded-3xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-6 space-y-4">
          {quizFinished ? (
            <div className="text-center space-y-3 py-4">
              <CheckCircle2 className="h-10 w-10 text-[#2F665D] mx-auto" />
              <h3 className="text-xl font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
                Hoàn thành kiểm tra khẩu lệnh Goethe: {quizScore}/{quizQuestions.length}
              </h3>
              <p className="text-xs text-[#6F6A61] dark:text-[#A8A095]">
                Các khẩu lệnh bạn chọn nhầm đã tự động lưu vào Sổ Lỗi Sai để ôn lại trước ngày thi.
              </p>
              <Button
                type="button"
                onClick={resetQuiz}
                className="rounded-xl bg-[#2F665D] hover:bg-[#26524A] text-white text-xs font-bold gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Làm lại bài kiểm tra</span>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <Badge className="bg-[#6D5CAE] text-white text-[11px] font-bold">
                  Câu {quizIndex + 1} / {quizQuestions.length} · Goethe {currentQuestion.levelCode}
                </Badge>
                <span className="text-xs font-bold text-[#2F665D]">Điểm: {quizScore}</span>
              </div>

              <div className="rounded-2xl bg-[#F4F1EA] dark:bg-[#161412] p-5 text-center space-y-1">
                <p className="text-xs text-[#6F6A61] dark:text-[#A8A095]">
                  Trong đề thi Goethe, lệnh dưới đây yêu cầu bạn làm gì?
                </p>
                <p className="text-2xl font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
                  {currentQuestion.term}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQuestion.options.map((opt) => {
                  const isCorrect = opt === currentQuestion.correctMeaning;
                  const isPicked = quizPicked === opt;
                  let style =
                    "border-[#E6E0D6] dark:border-[#37332E] bg-white dark:bg-[#161412] hover:border-[#2F665D]";
                  if (quizPicked) {
                    if (isCorrect) {
                      style = "border-[#2F665D] bg-[#2F665D]/10 text-[#1F4A43] dark:text-[#8BE0D0]";
                    } else if (isPicked) {
                      style = "border-[#CC4B43] bg-[#CC4B43]/10 text-[#A8322B] dark:text-[#F49A94]";
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(quizPicked)}
                      onClick={() => handleQuizPick(opt)}
                      className={`rounded-2xl border p-3.5 text-left text-xs font-bold transition-all ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizPicked && (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={() => {
                      setQuizPicked(null);
                      setQuizIndex((i) => i + 1);
                    }}
                    className="rounded-xl bg-[#2F665D] hover:bg-[#26524A] text-white text-xs font-bold"
                  >
                    {quizIndex + 1 === quizQuestions.length ? "Xem kết quả" : "Câu tiếp theo →"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* MODE 3: D-A-CH REGIONAL VARIANTS */}
      {subMode === "dach" && (
        <div className="space-y-3" data-testid="de-dach-variants-grid">
          <div className="flex flex-wrap items-center gap-2">
            {["all", "Ẩm thực", "Đời sống", "Di chuyển & Y tế", "Thời gian & Giao tiếp"].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDachCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
                    dachCategory === cat
                      ? "bg-[#2F665D] text-white border-[#2F665D]"
                      : "bg-[#FCFBF8] dark:bg-[#1F1C19] text-[#6F6A61] dark:text-[#A8A095] border-[#E6E0D6] dark:border-[#37332E]"
                  }`}
                >
                  {cat === "all" ? `Tất cả (${GERMAN_DACH_VARIANTS.length})` : cat}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredDach.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <Badge className="bg-[#F4F1EA] dark:bg-[#2A2622] text-[#6F6A61] border border-[#E6E0D6] text-[10px]">
                      {item.category}
                    </Badge>
                    <h3 className="text-sm font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB] mt-1">
                      {item.meaningVi}
                    </h3>
                  </div>
                  <AudioPronounceButton
                    text={`${item.deTerm}, ${item.atTerm}`}
                    language="de"
                    size="sm"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-xl bg-[#F4F1EA] dark:bg-[#161412] p-2.5">
                    <div className="text-[10px] font-bold text-[#6F6A61]">🇩🇪 Đức (D)</div>
                    <div className="font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB] mt-0.5">
                      {item.deTerm}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#2F665D]/10 p-2.5">
                    <div className="text-[10px] font-bold text-[#2F665D] dark:text-[#7FD1C2]">
                      🇦🇹 Áo (A)
                    </div>
                    <div className="font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB] mt-0.5">
                      {item.atTerm}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#6D5CAE]/10 p-2.5">
                    <div className="text-[10px] font-bold text-[#6D5CAE] dark:text-[#B3A4E8]">
                      🇨🇭 Thụy Sĩ (CH)
                    </div>
                    <div className="font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB] mt-0.5">
                      {item.chTerm}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[#6F6A61] dark:text-[#A8A095]">
                  {item.usageNoteVi}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 4: B2 IDIOMS & MEDICAL SPECIALISTS */}
      {subMode === "idioms" && (
        <div className="space-y-6" data-testid="de-idioms-specialists-section">
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
              10 Thành ngữ Tiếng Đức B2 hay dùng nhất (Redewendungen)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {GERMAN_B2_IDIOMS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#2F665D] dark:text-[#7FD1C2]">
                        {item.idiom}
                      </h4>
                      <p className="text-[11px] text-[#6F6A61] dark:text-[#A8A095]">
                        Nghĩa đen: <em>{item.literalVi}</em>
                      </p>
                      <p className="text-xs font-bold text-[#1F1D1A] dark:text-[#F5F2EB] mt-0.5">
                        → {item.meaningVi}
                      </p>
                    </div>
                    <AudioPronounceButton text={item.exampleDe} language="de" size="sm" />
                  </div>
                  <div className="rounded-xl bg-[#F4F1EA]/80 dark:bg-[#161412] p-2.5 text-xs space-y-0.5">
                    <p className="font-semibold text-[#1F1D1A] dark:text-[#F5F2EB]">
                      {item.exampleDe}
                    </p>
                    <p className="text-[#6F6A61] dark:text-[#A8A095]">{item.exampleVi}</p>
                  </div>
                  <QuickSaveToSrsButton
                    compact
                    languageCode="de"
                    word={item.idiom}
                    meaningVi={item.meaningVi}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#2F665D]" />
              <h3 className="text-sm font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
                8 Bác sĩ chuyên khoa tại Đức (Welcher Facharzt ist zuständig?)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {GERMAN_MEDICAL_SPECIALISTS.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-[#E6E0D6] dark:border-[#37332E] bg-[#FCFBF8] dark:bg-[#1F1C19] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <Badge className="bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                      {doc.article}
                    </Badge>
                    <AudioPronounceButton
                      text={`${doc.article} ${doc.titleDe}`}
                      language="de"
                      size="sm"
                    />
                  </div>
                  <div className="text-sm font-extrabold text-[#1F1D1A] dark:text-[#F5F2EB]">
                    {doc.article} {doc.titleDe}
                  </div>
                  <div className="text-[11px] text-[#6F6A61]">{doc.femaleTitleDe}</div>
                  <div className="text-xs font-bold text-[#2F665D] dark:text-[#7FD1C2]">
                    {doc.meaningVi}
                  </div>
                  <p className="text-[11px] text-[#6F6A61] dark:text-[#A8A095] leading-relaxed">
                    {doc.whenToVisitVi}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
