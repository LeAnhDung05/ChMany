"use client";

import { useEffect, useMemo, useState } from "react";
import type { LanguageCode } from "@/types";
import type { GuidedListenLine } from "@/lib/learning-loop/step-content-builder";
import { GuidedStepShell } from "../GuidedStepShell";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { Button } from "@/components/ui/button";
import {
  assignDialogueLineVoices,
  playDialogueSpeech,
  prefetchDialogueSpeech,
  isSpeechSupported,
} from "@/lib/speech";
import { Volume2, CheckCircle2, Eye, EyeOff, Headphones, AlertTriangle, Gauge } from "lucide-react";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";

interface ListenStepProps {
  minutes: number;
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
  minutes,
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
  const { hidePinyin, toggleHidePinyin, hydrateFromStorage } = useStudyPreferencesStore();
  const [playedIds, setPlayedIds] = useState<Set<string>>(new Set());
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [confirmedManual, setConfirmedManual] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [blindTranscript, setBlindTranscript] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [ttsErrorVi, setTtsErrorVi] = useState<string | null>(null);
  const [revealedLineIds, setRevealedLineIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const speechAvailable = isSpeechSupported();
  const variant = !isGerman && chineseScript === "traditional" ? "taiwan" : "standard";

  const dialogueTurns = useMemo(
    () =>
      lines.map((line) => ({
        speaker: line.speaker,
        text:
          !isGerman && chineseScript === "traditional" && line.traditional
            ? line.traditional
            : line.text,
      })),
    [lines, isGerman, chineseScript]
  );

  const assignedTurns = useMemo(
    () => assignDialogueLineVoices(dialogueTurns, languageCode),
    [dialogueTurns, languageCode]
  );

  // Warm cached CDN audio for Kore/Aoede lines without consuming Gemini synthesis quota
  useEffect(() => {
    if (!speechAvailable || dialogueTurns.length === 0) return;
    prefetchDialogueSpeech(dialogueTurns, languageCode, { variant });
  }, [speechAvailable, dialogueTurns, languageCode, variant]);

  const markPlayed = (id: string) => {
    setPlayedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handlePlayAll = () => {
    setTtsErrorVi(null);
    if (!speechAvailable || dialogueTurns.length === 0) {
      setTtsErrorVi(
        "Trình duyệt hiện chưa hỗ trợ phát âm tự động. Bạn có thể đọc trực tiếp câu mẫu kèm phiên âm bên dưới để tiếp tục."
      );
      return;
    }

    setIsPlayingAll(true);
    const playbackRate = slowMode ? 0.72 : 0.92;
    const started = playDialogueSpeech(
      dialogueTurns,
      languageCode,
      playbackRate,
      () => {
        setIsPlayingAll(false);
      },
      {
        variant,
        onEnd: () => setPlayedIds(new Set(lines.map((l) => l.id))),
        onError: () =>
          setTtsErrorVi(
            "Giọng Kore/Aoede tạm thời bận. Bạn có thể bấm thử lại sau vài giây hoặc đọc câu mẫu bên dưới."
          ),
      }
    );
    if (!started) {
      setIsPlayingAll(false);
      setTtsErrorVi(
        "Chưa thể phát âm thanh lúc này. Bạn có thể bấm thử lại hoặc đọc câu mẫu trực tiếp để không gián đoạn phiên học."
      );
      return;
    }
  };

  const canProceed =
    lines.length === 0 || playedIds.size > 0 || confirmedManual;

  return (
    <GuidedStepShell
      stepNumber={2}
      stepTitleVi={titleVi}
      stepSubtitleVi="Nghe ít nhất một câu rồi thử nói theo. Nếu không nghe được, bạn có thể tự đọc."
      estimatedMinutes={minutes}
      primaryLabel={confirmedManual ? "Đã đọc, sang bước Hiểu" : "Đã nghe xong, sang bước Hiểu"}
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="listen-slow-toggle"
              onClick={() => setSlowMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                slowMode
                  ? "border-primary bg-accent text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{slowMode ? "Nghe chậm 0.75x (Đang bật)" : "Nghe chậm 0.75x"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBlindTranscript((prev) => !prev);
                setRevealedLineIds({});
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                blindTranscript
                  ? "border-primary bg-accent text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <Headphones className="h-3.5 w-3.5" />
              <span>{blindTranscript ? "Đang bật Nghe mù (ẩn chữ)" : "Bật chế độ Nghe mù"}</span>
            </button>

            {!isGerman && (
              <button
                type="button"
                onClick={toggleHidePinyin}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {hidePinyin ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                <span>{hidePinyin ? "Hiện Pinyin" : "Ẩn Pinyin"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowTranslations((prev) => !prev)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2"
            >
              {showTranslations ? "Ẩn nghĩa tiếng Việt" : "Hiện nghĩa tiếng Việt"}
            </button>
          </div>
        </div>

        {!speechAvailable && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Trình duyệt hiện tại không hỗ trợ đọc giọng nói tự động. Bạn vẫn có thể đọc nhẩm đoạn mẫu bên dưới và tiếp tục mà không bị khóa bước.
          </div>
        )}

        {ttsErrorVi && speechAvailable && (
          <div
            role="status"
            data-testid="listen-tts-fallback-banner"
            className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{ttsErrorVi}</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handlePlayAll}
              className="h-7 text-xs font-semibold"
            >
              Thử phát lại
            </Button>
          </div>
        )}

        {lines.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 text-center">
            Bài này không có đoạn hội thoại riêng. Bạn có thể chuyển tiếp sang bước Hiểu.
          </div>
        ) : (
          <div className="space-y-2.5">
            {lines.map((line, idx) => {
              const displayText =
                !isGerman && chineseScript === "traditional" && line.traditional
                  ? line.traditional
                  : line.text;
              const isPlayed = playedIds.has(line.id);
              const lineVoice =
                assignedTurns[idx]?.voiceName ?? (isGerman ? "Kore" : "Aoede");

              return (
                <div
                  key={line.id}
                  className={`rounded-xl border p-3.5 transition-all flex items-start justify-between gap-3 ${
                    isPlayed
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    {line.speaker && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                          {line.speaker}
                        </span>
                        <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-100">
                          {lineVoice}
                        </span>
                      </div>
                    )}
                    {blindTranscript && !revealedLineIds[line.id] ? (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-muted-foreground italic">
                          Đang ẩn chữ — bấm nút loa bên phải để nghe trước
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRevealedLineIds((prev) => ({ ...prev, [line.id]: true }));
                          }}
                          className="text-[11px] font-bold text-primary hover:underline"
                        >
                          Hiện chữ để kiểm tra
                        </button>
                      </div>
                    ) : (
                      <>
                        <p
                          className={`text-sm font-bold text-slate-900 leading-snug ${
                            !isGerman ? "font-chinese text-base" : ""
                          }`}
                        >
                          {displayText}
                        </p>
                        {line.pronunciation && (isGerman || !hidePinyin) && (
                          <p className="text-xs font-mono text-slate-500">{line.pronunciation}</p>
                        )}
                        {showTranslations && line.translationVi && (
                          <p className="text-xs text-slate-600">{line.translationVi}</p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isPlayed && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    <AudioPronounceButton
                      text={displayText}
                      onPlayed={() => markPlayed(line.id)}
                      language={languageCode}
                      variant={variant}
                      geminiVoice={lineVoice}
                      showSlowToggle={true}
                      size="sm"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {lines.length > 0 && playedIds.size === 0 && (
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
