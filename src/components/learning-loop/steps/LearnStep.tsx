"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { LanguageCode } from "@/types";
import type { GuidedLearnItem } from "@/lib/learning-loop/step-content-builder";
import { GuidedStepShell } from "../GuidedStepShell";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";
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
  const { hidePinyin, toggleHidePinyin, hydrateFromStorage } = useStudyPreferencesStore();
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  return (
    <GuidedStepShell
      stepNumber={1}
      stepTitleVi={titleVi}
      stepSubtitleVi="Nghe nhanh, thử che nghĩa để tự bật phản xạ nhớ và lưu ngay từ quan trọng vào SRS."
      estimatedMinutes={3}
      primaryLabel="Tôi đã nắm, sang bước Nghe"
      isSaving={isSaving}
      onPrimary={onComplete}
      onSkip={onSkip}
    >
      {items.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setHideMeanings((prev) => !prev);
              setRevealedIds({});
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:bg-muted"
          >
            {hideMeanings ? <Eye className="h-3.5 w-3.5 text-primary" /> : <EyeOff className="h-3.5 w-3.5 text-primary" />}
            <span>{hideMeanings ? "Hiện tất cả nghĩa" : "Che nghĩa để tự nhớ"}</span>
          </button>

          {!isGerman && (
            <button
              type="button"
              onClick={toggleHidePinyin}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              {hidePinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{hidePinyin ? "Hiện Pinyin" : "Ẩn Pinyin"}</span>
            </button>
          )}
        </div>
      )}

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
                    {item.pronunciation && (isGerman || !hidePinyin) && (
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

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                  {hideMeanings && !revealedIds[item.id] ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Chạm để xem nghĩa tiếng Việt
                    </button>
                  ) : (
                    <div className="text-xs font-bold text-primary">{item.meaningVi}</div>
                  )}

                  <QuickSaveToSrsButton
                    compact
                    languageCode={languageCode}
                    word={displayText}
                    meaningVi={item.meaningVi}
                    pronunciation={item.pronunciation}
                    article={item.article}
                  />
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
