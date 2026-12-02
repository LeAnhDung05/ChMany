"use client";

import type { LanguageCode } from "@/types";
import type { GuidedLearnItem } from "@/lib/learning-loop/step-content-builder";
import { GuidedStepShell } from "../GuidedStepShell";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Badge } from "@/components/ui/badge";

interface LearnStepProps {
  languageCode: LanguageCode;
  chineseScript: "simplified" | "traditional";
  titleVi: string;
  items: GuidedLearnItem[];
  isSaving: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export function LearnStep({
  languageCode,
  chineseScript,
  titleVi,
  items,
  isSaving,
  onComplete,
  onSkip,
}: LearnStepProps) {
  const isGerman = languageCode === "de";

  return (
    <GuidedStepShell
      stepNumber={1}
      stepTitleVi={titleVi}
      stepSubtitleVi="Xem nhanh nghĩa tiếng Việt, cách phát âm và 1 ví dụ ngắn cho từng mục."
      estimatedMinutes={4}
      primaryLabel="Tôi đã xem, sang bước Nghe"
      isSaving={isSaving}
      onPrimary={onComplete}
      onSkip={onSkip}
    >
      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 text-center">
          Bài học này chưa có khối từ vựng tách riêng. Bạn có thể chuyển sang bước Nghe để tiếp tục phiên học.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {items.map((item) => {
            const displayText =
              !isGerman && chineseScript === "traditional" && item.traditional
                ? item.traditional
                : item.text;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {isGerman && item.article && (
                        <Badge
                          variant="outline"
                          className="text-[10px] font-bold uppercase border-amber-300 bg-amber-50 text-amber-800"
                        >
                          {item.article}
                        </Badge>
                      )}
                      <span
                        className={`text-base font-extrabold text-slate-900 ${
                          !isGerman ? "font-chinese text-lg" : ""
                        }`}
                      >
                        {displayText}
                      </span>
                    </div>
                    {!isGerman &&
                      item.traditional &&
                      item.traditional !== item.text && (
                        <div className="text-[11px] text-slate-400">
                          {chineseScript === "traditional"
                            ? `Giản thể: ${item.text}`
                            : `Phồn thể: ${item.traditional}`}
                        </div>
                      )}
                    {item.pronunciation && (
                      <div className="text-xs font-mono text-slate-500">
                        {item.pronunciation}
                      </div>
                    )}
                  </div>

                  <AudioPronounceButton
                    text={displayText}
                    language={languageCode}
                    variant={!isGerman && chineseScript === "traditional" ? "taiwan" : "standard"}
                    size="sm"
                  />
                </div>

                <div className="text-xs font-bold text-primary pt-1 border-t border-slate-100">
                  {item.meaningVi}
                </div>

                {isGerman && item.plural && (
                  <div className="text-[11px] text-slate-600">
                    Số nhiều: <strong className="text-slate-800">{item.plural}</strong>
                  </div>
                )}

                {item.example && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                    VD: {item.example}
                  </p>
                )}

                {item.noteVi && (
                  <p className="text-[11px] text-slate-500 italic">{item.noteVi}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </GuidedStepShell>
  );
}
