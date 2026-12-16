"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import type { LanguageCode } from "@/types";
import type {
  GrammarCommonMistake,
  InteractiveGrammarVariant,
} from "@/lib/lessons/lesson-player-selectors";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { cn } from "@/lib/utils";

interface InteractiveGrammarLabProps {
  lessonLanguage: LanguageCode;
  variants: InteractiveGrammarVariant[];
  commonMistakes?: GrammarCommonMistake[];
}

const SLOT_STYLES: Record<string, string> = {
  verb: "border-primary bg-accent text-primary ring-2 ring-primary/20",
  subject:
    "border-blue-200 bg-blue-50/80 text-blue-900 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-200",
  time: "border-amber-200 bg-amber-50/85 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200",
  object:
    "border-emerald-200 bg-emerald-50/80 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200",
  particle:
    "border-rose-200 bg-rose-50/80 text-rose-900 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200",
};

export function InteractiveGrammarLab({
  lessonLanguage,
  variants,
  commonMistakes = [],
}: InteractiveGrammarLabProps) {
  const [activeId, setActiveId] = useState(variants[0]?.id ?? "");
  const isChinese = lessonLanguage === "zh";

  const activeVariant = variants.find((v) => v.id === activeId) ?? variants[0];
  if (!activeVariant) return null;

  const fullSentence = activeVariant.slots
    .map((s) => s.text)
    .join(isChinese ? "" : " ")
    .replace(/\s+([.,!?])/g, "$1");

  return (
    <div className="space-y-4">
      {/* Interactive Visual Word-Order / Pattern Lab */}
      <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-[#F7F4FF] via-card to-[#F2EEFF] dark:from-[#231D42] dark:via-card dark:to-[#1C1833] p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Grammar Lab tương tác — Chạm để biến đổi câu</span>
          </span>
          <AudioPronounceButton
            text={fullSentence}
            language={lessonLanguage}
            size="xs"
            showVoiceSettings={false}
            label="Nghe câu này"
          />
        </div>

        {/* Mode Switcher Pills */}
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Các biến thể cấu trúc ngữ pháp"
        >
          {variants.map((variant) => {
            const active = variant.id === activeVariant.id;
            return (
              <button
                key={variant.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(variant.id)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  active
                    ? "chmany-violet-gradient text-white shadow-sm"
                    : "border border-border bg-card text-muted-foreground hover:border-primary/35 hover:text-primary"
                )}
              >
                {variant.labelVi}
              </button>
            );
          })}
        </div>

        {/* Visual Grammatical Slot Cards */}
        <div className="flex flex-wrap items-stretch gap-2 pt-1">
          {activeVariant.slots.map((slot, idx) => (
            <div
              key={`${activeVariant.id}_${idx}`}
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl border px-3.5 py-2.5 text-center transition-all",
                SLOT_STYLES[slot.highlight ?? "object"] ??
                  "border-border bg-card text-foreground"
              )}
            >
              <span
                lang={lessonLanguage}
                className={cn(
                  "font-extrabold leading-tight",
                  isChinese ? "text-lg font-chinese" : "text-base"
                )}
              >
                {slot.text}
              </span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-wide opacity-80">
                {slot.roleVi}
              </span>
            </div>
          ))}
        </div>

        {/* Meaning & Core Rule Explanation */}
        <div className="rounded-xl border border-border/80 bg-card/90 px-3.5 py-2.5 space-y-1 text-xs">
          <p className="font-bold text-foreground">
            Nghĩa: <span className="font-semibold text-primary">{activeVariant.translationVi}</span>
          </p>
          <p className="text-muted-foreground leading-relaxed">{activeVariant.noteVi}</p>
        </div>
      </div>

      {/* Common Mistakes of Vietnamese Learners */}
      {commonMistakes.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span>Lỗi người Việt hay mắc phải &amp; Cách sửa ngay</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {commonMistakes.map((mistake, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border/90 bg-muted/40 p-3.5 space-y-2 text-xs"
              >
                {mistake.tag && (
                  <span className="inline-block rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                    {mistake.tag}
                  </span>
                )}
                <div className="space-y-1">
                  <div className="flex items-start gap-1.5 text-rose-700 dark:text-rose-300">
                    <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span
                      lang={lessonLanguage}
                      className={cn("line-through font-medium", isChinese && "font-chinese")}
                    >
                      {mistake.wrong}
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span
                      lang={lessonLanguage}
                      className={cn("font-extrabold", isChinese && "font-chinese")}
                    >
                      {mistake.right}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed border-t border-border/70 pt-1.5">
                  {mistake.explanationVi}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
