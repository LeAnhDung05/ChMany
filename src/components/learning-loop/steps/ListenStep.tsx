"use client";

import { useEffect, useState } from "react";
import type { LanguageCode } from "@/types";
import type { GuidedListenLine } from "@/lib/learning-loop/step-content-builder";
import { GuidedStepShell } from "../GuidedStepShell";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button } from "@/components/ui/button";
import { playSpeech, prefetchSpeech, isSpeechSupported } from "@/lib/speech";
import { Volume2, CheckCircle2 } from "lucide-react";

interface ListenStepProps {
  languageCode: LanguageCode;
  chineseScript: "simplified" | "traditional";
  titleVi: string;
  lines: GuidedListenLine[];
  isSaving: boolean;
  onComplete: () => void;
  onBack: () => void;
  onSkip: () => void;
}

export function ListenStep({
  languageCode,
  chineseScript,
  titleVi,
  lines,
  isSaving,
  onComplete,
  onBack,
  onSkip,
}: ListenStepProps) {
  const isGerman = languageCode === "de";
  const [playedIds, setPlayedIds] = useState<Set<string>>(new Set());
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [confirmedManual, setConfirmedManual] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);

  const speechAvailable = isSpeechSupported();

  // Warm the first 2 listening lines in Kore/Aoede as soon as the step mounts
  useEffect(() => {
    if (!speechAvailable || lines.length === 0) return;
    const variant = !isGerman && chineseScript === "traditional" ? "taiwan" : "standard";
    const toText = (line: GuidedListenLine) =>
      !isGerman && chineseScript === "traditional" && line.traditional
        ? line.traditional
        : line.text;

    prefetchSpeech(toText(lines[0]), languageCode, { variant });
    if (lines[1]) {
      const timer = window.setTimeout(() => {
        prefetchSpeech(toText(lines[1]), languageCode, { variant });
      }, 400);
      return () => window.clearTimeout(timer);
    }
  }, [speechAvailable, lines, isGerman, chineseScript, languageCode]);

  const markPlayed = (id: string) => {
    setPlayedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handlePlayAll = () => {
    if (!speechAvailable || lines.length === 0) {
      setConfirmedManual(true);
      return;
    }

    setIsPlayingAll(true);
    const fullText = lines
      .map((l) =>
        !isGerman && chineseScript === "traditional" && l.traditional
          ? l.traditional
          : l.text
      )
      .join(". ");

    const started = playSpeech(
      fullText,
      languageCode,
      0.9,
      () => {
        setIsPlayingAll(false);
        setPlayedIds(new Set(lines.map((l) => l.id)));
      },
      {
        variant: !isGerman && chineseScript === "traditional" ? "taiwan" : "standard",
      }
    );
    if (!started) {
      setIsPlayingAll(false);
      setConfirmedManual(true);
    }
    // Mark played immediately so browser TTS callback quirks never lock the step
    setPlayedIds(new Set(lines.map((l) => l.id)));
  };

  const canProceed =
    lines.length === 0 || !speechAvailable || playedIds.size > 0 || confirmedManual;

  return (
    <GuidedStepShell
      stepNumber={2}
      stepTitleVi={titleVi}
      stepSubtitleVi="Nghe ít nhất một lượt từng câu hoặc cả đoạn, nhẩm theo nhịp đọc tự nhiên."
      estimatedMinutes={4}
      primaryLabel="Đã nghe xong, sang bước Hiểu"
      primaryDisabled={!canProceed}
      isSaving={isSaving}
      onPrimary={onComplete}
      onBack={onBack}
      onSkip={onSkip}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePlayAll}
            disabled={lines.length === 0}
            className="gap-1.5 text-xs font-semibold border-primary/30 text-primary hover:bg-indigo-50"
          >
            <Volume2 className="h-4 w-4" />
            <span>{isPlayingAll ? "Đang phát toàn đoạn..." : "Phát toàn đoạn mẫu"}</span>
          </Button>

          <button
            type="button"
            onClick={() => setShowTranslations((prev) => !prev)}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2"
          >
            {showTranslations ? "Ẩn nghĩa tiếng Việt để tập nghe" : "Hiện nghĩa tiếng Việt"}
          </button>
        </div>

        {!speechAvailable && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Trình duyệt hiện tại không hỗ trợ đọc giọng nói tự động. Bạn vẫn có thể đọc nhẩm đoạn mẫu bên dưới và tiếp tục mà không bị khóa bước.
          </div>
        )}

        {lines.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 text-center">
            Bài này không có đoạn hội thoại riêng. Bạn có thể chuyển tiếp sang bước Hiểu.
          </div>
        ) : (
          <div className="space-y-2.5">
            {lines.map((line) => {
              const displayText =
                !isGerman && chineseScript === "traditional" && line.traditional
                  ? line.traditional
                  : line.text;
              const isPlayed = playedIds.has(line.id);

              return (
                <div
                  key={line.id}
                  onClick={() => markPlayed(line.id)}
                  className={`rounded-xl border p-3.5 transition-all flex items-start justify-between gap-3 ${
                    isPlayed
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    {line.speaker && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                        {line.speaker}
                      </span>
                    )}
                    <p
                      className={`text-sm font-bold text-slate-900 leading-snug ${
                        !isGerman ? "font-chinese text-base" : ""
                      }`}
                    >
                      {displayText}
                    </p>
                    {line.pronunciation && (
                      <p className="text-xs font-mono text-slate-500">{line.pronunciation}</p>
                    )}
                    {showTranslations && line.translationVi && (
                      <p className="text-xs text-slate-600">{line.translationVi}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isPlayed && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    <AudioPronounceButton
                      text={displayText}
                      language={languageCode}
                      variant={!isGerman && chineseScript === "traditional" ? "taiwan" : "standard"}
                      showSlowToggle={true}
                      size="sm"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {speechAvailable && lines.length > 0 && playedIds.size === 0 && (
          <label className="flex items-center gap-2 text-xs text-slate-600 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmedManual}
              onChange={(e) => setConfirmedManual(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary"
            />
            <span>Tôi đang tắt loa / đã luyện đọc thành tiếng và muốn chuyển bước</span>
          </label>
        )}
      </div>
    </GuidedStepShell>
  );
}
