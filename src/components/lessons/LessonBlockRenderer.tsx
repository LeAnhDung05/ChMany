"use client";

import { useState } from "react";
import { studyChoices } from "@/lib/learning/choices";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Mic,
  Play,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import type { LanguageCode, LessonBlock } from "@/types";
import {
  getBlockTypeLabelVi,
  type DialogueLineItem,
  type FinalRecallCardSpec,
  type GrammarCommonMistake,
  type GrammarTableRow,
  type InteractiveGrammarVariant,
  type KeyPhraseItem,
  type PronunciationLabItem,
  type RealLifeMissionSpec,
  type ReviewScheduleMilestone,
  type VocabSpotlightWord,
} from "@/lib/lessons/lesson-player-selectors";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { assignDialogueLineVoices } from "@/lib/speech";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";
import { InteractiveGrammarLab } from "@/components/lessons/engine/InteractiveGrammarLab";
import { PronunciationLabBlock } from "@/components/lessons/engine/PronunciationLabBlock";
import { SentenceBuilderExerciseBlock } from "@/components/lessons/engine/SentenceBuilderExerciseBlock";
import { MissionAndRecallBlock } from "@/components/lessons/engine/MissionAndRecallBlock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface LessonBlockRendererProps {
  block: LessonBlock;
  blockIndex: number;
  totalBlocks: number;
  lessonLanguage: LanguageCode;
  isBlockDone: boolean;
  onToggleBlockCompleted: (blockId: string) => void;
  onMarkBlockResult?: (blockId: string, passed: boolean) => void;
  // Dialogue controls
  activeSpeakingLineKey: string | null;
  selectedRoleSpeaker: string;
  revealedRoleLines: Record<string, boolean>;
  showDialogueTranslation: boolean;
  onPlayFullDialogue: (blockId: string, lines: DialogueLineItem[]) => void;
  onEnterRoleplay: () => void;
  onRevealRoleLine: (lineKey: string) => void;
  // Vocabulary spotlight controls
  hideVocabTranslations: boolean;
  revealedWords: Record<string, boolean>;
  onToggleHideVocabTranslations: () => void;
  onRevealWord: (wordKey: string) => void;
  // Inline exercise controls
  quizAnswer?: string;
  quizSubmitted: boolean;
  onSelectQuizOption: (blockId: string, option: string) => void;
}

const GERMAN_ARTICLE_STYLES: Record<
  "der" | "die" | "das",
  { badge: string; label: string; border: string }
> = {
  der: {
    badge:
      "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-200 dark:border-blue-800/60",
    label: "der · Giống đực",
    border: "border-l-4 border-l-blue-400",
  },
  die: {
    badge:
      "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60",
    label: "die · Giống cái",
    border: "border-l-4 border-l-rose-400",
  },
  das: {
    badge:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/60",
    label: "das · Giống trung",
    border: "border-l-4 border-l-emerald-400",
  },
};

function inferGermanArticle(word: VocabSpotlightWord): "der" | "die" | "das" | undefined {
  if (word.article) return word.article;
  const lower = word.word.trim().toLowerCase();
  if (lower.startsWith("der ")) return "der";
  if (lower.startsWith("die ")) return "die";
  if (lower.startsWith("das ")) return "das";
  return undefined;
}

