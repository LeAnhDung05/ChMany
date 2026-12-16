"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CalendarClock,
  CheckCircle2,
  Compass,
  Eye,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import type {
  FinalRecallCardSpec,
  RealLifeMissionSpec,
  ReviewScheduleMilestone,
} from "@/lib/lessons/lesson-player-selectors";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { GermanQuickKeysBar } from "@/components/shared/GermanQuickKeysBar";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MissionAndRecallBlockProps {
  lessonLanguage: LanguageCode;
  title: string;
  mission?: RealLifeMissionSpec;
  recallCards?: FinalRecallCardSpec[];
  reviewSchedule?: ReviewScheduleMilestone[];
  onComplete: () => void;
}

function normalizeRecall(text: string, lang: LanguageCode): string {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[.,!?，。！？、；：“”‘’"'()（）]/g, "");
  return lang === "zh" ? cleaned.replace(/\s+/g, "") : cleaned.replace(/\s+/g, " ");
}

export function MissionAndRecallBlock({
  lessonLanguage,
  title,
  mission,
  recallCards = [],
  reviewSchedule = [],
  onComplete,
}: MissionAndRecallBlockProps) {
  const [activeTab, setActiveTab] = useState<"mission" | "recall">(
    mission ? "mission" : "recall"
  );
  const [checkedTasks, setCheckedTasks] = useState<Record<number, boolean>>({});
  const [freeDraft, setFreeDraft] = useState("");
  const [freeEvaluated, setFreeEvaluated] = useState(false);
  const [showSample, setShowSample] = useState(false);

  // Final No-Hint Recall state
  const [recallInputs, setRecallInputs] = useState<Record<string, string>>({});
  const [recallChecked, setRecallChecked] = useState<Record<string, "correct" | "wrong">>({});
  const [recallRevealed, setRecallRevealed] = useState<Record<string, boolean>>({});

  const isChinese = lessonLanguage === "zh";

  const matchedKeywords = mission
    ? mission.expectedKeywords.filter((kw) =>
        kw
          .split("/")
          .map((alt) => alt.trim().toLowerCase())
          .filter(Boolean)
          .some((alt) => freeDraft.toLowerCase().includes(alt))
      )
    : [];

  const handleEvaluateFree = () => {
    setFreeEvaluated(true);
    if (matchedKeywords.length >= 1) {
      onComplete();
    }
  };

  const handleCheckRecallCard = (card: FinalRecallCardSpec) => {
    const raw = (recallInputs[card.id] ?? "").trim();
    const normalized = normalizeRecall(raw, lessonLanguage);
    const accepted = [
      card.answerNative,
      ...(card.traditional ? [card.traditional] : []),
      ...(card.acceptedAnswers ?? []),
    ].map((a) => normalizeRecall(a, lessonLanguage));

    const isCorrect = Boolean(normalized) && accepted.includes(normalized);
    setRecallChecked((prev) => ({
      ...prev,
      [card.id]: isCorrect ? "correct" : "wrong",
    }));
    setRecallRevealed((prev) => ({ ...prev, [card.id]: true }));

    if (!isCorrect) {
      const notebook = useMistakeNotebookStore.getState();
      notebook.hydrateFromStorage();
      notebook.recordMistake({
        languageCode: lessonLanguage,
        prompt: `Tự nhớ không gợi ý: ${card.promptVi}`,
        correctAnswer: card.answerNative,
        userWrongAnswer: raw || "(chưa nhớ ra)",
        explanationVi: card.grammarNoteVi ?? `Đáp án đúng là: ${card.answerNative}`,
        source: "lesson_drill",
      });
    }

    const totalChecked = Object.keys({ ...recallChecked, [card.id]: true }).length;
    if (totalChecked >= recallCards.length && recallCards.length > 0) {
      onComplete();
    }
  };

  const recallCorrectCount = Object.values(recallChecked).filter((v) => v === "correct").length;

  const roleplayHref = mission?.roleplayScenarioId
    ? `/roleplay?scenario=${encodeURIComponent(mission.roleplayScenarioId)}`
    : `/roleplay?lang=${lessonLanguage}&topic=${encodeURIComponent(mission?.scenarioTitle ?? title)}`;

  return (
    <Card className="border-primary/25 bg-card overflow-hidden">
      <CardHeader className="p-5 sm:p-6 pb-3.5 bg-gradient-to-r from-[#F2EEFF] via-card to-[#ECFDF5] dark:from-[#231D42] dark:via-card dark:to-[#132924] border-b border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <CardTitle className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl chmany-violet-gradient text-white">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{title}</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Vận dụng tự do vào tình huống thật &amp; kiểm tra trí nhớ không nhìn gợi ý.
          </p>
        </div>

        {mission && recallCards.length > 0 && (
          <div className="inline-flex items-center rounded-full border border-border bg-card p-0.5 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              aria-pressed={activeTab === "mission"}
              onClick={() => setActiveTab("mission")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all",
                activeTab === "mission"
                  ? "chmany-violet-gradient text-white shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <MessageSquare className="h-3 w-3" aria-hidden="true" />
              <span>1. Nhiệm vụ thực chiến</span>
            </button>
            <button
              type="button"
              aria-pressed={activeTab === "recall"}
              onClick={() => setActiveTab("recall")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all",
                activeTab === "recall"
                  ? "chmany-violet-gradient text-white shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Brain className="h-3 w-3" aria-hidden="true" />
              <span>2. Tự nhớ không gợi ý ({recallCards.length})</span>
            </button>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-5">
        {/* TAB 1: REAL-LIFE MISSION & FREE PRODUCTION */}
        {activeTab === "mission" && mission && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-primary/20 bg-accent/50 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                    Tình huống ngoài đời
                  </span>
                  <h4 className="text-sm sm:text-base font-extrabold text-foreground">
                    {mission.scenarioTitle}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Đối tác hội thoại: <strong className="text-foreground">{mission.partnerName}</strong> ({mission.partnerRole})
                  </p>
                </div>
                <Link
                  href={roleplayHref}
                  className="chmany-violet-gradient chmany-cta-shadow inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white transition-all hover:opacity-95"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nhập vai AI trực tiếp</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <p className="text-xs text-foreground/85 leading-relaxed">{mission.contextVi}</p>

              {/* Mission Objectives Checklist */}
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {mission.tasks.map((task, idx) => {
                  const done = Boolean(checkedTasks[idx]);
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        aria-pressed={done}
                        onClick={() =>
                          setCheckedTasks((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className={cn(
                          "w-full h-full rounded-xl border p-2.5 text-left text-xs flex items-start gap-2 transition-all",
                          done
                            ? "border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-800/50 dark:bg-emerald-950/35 dark:text-emerald-200"
                            : "border-border/80 bg-card text-foreground hover:border-primary/35"
                        )}
                      >
                        <CheckCircle2
                          className={cn(
                            "h-4 w-4 shrink-0 mt-0.5",
                            done ? "text-emerald-600" : "text-muted-foreground/50"
                          )}
                          aria-hidden="true"
                        />
                        <span className="font-semibold leading-snug">{task}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Free Sentence Production Box */}
            <div className="rounded-2xl border border-border/90 bg-muted/35 p-4 space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor={`free-prod-${title}`}
                  className="text-xs font-extrabold text-foreground flex items-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Tự viết đoạn phản xạ của riêng bạn (Free Practice)</span>
                </label>
                <p className="text-xs text-muted-foreground">{mission.freeProductionPromptVi}</p>
              </div>

              <textarea
                id={`free-prod-${title}`}
                rows={3}
                value={freeDraft}
                onChange={(e) => {
                  setFreeDraft(e.target.value);
                  if (freeEvaluated) setFreeEvaluated(false);
                }}
                placeholder={
                  isChinese
                    ? "Ví dụ: 你好！我叫明，我是越南人。很高兴认识你！"
                    : "Ví dụ: Guten Tag! Ich heiße Minh und komme aus Vietnam. Ich möchte einen Kaffee, bitte."
                }
                className="w-full rounded-xl border border-input bg-card p-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              />

              {!isChinese && (
                <GermanQuickKeysBar
                  onInsertChar={(char) => setFreeDraft((prev) => `${prev}${char}`)}
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={!freeDraft.trim()}
                    onClick={handleEvaluateFree}
                    className="h-9 gap-1.5 text-xs font-bold"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Kiểm tra độ phủ từ khóa</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setShowSample((v) => !v)}
                    className="h-9 gap-1.5 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{showSample ? "Ẩn câu mẫu bản xứ" : "Xem câu mẫu đối chiếu"}</span>
                  </Button>
                </div>

                {recallCards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("recall")}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Sang bước 2: Tự nhớ không gợi ý →
                  </button>
                )}
              </div>

              {freeEvaluated && (
                <div
                  role="status"
                  className={cn(
                    "rounded-xl border p-3.5 text-xs space-y-1.5",
                    matchedKeywords.length >= 2
                      ? "border-emerald-200 bg-emerald-50/80 text-emerald-950 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-amber-200 bg-amber-50/80 text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200"
                  )}
                >
                  <p className="font-extrabold">
                    {matchedKeywords.length >= 2
                      ? `Rất tốt! Bạn đã vận dụng ${matchedKeywords.length}/${mission.expectedKeywords.length} cụm từ trọng tâm.`
                      : `Gợi ý bổ sung: Hãy thử lồng thêm các cụm trọng tâm (${mission.expectedKeywords.join(", ")}) vào câu của bạn nhé.`}
                  </p>
                  {matchedKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {matchedKeywords.map((kw) => (
                        <Badge key={kw} variant="success" className="text-[10px]">
                          ✓ {kw}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {showSample && (
                <div className="rounded-xl border border-primary/20 bg-card p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-primary">Đoạn mẫu tự nhiên từ người bản xứ</span>
                    <AudioPronounceButton
                      text={mission.sampleResponseNative}
                      language={lessonLanguage}
                      size="xs"
                      showVoiceSettings={false}
                      label="Nghe mẫu"
                    />
                  </div>
                  <p
                    lang={lessonLanguage}
                    className={cn("font-extrabold text-foreground text-sm", isChinese && "font-chinese")}
                  >
                    {mission.sampleResponseNative}
                  </p>
                  {mission.sampleResponseTraditional && (
                    <p className="text-xs text-muted-foreground font-chinese">
                      繁體: {mission.sampleResponseTraditional}
                    </p>
                  )}
                  {mission.sampleResponsePinyin && (
                    <p className="font-mono text-[11px] text-primary">
                      {mission.sampleResponsePinyin}
                    </p>
                  )}
                  <p className="text-muted-foreground">{mission.sampleResponseVi}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: FINAL NO-HINT RECALL */}
        {activeTab === "recall" && recallCards.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Nhìn nghĩa tiếng Việt và <strong>tự nhớ lại câu gốc không nhìn đáp án</strong>. Câu sai tự lưu vào Sổ tay lỗi sai.
              </p>
              <Badge variant="secondary" className="tabular-nums">
                Đạt: {recallCorrectCount}/{recallCards.length}
              </Badge>
            </div>

            <div className="space-y-3">
              {recallCards.map((card, idx) => {
                const status = recallChecked[card.id];
                const revealed = Boolean(recallRevealed[card.id]);
                const val = recallInputs[card.id] ?? "";

                return (
                  <div
                    key={card.id}
                    className="rounded-2xl border border-border/90 bg-muted/35 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                          Thẻ kiểm tra #{idx + 1} · Không gợi ý
                        </span>
                        <p className="text-sm font-extrabold text-foreground mt-0.5">
                          {card.promptVi}
                        </p>
                      </div>
                      {status && (
                        <Badge variant={status === "correct" ? "success" : "destructive"}>
                          {status === "correct" ? "Nhớ chính xác" : "Cần ôn lại"}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={val}
                        onChange={(e) =>
                          setRecallInputs((prev) => ({ ...prev, [card.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && val.trim()) {
                            e.preventDefault();
                            handleCheckRecallCard(card);
                          }
                        }}
                        placeholder={`Gõ câu bằng ${isChinese ? "tiếng Trung" : "tiếng Đức"}...`}
                        className="flex-1 rounded-xl border border-input bg-card px-3 py-2 text-xs sm:text-sm font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleCheckRecallCard(card)}
                          className="h-9 text-xs font-bold"
                        >
                          Kiểm tra
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setRecallRevealed((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                          }
                          className="h-9 text-xs"
                        >
                          {revealed ? "Ẩn" : "Xem"}
                        </Button>
                      </div>
                    </div>

                    {revealed && (
                      <div className="rounded-xl border border-border/80 bg-card p-3 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {status === "correct" ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            ) : status === "wrong" ? (
                              <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            ) : null}
                            <span
                              lang={lessonLanguage}
                              className={cn(
                                "font-extrabold text-foreground text-sm",
                                isChinese && "font-chinese"
                              )}
                            >
                              {card.answerNative}
                            </span>
                            {card.traditional && card.traditional !== card.answerNative && (
                              <span className="text-muted-foreground font-chinese">
                                ({card.traditional})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <QuickSaveToSrsButton
                              compact
                              languageCode={lessonLanguage}
                              word={card.answerNative}
                              meaningVi={card.promptVi}
                              pronunciation={card.pronunciation}
                            />
                            <AudioPronounceButton
                              text={card.answerNative}
                              language={lessonLanguage}
                              size="xs"
                              showVoiceSettings={false}
                            />
                          </div>
                        </div>
                        {card.pronunciation && (
                          <p className="font-mono text-[11px] text-primary">{card.pronunciation}</p>
                        )}
                        {card.grammarNoteVi && (
                          <p className="text-muted-foreground">{card.grammarNoteVi}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {Object.keys(recallChecked).length > 0 && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setRecallInputs({});
                    setRecallChecked({});
                    setRecallRevealed({});
                  }}
                  className="text-xs gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Làm lại vòng tự nhớ</span>
                </Button>
              </div>
            )}
          </div>
        )}

        {/* AUTOMATIC SPACED REPETITION REVIEW SCHEDULE */}
        {reviewSchedule.length > 0 && (
          <div className="rounded-2xl border border-border/85 bg-muted/45 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                <CalendarClock className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Lịch ôn tập ngắt quãng tự động (SM-2 Review Schedule)</span>
              </span>
              <Link
                href={`/vocabulary?lang=${lessonLanguage}`}
                className="text-[11px] font-bold text-primary hover:underline"
              >
                Mở trung tâm SRS →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {reviewSchedule.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border/80 bg-card px-3 py-2.5 space-y-0.5"
                >
                  <p className="text-xs font-extrabold text-primary">{item.interval}</p>
                  <p className="text-[11px] text-muted-foreground leading-snug">{item.focusVi}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
