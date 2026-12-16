"use client";

import { useState } from "react";
import { CheckCircle2, Keyboard, Puzzle, RotateCcw, Sparkles, XCircle } from "lucide-react";
import type { LanguageCode } from "@/types";
import { SentenceReorderWidget } from "@/components/shared/SentenceReorderWidget";
import { GermanQuickKeysBar } from "@/components/shared/GermanQuickKeysBar";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SentenceBuilderExerciseBlockProps {
  blockId: string;
  lessonLanguage: LanguageCode;
  title: string;
  prompt: string;
  translationVi?: string;
  tokens: string[];
  correctAnswer: string;
  acceptedVariants?: string[];
  grammarHintVi?: string;
  explanationVi: string;
  onComplete: (passed: boolean) => void;
}

function normalizeAnswer(text: string, lang: LanguageCode): string {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[.,!?，。！？、；：“”‘’"'()（）]/g, "");
  return lang === "zh" ? cleaned.replace(/\s+/g, "") : cleaned.replace(/\s+/g, " ");
}

export function SentenceBuilderExerciseBlock({
  blockId,
  lessonLanguage,
  title,
  prompt,
  translationVi,
  tokens,
  correctAnswer,
  acceptedVariants = [],
  grammarHintVi,
  explanationVi,
  onComplete,
}: SentenceBuilderExerciseBlockProps) {
  const [stage, setStage] = useState<"build" | "type">("build");
  const [assembled, setAssembled] = useState("");
  const [buildResult, setBuildResult] = useState<"idle" | "correct" | "wrong">("idle");
  const [typedInput, setTypedInput] = useState("");
  const [typeResult, setTypeResult] = useState<"idle" | "correct" | "wrong">("idle");

  const validTargets = [correctAnswer, ...acceptedVariants].map((v) =>
    normalizeAnswer(v, lessonLanguage)
  );

  const checkSubmission = (raw: string, mode: "build" | "type") => {
    const normalized = normalizeAnswer(raw, lessonLanguage);
    const isCorrect = validTargets.includes(normalized);
    if (mode === "build") {
      setBuildResult(isCorrect ? "correct" : "wrong");
    } else {
      setTypeResult(isCorrect ? "correct" : "wrong");
    }
    if (isCorrect) {
      onComplete(true);
    } else {
      const notebook = useMistakeNotebookStore.getState();
      notebook.hydrateFromStorage();
      notebook.recordMistake({
        languageCode: lessonLanguage,
        prompt: `${title}: ${prompt}`,
        correctAnswer,
        userWrongAnswer: raw.trim() || "(bỏ trống)",
        explanationVi,
        source: "lesson_drill",
      });
    }
  };

  return (
    <Card className="border-primary/20 bg-card overflow-hidden">
      <CardHeader className="p-5 sm:p-6 pb-3.5 bg-gradient-to-r from-[#F4F0FF] via-card to-[#FDF2F8] dark:from-[#231D42] dark:via-card dark:to-[#29182D] border-b border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="space-y-0.5">
          <CardTitle className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent text-primary">
              <Puzzle className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{title}</span>
          </CardTitle>
          {grammarHintVi && (
            <p className="text-xs text-muted-foreground">{grammarHintVi}</p>
          )}
        </div>

        {/* 2-Stage Switcher: Build -> Independent Typing */}
        <div className="inline-flex items-center rounded-full border border-border bg-card p-0.5 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            aria-pressed={stage === "build"}
            onClick={() => setStage("build")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
              stage === "build"
                ? "chmany-violet-gradient text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Puzzle className="h-3 w-3" aria-hidden="true" />
            <span>1. Ghép từ</span>
          </button>
          <button
            type="button"
            aria-pressed={stage === "type"}
            onClick={() => setStage("type")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
              stage === "type"
                ? "chmany-violet-gradient text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Keyboard className="h-3 w-3" aria-hidden="true" />
            <span>2. Tự gõ câu</span>
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="rounded-2xl border border-border/80 bg-muted/45 p-3.5 space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Nhiệm vụ tạo câu
          </p>
          <p className="text-sm font-extrabold text-foreground">{prompt}</p>
          {translationVi && (
            <p className="text-xs text-muted-foreground">Ý nghĩa mục tiêu: {translationVi}</p>
          )}
        </div>

        {stage === "build" ? (
          <div className="space-y-3">
            <SentenceReorderWidget
              questionId={blockId}
              tokens={tokens}
              value={assembled}
              languageCode={lessonLanguage}
              onChange={(val) => {
                setAssembled(val);
                if (buildResult !== "idle") setBuildResult("idle");
              }}
              onSubmit={(val) => checkSubmission(val, "build")}
              submitLabel="Kiểm tra trật tự câu"
              feedback={
                buildResult === "idle"
                  ? null
                  : {
                      isCorrect: buildResult === "correct",
                      canonicalAnswer: correctAnswer,
                      acceptedVariants,
                      explanationVi,
                    }
              }
            />

            {buildResult === "correct" && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/25 bg-accent/60 px-4 py-3 text-xs">
                <div className="flex items-center gap-2 font-bold text-primary">
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Tuyệt vời! Nâng độ khó: thử tự gõ lại câu này không cần mảnh ghép?</span>
                </div>
                <div className="flex items-center gap-2">
                  <AudioPronounceButton
                    text={correctAnswer}
                    language={lessonLanguage}
                    size="xs"
                    showVoiceSettings={false}
                    label="Nghe câu chuẩn"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setStage("type")}
                    className="h-8 text-xs font-bold"
                  >
                    Thử tự gõ ngay →
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2">
              <label
                htmlFor={`type-recall-${blockId}`}
                className="text-xs font-bold text-foreground block"
              >
                Tự nhập câu bằng {lessonLanguage === "de" ? "tiếng Đức" : "tiếng Trung"} (không nhìn mảnh ghép):
              </label>
              <input
                id={`type-recall-${blockId}`}
                type="text"
                value={typedInput}
                onChange={(e) => {
                  setTypedInput(e.target.value);
                  if (typeResult !== "idle") setTypeResult("idle");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && typedInput.trim()) {
                    e.preventDefault();
                    checkSubmission(typedInput, "type");
                  }
                }}
                placeholder={
                  lessonLanguage === "de"
                    ? "Ví dụ: Heute lerne ich Deutsch."
                    : "Ví dụ: 你叫什么名字？"
                }
                className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              />
              {lessonLanguage === "de" && (
                <GermanQuickKeysBar
                  onInsertChar={(char) => setTypedInput((prev) => `${prev}${char}`)}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                disabled={!typedInput.trim()}
                onClick={() => checkSubmission(typedInput, "type")}
                className="h-9 px-4 text-xs font-bold"
              >
                Kiểm tra câu tự gõ
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setTypedInput("");
                  setTypeResult("idle");
                }}
                className="h-9 text-xs gap-1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Xóa nhập lại</span>
              </Button>
              {typeResult !== "idle" && (
                <Badge variant={typeResult === "correct" ? "success" : "destructive"}>
                  {typeResult === "correct" ? "Độc lập tạo câu chuẩn!" : "Chưa khớp hoàn toàn"}
                </Badge>
              )}
            </div>

            {typeResult !== "idle" && (
              <div
                role="status"
                className={`rounded-2xl border p-4 text-xs space-y-1.5 ${
                  typeResult === "correct"
                    ? "border-emerald-200 bg-emerald-50/75 text-emerald-950 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-200"
                    : "border-rose-200 bg-rose-50/75 text-rose-950 dark:border-rose-800/50 dark:bg-rose-950/30 dark:text-rose-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-extrabold">
                    {typeResult === "correct" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600" />
                    )}
                    <span>Đáp án chuẩn: {correctAnswer}</span>
                  </span>
                  <AudioPronounceButton
                    text={correctAnswer}
                    language={lessonLanguage}
                    size="xs"
                    showVoiceSettings={false}
                  />
                </div>
                <p className="leading-relaxed opacity-90">{explanationVi}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