export function LessonBlockRenderer({
  block,
  blockIndex,
  totalBlocks,
  lessonLanguage,
  isBlockDone,
  onToggleBlockCompleted,
  onMarkBlockResult,
  activeSpeakingLineKey,
  selectedRoleSpeaker,
  revealedRoleLines,
  showDialogueTranslation,
  onPlayFullDialogue,
  onEnterRoleplay,
  onRevealRoleLine,
  hideVocabTranslations,
  revealedWords,
  onToggleHideVocabTranslations,
  onRevealWord,
  quizAnswer,
  quizSubmitted,
  onSelectQuizOption,
}: LessonBlockRendererProps) {
  const isChinese = lessonLanguage === "zh";
  const { hidePinyin, toggleHidePinyin } = useStudyPreferencesStore();
  const [useTraditional, setUseTraditional] = useState(false);

  // 5-Level Listening Lab state (scoped per dialogue block)
  const [listeningLevel, setListeningLevel] = useState<1 | 2 | 3 | 4>(1);
  const [clozeInputs, setClozeInputs] = useState<Record<number, string>>({});
  const [clozeChecked, setClozeChecked] = useState<Record<number, boolean>>({});
  const [blindRevealed, setBlindRevealed] = useState<Record<number, boolean>>({});

  const grammarRows = (block.content?.table as GrammarTableRow[] | undefined) ?? [];
  const usesQuestionTableSchema = grammarRows.some((r) => Boolean(r.question));
  const interactiveGrammarVariants =
    (block.content?.interactiveVariants as InteractiveGrammarVariant[] | undefined) ?? [];
  const grammarCommonMistakes =
    (block.content?.commonMistakes as GrammarCommonMistake[] | undefined) ?? [];
  const keyPhrases = (block.content?.keyPhrases as KeyPhraseItem[] | undefined) ?? [];
  const warmUpChecks = (block.content?.warmUpChecks as string[] | undefined) ?? [];

  const isSentenceBuilder =
    block.blockType === "exercise_embed" && block.content?.questionType === "sentence_builder";

  return (
    <article id={`lesson-block-${block.id}`} className="scroll-mt-24 space-y-2.5">
      {/* Block Meta Strip */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Phần {blockIndex + 1} / {totalBlocks} · {getBlockTypeLabelVi(block.blockType)}
        </span>

        {block.blockType === "exercise_embed" && !isSentenceBuilder ? (
          <span role="status" className="text-xs font-semibold text-foreground">
            {quizSubmitted
              ? quizAnswer === block.content.correctAnswer
                ? "Đã làm đúng"
                : "Cần thử lại"
              : isBlockDone
                ? "Đã làm"
                : "Chọn một đáp án"}
          </span>
        ) : (
          <button
            type="button"
            aria-pressed={isBlockDone}
            onClick={() => onToggleBlockCompleted(block.id)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              isBlockDone
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                : "bg-muted text-muted-foreground hover:bg-accent hover:text-primary"
            }`}
          >
            <CheckCircle2
              className={`h-3 w-3 ${isBlockDone ? "text-emerald-600" : "text-muted-foreground"}`}
              aria-hidden="true"
            />
            <span>{isBlockDone ? "Đã hoàn thành" : "Đánh dấu đã hiểu"}</span>
          </button>
        )}
      </div>

      {/* 1. RICH TEXT + WARM-UP + KEY PHRASES */}
      {block.blockType === "rich_text" && (
        <Card className="border-border/90 bg-card overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-2.5">
            <CardTitle className="text-base font-extrabold text-foreground">
              {block.content.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 pt-1 text-xs sm:text-sm text-foreground/85 leading-relaxed space-y-4">
            <p className={isChinese ? "font-chinese" : undefined} lang={lessonLanguage}>
              {block.content.body}
            </p>

            {warmUpChecks.length > 0 && (
              <div className="rounded-2xl border border-primary/15 bg-accent/45 p-3.5 space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                  Khởi động nhanh trước khi học (Warm-up)
                </p>
                <ul className="space-y-1.5 text-xs text-foreground">
                  {warmUpChecks.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {keyPhrases.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>Mẫu câu giao tiếp thực chiến ({keyPhrases.length} mẫu câu)</span>
                  </span>
                  {isChinese && keyPhrases.some((p) => p.traditional) && (
                    <button
                      type="button"
                      onClick={() => setUseTraditional((v) => !v)}
                      className="rounded-full border border-border bg-muted/70 px-2.5 py-0.5 text-[11px] font-bold text-primary hover:bg-accent"
                    >
                      {useTraditional ? "Đang xem: Phồn thể (TOCFL)" : "Đang xem: Giản thể (HSK)"}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {keyPhrases.map((phrase, pIdx) => {
                    const displayNative =
                      isChinese && useTraditional && phrase.traditional
                        ? phrase.traditional
                        : phrase.native;
                    return (
                      <div
                        key={pIdx}
                        className="rounded-2xl border border-border/85 bg-muted/35 p-3.5 flex flex-col justify-between gap-2 hover:border-primary/30 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="inline-block rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary mb-1">
                              {phrase.contextTag}
                            </span>
                            <p
                              lang={lessonLanguage}
                              className={cn(
                                "font-extrabold text-foreground leading-snug",
                                isChinese ? "text-base font-chinese" : "text-sm"
                              )}
                            >
                              {displayNative}
                            </p>
                            {phrase.pronunciation && (!isChinese || !hidePinyin) && (
                              <p className="text-[11px] font-mono text-primary mt-0.5">
                                {phrase.pronunciation}
                              </p>
                            )}
                          </div>
                          <AudioPronounceButton
                            text={displayNative}
                            language={lessonLanguage}
                            variant={isChinese && useTraditional ? "taiwan" : "standard"}
                            size="xs"
                            showVoiceSettings={false}
                          />
                        </div>
                        <div className="space-y-0.5 border-t border-border/70 pt-1.5">
                          <p className="text-xs font-bold text-foreground">{phrase.meaningVi}</p>
                          {phrase.noteVi && (
                            <p className="text-[11px] text-muted-foreground">{phrase.noteVi}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {block.content.contentType === "reading" && (
              <div className="pt-2 space-y-3">
                {block.content.grammarNotes?.length > 0 && (
                  <section aria-label="Ghi chú ngữ pháp trong bài đọc">
                    <h4 className="font-semibold text-foreground text-xs sm:text-sm">
                      Điểm ngữ pháp cần chú ý
                    </h4>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {block.content.grammarNotes.map((note: string, noteIdx: number) => (
                        <li key={noteIdx}>{note}</li>
                      ))}
                    </ul>
                  </section>
                )}
                {block.content.translationVi && (
                  <details className="rounded-xl border border-border bg-muted/50 p-3.5">
                    <summary className="cursor-pointer font-semibold text-foreground text-xs">
                      Mở bản dịch tiếng Việt
                    </summary>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground">
                      {block.content.translationVi}
                    </p>
                  </details>
                )}
              </div>
            )}

            {(block.content.writingAssessment || block.content.speakingAssessment) && (
              <div className="pt-2 grid gap-4 sm:grid-cols-2">
                {block.content.writingAssessment && (
                  <section
                    aria-label="Tiêu chí tự kiểm tra bài viết"
                    className="rounded-xl border border-border/80 bg-muted/40 p-3.5"
                  >
                    <h4 className="font-semibold text-foreground text-xs">Tự kiểm tra bài viết</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
                      {block.content.writingAssessment.criteriaVi?.map(
                        (criterion: string, criterionIdx: number) => (
                          <li key={criterionIdx}>{criterion}</li>
                        )
                      )}
                    </ul>
                    {block.content.writingAssessment.sampleResponseVi && (
                      <p className="mt-2 text-xs">
                        <span className="font-semibold">Bài mẫu:</span>{" "}
                        {block.content.writingAssessment.sampleResponseVi}
                      </p>
                    )}
                  </section>
                )}
                {block.content.speakingAssessment && (
                  <section
                    aria-label="Tiêu chí tự kiểm tra bài nói"
                    className="rounded-xl border border-border/80 bg-muted/40 p-3.5"
                  >
                    <h4 className="font-semibold text-foreground text-xs">Tự kiểm tra bài nói</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
                      {block.content.speakingAssessment.criteriaVi?.map(
                        (criterion: string, criterionIdx: number) => (
                          <li key={criterionIdx}>{criterion}</li>
                        )
                      )}
                    </ul>
                  </section>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 2. DIALOGUE WITH 5-LEVEL LISTENING LAB */}
      {block.blockType === "dialogue" && (
        <Card className="border-primary/20 bg-card overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-3 bg-gradient-to-r from-[#F5F2FF] via-card to-[#EFF7FF] dark:from-[#231D42] dark:via-card dark:to-[#18223A] border-b border-border/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-primary font-extrabold text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent text-primary shrink-0">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{block.content.title}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onPlayFullDialogue(
                      block.id,
                      (block.content.lines as DialogueLineItem[] | undefined) ?? []
                    )
                  }
                  className="h-8 text-xs gap-1.5 border-primary/25 bg-card text-primary hover:bg-accent"
                >
                  {activeSpeakingLineKey?.startsWith(`${block.id}_`) ? (
                    <>
                      <Square className="h-3 w-3 fill-primary" />
                      <span>Dừng đọc mẫu</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 fill-primary" />
                      <span>Nghe toàn bộ hội thoại</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onEnterRoleplay}
                  className="h-8 text-xs gap-1 text-primary hover:bg-accent"
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>Cấp 5: Nhập vai</span>
                </Button>
              </div>
            </div>

            {/* 5-Level Listening Lab Control Bar */}
            {selectedRoleSpeaker === "all" && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div
                  className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card/90 p-1"
                  role="group"
                  aria-label="Chọn cấp độ Listening Lab"
                >
                  <span className="inline-flex items-center gap-1 px-2 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                    <Headphones className="h-3 w-3 text-primary" aria-hidden="true" />
                    Listening Lab:
                  </span>
                  {(
                    [
                      { lv: 1 as const, label: "Cấp 1 · Chậm + Dịch" },
                      { lv: 2 as const, label: "Cấp 2 · Ẩn dịch" },
                      { lv: 3 as const, label: "Cấp 3 · Điền từ" },
                      { lv: 4 as const, label: "Cấp 4 · Nghe mù" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.lv}
                      type="button"
                      aria-pressed={listeningLevel === item.lv}
                      onClick={() => setListeningLevel(item.lv)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all",
                        listeningLevel === item.lv
                          ? "chmany-violet-gradient text-white shadow-2xs"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {isChinese &&
                  ((block.content.lines as DialogueLineItem[] | undefined) ?? []).some(
                    (l) => l.traditional
                  ) && (
                    <button
                      type="button"
                      onClick={() => setUseTraditional((v) => !v)}
                      className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-accent"
                    >
                      {useTraditional ? "Phồn thể 繁體" : "Giản thể 简体"}
                    </button>
                  )}
              </div>
            )}
          </CardHeader>

          <CardContent className="p-5 sm:p-6 pt-4 space-y-2.5">
            {block.content.audioStatus === "audio_pending" && (
              <p
                className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
                role="status"
              >
                Có transcript; bản thu âm chưa có. Nút phát dùng giọng tổng hợp của hệ thống.
              </p>
            )}
            {(() => {
              const rawLines = (block.content.lines as DialogueLineItem[] | undefined) ?? [];
              const assignedVoices = assignDialogueLineVoices(rawLines, lessonLanguage);
              const lineRate = listeningLevel === 1 ? 0.8 : 1.0;

              return rawLines.map((line, lIdx) => {
                const lineKey = `${block.id}_${lIdx}`;
                const lineVoice =
                  assignedVoices[lIdx]?.voiceName ?? (lessonLanguage === "zh" ? "Aoede" : "Kore");
                const isCurrentlySpeaking = activeSpeakingLineKey === lineKey;
                const isRoleClozed =
                  selectedRoleSpeaker !== "all" &&
                  line.speaker === selectedRoleSpeaker &&
                  !revealedRoleLines[lineKey];

                const displayText =
                  isChinese && useTraditional && line.traditional ? line.traditional : line.text;
                const clozeWord =
                  isChinese && useTraditional && line.clozeWordTraditional
                    ? line.clozeWordTraditional.trim()
                    : line.clozeWord?.trim();
                const showCloze =
                  selectedRoleSpeaker === "all" &&
                  listeningLevel === 3 &&
                  Boolean(clozeWord) &&
                  displayText.includes(clozeWord ?? "");
                const isBlindHidden =
                  selectedRoleSpeaker === "all" && listeningLevel === 4 && !blindRevealed[lIdx];
                const effectiveShowTranslation =
                  selectedRoleSpeaker !== "all"
                    ? showDialogueTranslation
                    : showDialogueTranslation && listeningLevel === 1;

                const clozeVal = clozeInputs[lIdx] ?? "";
                const clozeDone = Boolean(clozeChecked[lIdx]);
                const clozeCorrect =
                  Boolean(clozeWord) &&
                  clozeVal.trim().toLowerCase() === clozeWord!.toLowerCase();

                return (
                  <div
                    key={lIdx}
                    className={cn(
                      "rounded-2xl border p-3.5 transition-all",
                      isCurrentlySpeaking
                        ? "border-primary bg-accent/65 ring-2 ring-primary/20"
                        : "border-border/80 bg-muted/25"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-xs text-primary flex items-center gap-1.5">
                        <span>{line.speaker}</span>
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary border border-primary/15">
                          {lineVoice}
                        </span>
                        {selectedRoleSpeaker === line.speaker && (
                          <Badge variant="default" className="text-[10px] py-0 px-1.5">
                            Vai của bạn
                          </Badge>
                        )}
                      </span>
                      <AudioPronounceButton
                        text={displayText}
                        language={lessonLanguage}
                        variant={isChinese && useTraditional ? "taiwan" : "standard"}
                        geminiVoice={lineVoice}
                        rate={lineRate}
                        size="xs"
                        showVoiceSettings={false}
                      />
                    </div>

                    {isRoleClozed ? (
                      <button
                        type="button"
                        onClick={() => onRevealRoleLine(lineKey)}
                        className="mt-1 w-full rounded-xl border border-dashed border-primary/40 bg-accent/60 p-2.5 text-left text-xs font-semibold text-primary hover:bg-accent transition-colors"
                      >
                        Đến lượt bạn nói câu của <strong>{line.speaker}</strong> (Gợi ý:{" "}
                        <em>{line.translationVi}</em>) — Nhấn để hiện đáp án mẫu
                      </button>
                    ) : isBlindHidden ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-primary/35 bg-card p-3">
                        <span className="text-xs font-semibold text-muted-foreground">
                          Chế độ nghe không phụ đề — Bấm nút loa ở trên nghe kỹ trước khi mở chữ.
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setBlindRevealed((prev) => ({ ...prev, [lIdx]: true }))
                          }
                          className="rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-primary hover:text-white transition-colors"
                        >
                          Mở phụ đề đối chiếu
                        </button>
                      </div>
                    ) : showCloze && clozeWord ? (
                      <div className="space-y-2">
                        <p
                          lang={lessonLanguage}
                          className={cn(
                            "font-bold text-foreground leading-relaxed",
                            isChinese ? "text-base font-chinese" : "text-sm"
                          )}
                        >
                          {displayText.replace(clozeWord, " ______ ")}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            aria-label={`Điền từ còn thiếu cho lời thoại ${lIdx + 1}`}
                            value={clozeVal}
                            onChange={(e) => {
                              setClozeInputs((prev) => ({ ...prev, [lIdx]: e.target.value }));
                              if (clozeDone) {
                                setClozeChecked((prev) => ({ ...prev, [lIdx]: false }));
                              }
                            }}
                            placeholder="Nghe và điền từ còn thiếu..."
                            className="h-8 w-44 rounded-lg border border-input bg-card px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setClozeChecked((prev) => ({ ...prev, [lIdx]: true }))
                            }
                            className="h-8 text-[11px] font-bold"
                          >
                            Kiểm tra
                          </Button>
                          {clozeDone && (
                            <span
                              className={cn(
                                "text-xs font-bold",
                                clozeCorrect ? "text-emerald-600" : "text-rose-600"
                              )}
                            >
                              {clozeCorrect ? "✓ Chính xác!" : `Đáp án: ${clozeWord}`}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <>
                        <p
                          lang={lessonLanguage}
                          className={cn(
                            "font-bold text-foreground",
                            isChinese ? "text-base font-chinese" : "text-sm"
                          )}
                        >
                          {displayText}
                        </p>
                        {line.pinyin && isChinese && !hidePinyin && (
                          <p className="text-[11px] font-mono text-primary mt-0.5">{line.pinyin}</p>
                        )}
                      </>
                    )}

                    {effectiveShowTranslation && !isBlindHidden && (
                      <p className="text-xs text-muted-foreground mt-1">{line.translationVi}</p>
                    )}
                  </div>
                );
              });
            })()}
          </CardContent>
        </Card>
      )}

      {/* 3. UPGRADED VOCABULARY 2.0 SPOTLIGHT */}
      {block.blockType === "vocabulary_spotlight" && (
        <Card className="border-primary/20 bg-card overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-3.5 bg-gradient-to-r from-[#FFF8EE] via-card to-[#F5F1FF] dark:from-[#2A2218] dark:via-card dark:to-[#231D42] border-b border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-foreground font-extrabold text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 shrink-0">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{block.content.title}</span>
              </div>
              {!isChinese && (
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">
                    der · Giống đực
                  </span>
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                    die · Giống cái
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                    das · Giống trung
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {isChinese && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setUseTraditional((v) => !v)}
                    className="h-8 text-xs font-bold"
                  >
                    {useTraditional ? "Phồn thể (TOCFL)" : "Giản thể (HSK)"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={toggleHidePinyin}
                    className="h-8 text-xs gap-1.5"
                  >
                    {hidePinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>{hidePinyin ? "Hiện Pinyin" : "Ẩn Pinyin"}</span>
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onToggleHideVocabTranslations}
                className="h-8 text-xs gap-1.5 border-primary/25 bg-card text-primary hover:bg-accent"
              >
                {hideVocabTranslations ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Hiện toàn bộ nghĩa</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Tự nhớ nghĩa (Active Recall)</span>
                  </>
                )}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {((block.content.words as VocabSpotlightWord[] | undefined) ?? []).map((w, wIdx) => {
                const wordKey = `${block.id}_${wIdx}`;
                const isMeaningHidden = hideVocabTranslations && !revealedWords[wordKey];
                const deArticle = !isChinese ? inferGermanArticle(w) : undefined;
                const articleStyle = deArticle ? GERMAN_ARTICLE_STYLES[deArticle] : null;
                const displayWord =
                  isChinese && useTraditional && w.traditional ? w.traditional : w.word;

                return (
                  <div
                    key={wIdx}
                    className={cn(
                      "rounded-2xl border border-border/90 bg-muted/25 p-4 transition-all hover:border-primary/35 hover:bg-card space-y-2.5",
                      articleStyle?.border
                    )}
                  >
                    {/* Header: Badges + Word + Quick SRS + Audio */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {articleStyle && (
                            <span
                              className={cn(
                                "rounded-full border px-2 py-0.5 text-[10px] font-extrabold",
                                articleStyle.badge
                              )}
                            >
                              {articleStyle.label}
                            </span>
                          )}
                          {w.partOfSpeech && (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                              {w.partOfSpeech}
                            </span>
                          )}
                          {w.tonePattern && (
                            <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary">
                              {w.tonePattern}
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span
                            lang={lessonLanguage}
                            className={cn(
                              "font-extrabold text-foreground leading-tight",
                              isChinese ? "text-xl font-chinese" : "text-base"
                            )}
                          >
                            {displayWord}
                          </span>
                          {w.pronunciation && (!isChinese || !hidePinyin) && (
                            <span className="text-xs font-mono font-semibold text-primary">
                              {w.pronunciation}
                            </span>
                          )}
                        </div>

                        {isChinese && w.zhuyin && (
                          <p className="text-[11px] font-semibold text-muted-foreground">
                            Chú âm (Zhuyin): <span className="text-foreground">{w.zhuyin}</span>
                            {w.strokeCount ? ` · ${w.strokeCount} nét` : ""}
                          </p>
                        )}

                        {w.plural && (
                          <p className="text-[11px] text-muted-foreground">
                            Số nhiều: <strong className="text-foreground">{w.plural}</strong>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <QuickSaveToSrsButton
                          compact
                          languageCode={lessonLanguage}
                          word={displayWord}
                          meaningVi={w.translation}
                          pronunciation={w.pronunciation}
                        />
                        <AudioPronounceButton
                          text={displayWord}
                          language={lessonLanguage}
                          variant={isChinese && useTraditional ? "taiwan" : "standard"}
                          size="xs"
                          showVoiceSettings={false}
                        />
                      </div>
                    </div>

                    {/* Meaning (Active Recall hide/reveal) */}
                    {isMeaningHidden ? (
                      <button
                        type="button"
                        onClick={() => onRevealWord(wordKey)}
                        className="w-full rounded-xl border border-dashed border-primary/40 bg-accent/60 px-3 py-2 text-left text-xs font-bold text-primary hover:bg-accent"
                      >
                        Nhấn để kiểm tra nghĩa tiếng Việt →
                      </button>
                    ) : (
                      <p className="text-xs sm:text-[13px] text-foreground font-extrabold">
                        {w.translation}
                      </p>
                    )}

                    {/* Chinese Simplified vs Traditional + Radical Breakdown */}
                    {isChinese && (w.simplified || w.traditional) && w.simplified !== w.traditional && (
                      <p className="text-[11px] text-muted-foreground font-chinese">
                        简体 {w.simplified || "—"} · 繁體 {w.traditional || "—"}
                      </p>
                    )}
                    {isChinese && w.radicalBreakdownVi && (
                      <p className="rounded-xl bg-muted/65 px-2.5 py-1.5 text-[11px] text-muted-foreground leading-snug">
                        <strong className="text-foreground">Cấu tạo &amp; Bộ thủ:</strong>{" "}
                        {w.radicalBreakdownVi}
                      </p>
                    )}
                    {isChinese && w.taiwanVariant && (
                      <p className="rounded-xl border border-violet-200/80 bg-violet-50/60 dark:border-violet-800/50 dark:bg-violet-950/30 px-2.5 py-1.5 text-[11px] text-violet-900 dark:text-violet-200 leading-snug">
                        <strong>Đài Loan (TOCFL):</strong>{" "}
                        <span className="font-chinese font-bold">{w.taiwanVariant.word}</span>
                        {w.taiwanVariant.pinyin ? ` (${w.taiwanVariant.pinyin})` : ""} —{" "}
                        {w.taiwanVariant.noteVi}
                      </p>
                    )}

                    {/* German Collocations & Memory Tip */}
                    {w.collocations && w.collocations.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-[10px] font-bold text-muted-foreground mr-0.5">
                          Cụm từ:
                        </span>
                        {w.collocations.map((col, cIdx) => (
                          <span
                            key={cIdx}
                            className="rounded-lg border border-border bg-card px-2 py-0.5 text-[10.5px] font-semibold text-foreground"
                          >
                            {col}
                          </span>
                        ))}
                      </div>
                    )}
                    {w.memoryTipVi && (
                      <p className="rounded-xl bg-accent/55 px-2.5 py-1.5 text-[11px] text-primary font-medium leading-snug">
                        💡 {w.memoryTipVi}
                      </p>
                    )}

                    {/* Related Words (Chinese/German word family) */}
                    {w.relatedWords && w.relatedWords.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {w.relatedWords.map((rel, rIdx) => (
                          <span
                            key={rIdx}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-0.5 text-[10.5px]"
                          >
                            <strong className={cn("text-foreground", isChinese && "font-chinese")}>
                              {isChinese && useTraditional && rel.traditional
                                ? rel.traditional
                                : rel.word}
                            </strong>
                            {rel.pinyin && !hidePinyin && (
                              <span className="text-primary font-mono">{rel.pinyin}</span>
                            )}
                            <span className="text-muted-foreground">({rel.meaningVi})</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Example Sentence + Translation + Audio */}
                    {w.example && (
                      <div className="flex items-start justify-between gap-2 border-t border-border/75 pt-2">
                        <div className="min-w-0 space-y-0.5">
                          <p
                            lang={lessonLanguage}
                            className={cn(
                              "text-xs font-semibold text-foreground",
                              isChinese && "font-chinese"
                            )}
                          >
                            {w.example}
                          </p>
                          {w.examplePinyin && isChinese && !hidePinyin && (
                            <p className="text-[10.5px] font-mono text-primary">
                              {w.examplePinyin}
                            </p>
                          )}
                          {w.exampleTranslationVi && (
                            <p className="text-[11px] text-muted-foreground">
                              {w.exampleTranslationVi}
                            </p>
                          )}
                        </div>
                        <AudioPronounceButton
                          text={w.example}
                          language={lessonLanguage}
                          size="xs"
                          showVoiceSettings={false}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 4. GRAMMAR BREAKDOWN + INTERACTIVE GRAMMAR LAB 2.0 */}
      {block.blockType === "grammar_breakdown" && (
        <Card className="border-border/90 bg-card overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-2.5">
            <CardTitle className="text-base font-extrabold text-foreground flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent text-primary shrink-0">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{block.content.title}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 pt-2 space-y-4 text-xs sm:text-sm text-foreground/85">
            <p className="leading-relaxed">{block.content.explanation}</p>

            {(interactiveGrammarVariants.length > 0 || grammarCommonMistakes.length > 0) && (
              <InteractiveGrammarLab
                lessonLanguage={lessonLanguage}
                variants={interactiveGrammarVariants}
                commonMistakes={grammarCommonMistakes}
              />
            )}

            {grammarRows.length > 0 && (
              <div className="overflow-x-auto rounded-2xl border border-border">
                <table className="w-full min-w-[520px] text-xs text-left">
                  <thead className="bg-muted/70 text-foreground border-b border-border">
                    <tr>
                      <th className="p-3 font-bold">
                        {usesQuestionTableSchema ? "Ngữ cảnh / Câu hỏi" : "Hạng mục / Giống"}
                      </th>
                      {!usesQuestionTableSchema && (
                        <th className="p-3 font-bold">Công thức / Quán từ</th>
                      )}
                      <th className="p-3 font-bold">Ví dụ minh họa</th>
                      <th className="p-3 font-bold">Ghi chú / Ý nghĩa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {grammarRows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-muted/40">
                        <td className="p-3 font-semibold text-foreground">
                          {row.gender ?? row.question ?? "—"}
                        </td>
                        {!usesQuestionTableSchema && (
                          <td className="p-3 font-extrabold text-primary">
                            {row.article ?? row.structure ?? "—"}
                          </td>
                        )}
                        <td
                          lang={lessonLanguage}
                          className={cn(
                            "p-3 text-foreground font-medium",
                            isChinese && "font-chinese"
                          )}
                        >
                          {row.example ?? "—"}
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {row.plural ?? row.note ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 5. PRONUNCIATION & TONE LAB (audio block) */}
      {block.blockType === "audio" && (
        <PronunciationLabBlock
          title={String(block.content?.title || "Phòng luyện phát âm & Ngữ điệu")}
          subtitleVi={
            typeof block.content?.subtitleVi === "string" ? block.content.subtitleVi : undefined
          }
          lessonLanguage={lessonLanguage}
          items={(block.content?.items as PronunciationLabItem[] | undefined) ?? []}
        />
      )}

      {/* 6. EXERCISE EMBED: SENTENCE BUILDER OR MULTIPLE CHOICE */}
      {block.blockType === "exercise_embed" &&
        (isSentenceBuilder ? (
          <SentenceBuilderExerciseBlock
            blockId={block.id}
            lessonLanguage={lessonLanguage}
            title={String(block.content.title || "Luyện tư duy ghép câu")}
            prompt={String(block.content.prompt || "")}
            translationVi={
              typeof block.content.translationVi === "string"
                ? block.content.translationVi
                : undefined
            }
            tokens={Array.isArray(block.content.tokens) ? (block.content.tokens as string[]) : []}
            correctAnswer={String(block.content.correctAnswer || "")}
            acceptedVariants={
              Array.isArray(block.content.acceptedVariants)
                ? (block.content.acceptedVariants as string[])
                : []
            }
            grammarHintVi={
              typeof block.content.grammarHintVi === "string"
                ? block.content.grammarHintVi
                : undefined
            }
            explanationVi={String(block.content.explanationVi || "")}
            onComplete={(passed) => {
              if (onMarkBlockResult) {
                onMarkBlockResult(block.id, passed);
              } else if (passed && !isBlockDone) {
                onToggleBlockCompleted(block.id);
              }
            }}
          />
        ) : (
          <Card className="border-primary/20 bg-card overflow-hidden">
            <CardHeader className="p-5 sm:p-6 pb-3 bg-accent/45 border-b border-border/80">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-foreground font-extrabold text-sm">
                  <HelpCircle className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>{block.content.title || "Bài tập củng cố tương tác"}</span>
                </div>
                <Badge variant="secondary" className="text-[10px]">
                  Thực hành ngay
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-4">
              <p className="font-bold text-sm text-foreground">
                {block.content.prompt || block.content.question}
              </p>

              <div className="space-y-2">
                {studyChoices(block.id, block.content.options ?? []).map(
                  (opt: string, optIdx: number) => {
                    const isSelected = quizAnswer === opt;
                    const isCorrect = opt === block.content.correctAnswer;

                    let style =
                      "border-border bg-card hover:border-primary/45 hover:bg-accent/40 text-foreground";
                    if (quizSubmitted) {
                      if (isSelected && isCorrect) {
                        style =
                          "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 font-bold ring-1 ring-emerald-500";
                      } else if (isSelected && !isCorrect) {
                        style =
                          "border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 font-bold";
                      } else if (isCorrect) {
                        style =
                          "border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/25 text-emerald-800 dark:text-emerald-300 font-semibold";
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => onSelectQuizOption(block.id, opt)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all text-xs flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${style}`}
                      >
                        <span>{opt}</span>
                        {quizSubmitted && isSelected && isCorrect && (
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        )}
                        {quizSubmitted && isSelected && !isCorrect && (
                          <X className="h-4 w-4 text-rose-600 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  }
                )}
              </div>

              {quizSubmitted && (
                <div
                  role="status"
                  className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    quizAnswer === block.content.correctAnswer
                      ? "bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-200"
                      : "bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-200"
                  }`}
                >
                  <div className="font-bold mb-1 flex items-center gap-1.5">
                    {quizAnswer === block.content.correctAnswer ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>Chính xác! Làm tốt lắm.</span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>Đáp án đúng là: {block.content.correctAnswer}</span>
                      </>
                    )}
                  </div>
                  <p>{block.content.explanationVi}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

      {/* 7. REAL-LIFE MISSION + FINAL NO-HINT RECALL + SM-2 SCHEDULE (flashcard block) */}
      {block.blockType === "flashcard" && (
        <MissionAndRecallBlock
          lessonLanguage={lessonLanguage}
          title={String(block.content?.title || "Nhiệm vụ thực chiến & Tự nhớ cuối bài")}
          mission={block.content?.mission as RealLifeMissionSpec | undefined}
          recallCards={block.content?.recallCards as FinalRecallCardSpec[] | undefined}
          reviewSchedule={block.content?.reviewSchedule as ReviewScheduleMilestone[] | undefined}
          onComplete={() => {
            if (onMarkBlockResult) {
              onMarkBlockResult(block.id, true);
            } else if (!isBlockDone) {
              onToggleBlockCompleted(block.id);
            }
          }}
        />
      )}

      {/* 8. TIP */}
      {block.blockType === "tip" && (
        <div className="rounded-[22px] border border-emerald-200/90 dark:border-emerald-800/50 bg-emerald-50/65 dark:bg-emerald-950/30 p-4 sm:p-5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h4 className="font-extrabold text-xs sm:text-sm text-emerald-950 dark:text-emerald-100">
              {block.content.title}
            </h4>
            <p className="leading-relaxed text-xs opacity-95">{block.content.text}</p>
          </div>
        </div>
      )}
    </article>
  );
}
