"use client";

import { studyChoices } from "@/lib/learning/choices";

import {
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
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
  type GrammarTableRow,
  type VocabSpotlightWord,
} from "@/lib/lessons/lesson-player-selectors";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { assignDialogueLineVoices } from "@/lib/speech";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface LessonBlockRendererProps {
  block: LessonBlock;
  blockIndex: number;
  totalBlocks: number;
  lessonLanguage: LanguageCode;
  isBlockDone: boolean;
  onToggleBlockCompleted: (blockId: string) => void;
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

export function LessonBlockRenderer({
  block,
  blockIndex,
  totalBlocks,
  lessonLanguage,
  isBlockDone,
  onToggleBlockCompleted,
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
  const grammarRows = (block.content?.table as GrammarTableRow[] | undefined) ?? [];
  const usesQuestionTableSchema = grammarRows.some((r) => Boolean(r.question));

  return (
    <article id={`lesson-block-${block.id}`} className="scroll-mt-24 space-y-2">
      {/* Block Meta Strip */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Phần {blockIndex + 1} / {totalBlocks} · {getBlockTypeLabelVi(block.blockType)}
        </span>

        {block.blockType === "exercise_embed" ? (
          <span role="status" className="text-xs font-semibold text-foreground">
            {quizSubmitted
              ? quizAnswer === block.content.correctAnswer ? "Đã làm đúng" : "Cần thử lại"
              : isBlockDone ? "Đã làm" : "Chọn một đáp án"}
          </span>
        ) : (
        <button
          type="button"
          aria-pressed={isBlockDone}
          onClick={() => onToggleBlockCompleted(block.id)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
            isBlockDone
              ? "bg-emerald-100 text-emerald-800"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <CheckCircle2
            className={`h-3 w-3 ${isBlockDone ? "text-emerald-600" : "text-slate-400"}`}
            aria-hidden="true"
          />
          <span>{isBlockDone ? "Đã xem" : "Đánh dấu đã hiểu"}</span>
        </button>
        )}
      </div>

      {/* 1. RICH TEXT */}
      {block.blockType === "rich_text" && (
        <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <CardHeader className="p-5 sm:p-6 pb-2">
            <CardTitle className="text-base font-bold text-slate-900">
              {block.content.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-3">
            <p className={isChinese ? "font-chinese" : undefined} lang={lessonLanguage}>
              {block.content.body}
            </p>
            {block.content.contentType === "reading" && (
              <div className="pt-2 space-y-3">
                {block.content.grammarNotes?.length > 0 && (
                  <section aria-label="Ghi chú ngữ pháp trong bài đọc">
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">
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
                  <details className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                    <summary className="cursor-pointer font-semibold text-slate-800 text-xs">
                      Mở bản dịch tiếng Việt
                    </summary>
                    <p className="mt-2 text-xs sm:text-sm text-slate-700">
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
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5"
                  >
                    <h4 className="font-semibold text-slate-900 text-xs">Tự kiểm tra bài viết</h4>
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
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5"
                  >
                    <h4 className="font-semibold text-slate-900 text-xs">Tự kiểm tra bài nói</h4>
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

      {/* 2. DIALOGUE */}
      {block.blockType === "dialogue" && (
        <Card className="border-indigo-200/70 bg-indigo-50/20 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <CardHeader className="p-5 sm:p-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                className="h-8 text-xs gap-1.5 border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
              >
                {activeSpeakingLineKey?.startsWith(`${block.id}_`) ? (
                  <>
                    <Square className="h-3 w-3 fill-indigo-600" />
                    <span>Dừng đọc mẫu</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-indigo-600" />
                    <span>Nghe toàn bộ hội thoại</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onEnterRoleplay}
                className="h-8 text-xs gap-1 text-primary hover:bg-indigo-100/60"
              >
                <Mic className="h-3.5 w-3.5" />
                <span>Luyện nhập vai</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 pt-0 space-y-2.5">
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
              return rawLines.map((line, lIdx) => {
                const lineKey = `${block.id}_${lIdx}`;
                const lineVoice = assignedVoices[lIdx]?.voiceName ?? (lessonLanguage === "zh" ? "Aoede" : "Kore");
                const isCurrentlySpeaking = activeSpeakingLineKey === lineKey;
                const isRoleClozed =
                  selectedRoleSpeaker !== "all" &&
                  line.speaker === selectedRoleSpeaker &&
                  !revealedRoleLines[lineKey];

                return (
                  <div
                    key={lIdx}
                    className={`rounded-xl border p-3.5 transition-all ${
                      isCurrentlySpeaking
                        ? "border-primary bg-indigo-50/80 ring-2 ring-primary/20"
                        : "border-indigo-100/80 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-primary flex items-center gap-1.5">
                        <span>{line.speaker}</span>
                        <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-100">
                          {lineVoice}
                        </span>
                        {selectedRoleSpeaker === line.speaker && (
                          <Badge variant="default" className="text-[10px] py-0 px-1.5">
                            Vai của bạn
                          </Badge>
                        )}
                      </span>
                      <AudioPronounceButton
                        text={line.text}
                        language={lessonLanguage}
                        geminiVoice={lineVoice}
                        size="xs"
                      />
                    </div>

                    {isRoleClozed ? (
                      <button
                        type="button"
                        onClick={() => onRevealRoleLine(lineKey)}
                        className="mt-1 w-full rounded-lg border border-dashed border-indigo-300 bg-indigo-50/60 p-2.5 text-left text-xs font-semibold text-indigo-800 hover:bg-indigo-100/70 transition-colors"
                      >
                        Đến lượt bạn nói câu của <strong>{line.speaker}</strong> (Gợi ý:{" "}
                        <em>{line.translationVi}</em>) — Nhấn để hiện đáp án mẫu
                      </button>
                    ) : (
                      <p
                        lang={lessonLanguage}
                        className={`font-semibold text-slate-900 ${
                          isChinese ? "text-base font-chinese" : "text-sm"
                        }`}
                      >
                        {line.text}
                      </p>
                    )}

                    {showDialogueTranslation && (
                      <p className="text-xs text-slate-500 mt-1">{line.translationVi}</p>
                    )}
                  </div>
                );
              });
            })()}
          </CardContent>
        </Card>
      )}

      {/* 3. VOCABULARY SPOTLIGHT */}
      {block.blockType === "vocabulary_spotlight" && (
        <Card className="border-amber-200/80 bg-amber-50/20 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <CardHeader className="p-5 sm:p-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <Sparkles className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>{block.content.title}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {isChinese && (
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
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onToggleHideVocabTranslations}
                className="h-8 text-xs gap-1.5 border-amber-300 bg-white text-amber-900 hover:bg-amber-100/60"
              >
                {hideVocabTranslations ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-amber-700" />
                    <span>Hiện toàn bộ nghĩa</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                    <span>Tự nhớ nghĩa (Active Recall)</span>
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {((block.content.words as VocabSpotlightWord[] | undefined) ?? []).map((w, wIdx) => {
                const wordKey = `${block.id}_${wIdx}`;
                const isMeaningHidden = hideVocabTranslations && !revealedWords[wordKey];

                return (
                  <div
                    key={wIdx}
                    className="rounded-xl border border-amber-200/70 bg-white p-3.5 transition-colors hover:border-amber-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        lang={lessonLanguage}
                        className={`font-bold text-amber-950 ${
                          isChinese ? "text-base font-chinese" : "text-sm"
                        }`}
                      >
                        {w.word}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <QuickSaveToSrsButton
                          compact
                          languageCode={lessonLanguage}
                          word={w.word}
                          meaningVi={w.translation}
                          pronunciation={w.pronunciation}
                        />
                        <AudioPronounceButton
                          text={w.word}
                          language={lessonLanguage}
                          size="xs"
                        />
                      </div>
                    </div>
                    {w.pronunciation && (!isChinese || !hidePinyin) && (
                      <p className="mt-1 text-[11px] font-mono text-primary">
                        {w.pronunciation}
                      </p>
                    )}
                    {(w.simplified || w.traditional) && w.simplified !== w.traditional && (
                      <p className="mt-1 text-[11px] text-slate-500 font-chinese">
                        简体 {w.simplified || "—"} · 繁體 {w.traditional || "—"}
                      </p>
                    )}
                    {isMeaningHidden ? (
                      <button
                        type="button"
                        onClick={() => onRevealWord(wordKey)}
                        className="mt-2 w-full rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-2.5 py-1.5 text-left text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                      >
                        Nhấn để kiểm tra nghĩa tiếng Việt →
                      </button>
                    ) : (
                      <p className="text-xs text-slate-800 font-semibold mt-1.5">
                        {w.translation}
                      </p>
                    )}
                    {w.example && (
                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                        <p
                          lang={lessonLanguage}
                          className={`text-[11px] text-slate-500 italic ${
                            isChinese ? "font-chinese" : ""
                          }`}
                        >
                          Ví dụ: {w.example}
                        </p>
                        <AudioPronounceButton
                          text={w.example}
                          language={lessonLanguage}
                          size="xs"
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

      {/* 4. GRAMMAR BREAKDOWN */}
      {block.blockType === "grammar_breakdown" && (
        <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <CardHeader className="p-5 sm:p-6 pb-2">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>{block.content.title}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 pt-2 space-y-4 text-xs sm:text-sm text-slate-700">
            <p className="leading-relaxed">{block.content.explanation}</p>
            {grammarRows.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                    <tr>
                      <th className="p-3 font-semibold">
                        {usesQuestionTableSchema ? "Ngữ cảnh / Câu hỏi" : "Hạng mục / Giống"}
                      </th>
                      {!usesQuestionTableSchema && (
                        <th className="p-3 font-semibold">Công thức / Quán từ</th>
                      )}
                      <th className="p-3 font-semibold">Ví dụ minh họa</th>
                      <th className="p-3 font-semibold">Ghi chú / Ý nghĩa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {grammarRows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-medium text-slate-900">
                          {row.gender ?? row.question ?? "—"}
                        </td>
                        {!usesQuestionTableSchema && (
                          <td className="p-3 font-bold text-primary">
                            {row.article ?? row.structure ?? "—"}
                          </td>
                        )}
                        <td
                          lang={lessonLanguage}
                          className={`p-3 text-slate-700 font-medium ${
                            isChinese ? "font-chinese" : ""
                          }`}
                        >
                          {row.example ?? "—"}
                        </td>
                        <td className="p-3 text-slate-500">{row.plural ?? row.note ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 5. EXERCISE EMBED */}
      {block.blockType === "exercise_embed" && (
        <Card className="border-purple-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-3 bg-purple-50/40 border-b border-purple-100/70">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
                <HelpCircle className="h-4 w-4 text-purple-600 shrink-0" aria-hidden="true" />
                <span>{block.content.title || "Bài tập củng cố tương tác"}</span>
              </div>
              <Badge
                variant="outline"
                className="text-[10px] bg-white text-purple-700 border-purple-200"
              >
                Thực hành ngay
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-4">
            <p className="font-bold text-sm text-slate-900">
              {block.content.prompt || block.content.question}
            </p>

            <div className="space-y-2">
              {studyChoices(block.id, block.content.options ?? []).map((opt: string, optIdx: number) => {
                const isSelected = quizAnswer === opt;
                const isCorrect = opt === block.content.correctAnswer;

                let style = "border-slate-200 bg-white hover:border-purple-300 text-slate-800";
                if (quizSubmitted) {
                  if (isSelected && isCorrect) {
                    style =
                      "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-500";
                  } else if (isSelected && !isCorrect) {
                    style = "border-rose-400 bg-rose-50 text-rose-900 font-bold";
                  } else if (isCorrect) {
                    style = "border-emerald-400 bg-emerald-50/50 text-emerald-800 font-semibold";
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => onSelectQuizOption(block.id, opt)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${style}`}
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
              })}
            </div>

            {quizSubmitted && (
              <div
                role="status"
                className={`p-4 rounded-xl text-xs leading-relaxed ${
                  quizAnswer === block.content.correctAnswer
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                    : "bg-amber-50 border border-amber-200 text-amber-900"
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
      )}

      {/* 6. TIP */}
      {block.blockType === "tip" && (
        <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/60 p-4 sm:p-5 text-xs sm:text-sm text-emerald-900 flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h4 className="font-bold text-xs sm:text-sm text-emerald-950">
              {block.content.title}
            </h4>
            <p className="leading-relaxed text-emerald-900/90 text-xs">{block.content.text}</p>
          </div>
        </div>
      )}
    </article>
  );
}
