"use client";

import { useState } from "react";
import { Gauge, Mic, Volume2 } from "lucide-react";
import type { LanguageCode } from "@/types";
import type { PronunciationLabItem } from "@/lib/lessons/lesson-player-selectors";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface PronunciationLabBlockProps {
  title: string;
  subtitleVi?: string;
  lessonLanguage: LanguageCode;
  items: PronunciationLabItem[];
}

export function PronunciationLabBlock({
  title,
  subtitleVi,
  lessonLanguage,
  items,
}: PronunciationLabBlockProps) {
  const [speed, setSpeed] = useState<0.75 | 1.0>(0.75);
  const [practicedIdx, setPracticedIdx] = useState<Record<number, boolean>>({});
  const isChinese = lessonLanguage === "zh";

  return (
    <Card className="border-primary/20 bg-card overflow-hidden">
      <CardHeader className="p-5 sm:p-6 pb-3.5 bg-gradient-to-r from-[#F5F1FF] via-card to-[#EEF5FF] dark:from-[#231D42] dark:via-card dark:to-[#18223A] border-b border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <CardTitle className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent text-primary">
              <Mic className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{title}</span>
          </CardTitle>
          {subtitleVi && (
            <p className="text-xs text-muted-foreground leading-relaxed">{subtitleVi}</p>
          )}
        </div>

        {/* Slow vs Natural Playback Speed Switch */}
        <div
          className="inline-flex items-center rounded-full border border-border bg-card p-0.5 self-start sm:self-auto shrink-0"
          role="group"
          aria-label="Chọn tốc độ nghe luyện phát âm"
        >
          <button
            type="button"
            aria-pressed={speed === 0.75}
            onClick={() => setSpeed(0.75)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-all",
              speed === 0.75
                ? "chmany-violet-gradient text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Gauge className="h-3 w-3" aria-hidden="true" />
            <span>0.75x Chậm</span>
          </button>
          <button
            type="button"
            aria-pressed={speed === 1.0}
            onClick={() => setSpeed(1.0)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-all",
              speed === 1.0
                ? "chmany-violet-gradient text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Volume2 className="h-3 w-3" aria-hidden="true" />
            <span>1.0x Tự nhiên</span>
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={cn(
                "rounded-2xl border p-4 space-y-3 transition-all",
                practicedIdx[idx]
                  ? "border-emerald-300/80 bg-emerald-50/35 dark:border-emerald-800/50 dark:bg-emerald-950/20"
                  : "border-border/90 bg-muted/35"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold text-primary">
                    {item.difficultyTag}
                  </span>
                  <h4 className="mt-1.5 text-sm font-extrabold text-foreground">
                    {item.soundLabel}
                  </h4>
                  <p className="text-xs font-mono font-bold text-primary">{item.ipaOrTone}</p>
                </div>
                {practicedIdx[idx] && (
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    Đã luyện
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">{item.tipVi}</p>

              {/* Audio Practice Words */}
              <div className="space-y-1.5">
                {item.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-card px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          lang={lessonLanguage}
                          className={cn(
                            "font-extrabold text-foreground",
                            isChinese ? "text-base font-chinese" : "text-xs sm:text-sm"
                          )}
                        >
                          {ex.text}
                        </span>
                        {ex.traditional && ex.traditional !== ex.text && (
                          <span className="text-xs text-muted-foreground font-chinese">
                            ({ex.traditional})
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-primary">
                          {ex.pronunciation}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">{ex.meaningVi}</p>
                    </div>
                    <AudioPronounceButton
                      text={ex.text}
                      language={lessonLanguage}
                      rate={speed}
                      size="xs"
                      showVoiceSettings={false}
                      onPlayed={() => setPracticedIdx((prev) => ({ ...prev, [idx]: true }))}
                    />
                  </div>
                ))}
              </div>

              {/* Minimal Pair Contrast */}
              {item.contrastPair && (
                <div className="rounded-xl border border-primary/15 bg-accent/55 p-2.5 space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                    So sánh cặp âm dễ nhầm (Nghe đối chiếu)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center justify-between gap-1 rounded-lg bg-card px-2.5 py-1.5 border border-border/70">
                      <div className="min-w-0">
                        <p
                          lang={lessonLanguage}
                          className={cn("text-xs font-extrabold text-foreground truncate", isChinese && "font-chinese")}
                        >
                          {item.contrastPair.left}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {item.contrastPair.leftInfo}
                        </p>
                      </div>
                      <AudioPronounceButton
                        text={item.contrastPair.left}
                        language={lessonLanguage}
                        rate={speed}
                        size="xs"
                        showVoiceSettings={false}
                        onPlayed={() => setPracticedIdx((prev) => ({ ...prev, [idx]: true }))}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 rounded-lg bg-card px-2.5 py-1.5 border border-border/70">
                      <div className="min-w-0">
                        <p
                          lang={lessonLanguage}
                          className={cn("text-xs font-extrabold text-foreground truncate", isChinese && "font-chinese")}
                        >
                          {item.contrastPair.right}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {item.contrastPair.rightInfo}
                        </p>
                      </div>
                      <AudioPronounceButton
                        text={item.contrastPair.right}
                        language={lessonLanguage}
                        rate={speed}
                        size="xs"
                        showVoiceSettings={false}
                        onPlayed={() => setPracticedIdx((prev) => ({ ...prev, [idx]: true }))}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
