"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  Zap,
} from "lucide-react";
import type { RoleplayScenario } from "@/lib/roleplay/scenarios";
import type {
  RoleplayCustomContext,
  RoleplaySuggestedReply,
  RoleplayTurnResponse,
} from "@/services/ai/roleplay-service";
import { playSpeech, stopSpeech } from "@/lib/speech";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { useAuthStore } from "@/stores/auth-store";
import { useStudyPreferencesStore } from "@/stores/study-preferences-store";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { GermanQuickKeysBar } from "@/components/shared/GermanQuickKeysBar";
import { QuickSaveToSrsButton } from "@/components/shared/QuickSaveToSrsButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ChatTurnItem {
  id: string;
  role: "assistant" | "user";
  native: string;
  traditional?: string;
  pinyin?: string;
  translationVi?: string;
  feedbackVi?: string;
  betterNativePhrase?: string;
}

interface SpeechRecEventLike {
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

interface SpeechRecInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface RoleplaySessionStudioProps {
  scenario: RoleplayScenario;
  customContext?: RoleplayCustomContext;
  onBack?: () => void;
}

export function RoleplaySessionStudio({
  scenario,
  customContext,
  onBack,
}: RoleplaySessionStudioProps) {
  const { user } = useAuthStore();
  const { hidePinyin, toggleHidePinyin, hydrateFromStorage } = useStudyPreferencesStore();
  const { recordMistake } = useMistakeNotebookStore();

  const isGerman = scenario.languageCode === "de";
  const chineseScript = user?.preferredChineseScript ?? "simplified";

  // Support mode: "scaffolded" (Có phao — A1/HSK1) vs "real" (Thực chiến — ẩn dịch & gợi ý)
  const [supportMode, setSupportMode] = useState<"scaffolded" | "real">("scaffolded");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [revealedTranslations, setRevealedTranslations] = useState<Record<string, boolean>>({});

  const [turns, setTurns] = useState<ChatTurnItem[]>(() => [
    {
      id: "opening",
      role: "assistant",
      native: scenario.openingLine.native,
      traditional: scenario.openingLine.traditional,
      pinyin: scenario.openingLine.pinyin,
      translationVi: scenario.openingLine.translationVi,
    },
  ]);
  const [completedMissionIds, setCompletedMissionIds] = useState<string[]>([]);
  const [suggestedReplies, setSuggestedReplies] = useState<RoleplaySuggestedReply[]>(() =>
    scenario.missions.slice(0, 2).map((m) => ({
      native: m.hintNative,
      traditional: m.hintTraditional,
      pinyin: m.hintPinyin,
      meaningVi: m.labelVi,
    }))
  );
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [providerLabel, setProviderLabel] = useState<"gemini" | "fallback" | null>(null);
  const [finalScore, setFinalScore] = useState<RoleplayTurnResponse["finalScore"] | null>(null);
  const [xpAwarded, setXpAwarded] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecInstanceLike | null>(null);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  // Reset session when scenario changes
  useEffect(() => {
    stopSpeech();
    setTurns([
      {
        id: `opening_${scenario.id}`,
        role: "assistant",
        native: scenario.openingLine.native,
        traditional: scenario.openingLine.traditional,
        pinyin: scenario.openingLine.pinyin,
        translationVi: scenario.openingLine.translationVi,
      },
    ]);
    setCompletedMissionIds([]);
    setSuggestedReplies(
      scenario.missions.slice(0, 2).map((m) => ({
        native: m.hintNative,
        traditional: m.hintTraditional,
        pinyin: m.hintPinyin,
        meaningVi: m.labelVi,
      }))
    );
    setInputValue("");
    setErrorMsg(null);
    setProviderLabel(null);
    setFinalScore(null);
    setXpAwarded(false);
    setRevealedTranslations({});
  }, [scenario]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns, isSending]);

  useEffect(() => {
    return () => {
      stopSpeech();
      recognitionRef.current?.stop();
    };
  }, []);

  const formatText = (native: string, traditional?: string) => {
    if (!isGerman && chineseScript === "traditional" && traditional) {
      return traditional;
    }
    return native;
  };

  const speakLine = (text: string, rate = 0.95) => {
    playSpeech(text, scenario.languageCode, rate, undefined, {
      variant: !isGerman && chineseScript === "traditional" ? "taiwan" : "standard",
    });
  };

  const handleToggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstanceLike;
      webkitSpeechRecognition?: new () => SpeechRecInstanceLike;
    };
    const SpeechRecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecCtor) {
      setErrorMsg("Trình duyệt hiện tại chưa hỗ trợ thu âm giọng nói — bạn hãy nhập trực tiếp nhé.");
      return;
    }

    setErrorMsg(null);
    const rec = new SpeechRecCtor();
    rec.lang = isGerman ? "de-DE" : chineseScript === "traditional" ? "zh-TW" : "zh-CN";
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInputValue(transcript);
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
    };
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const awardCompletionXp = async (score: number) => {
    if (xpAwarded || !user) return;
    setXpAwarded(true);
    try {
      await browserLearningClient.awardPracticeXp({
        amount: 30,
        source: "speaking_practice",
        descriptionVi: `Hoàn thành Thực chiến AI: ${scenario.titleVi} (${score}/100)`,
        idempotencyKey: `roleplay:${scenario.id}:${new Date().toISOString().slice(0, 10)}`,
        metadata: { scenarioId: scenario.id, languageCode: scenario.languageCode, score },
      });
    } catch {
      // Non-blocking XP reward
    }
  };

  const sendTurn = async (rawMessage: string, forceFinish = false) => {
    const message = rawMessage.trim();
    if (!message || isSending) return;

    setErrorMsg(null);
    setIsSending(true);
    const userTurnId = `user_${Date.now()}`;
    const optimisticUserTurn: ChatTurnItem = {
      id: userTurnId,
      role: "user",
      native: message,
    };
    const historyPayload = turns.map((t) => ({
      role: t.role,
      content: formatText(t.native, t.traditional),
    }));

    setTurns((prev) => [...prev, optimisticUserTurn]);
    setInputValue("");

    try {
      const res = await fetch("/api/ai/roleplay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: scenario.languageCode,
          scenarioId: customContext ? undefined : scenario.id,
          customContext,
          userMessage: message,
          history: historyPayload,
          completedMissionIds,
          chineseScript,
          forceFinish,
        }),
      });

      const payload = (await res.json()) as {
        success?: boolean;
        data?: RoleplayTurnResponse;
        error?: string;
      };

      if (!res.ok || !payload.data) {
        throw new Error(payload.error || "Không thể kết nối phòng thực chiến AI.");
      }

      const data = payload.data;
      setProviderLabel(data.provider);
      setCompletedMissionIds(data.completedMissionIds);
      setSuggestedReplies(data.suggestedReplies ?? []);

      // Attach coaching tip to the learner's just-sent bubble, and append AI's reply
      const aiTurn: ChatTurnItem = {
        id: `ai_${Date.now()}`,
        role: "assistant",
        native: data.replyNative,
        traditional: data.replyTraditional,
        pinyin: data.replyPinyin,
        translationVi: data.replyTranslationVi,
      };

      setTurns((prev) =>
        prev
          .map((t) =>
            t.id === userTurnId
              ? {
                  ...t,
                  feedbackVi: data.naturalFeedbackVi,
                  betterNativePhrase: data.betterNativePhrase,
                }
              : t
          )
          .concat(aiTurn)
      );

      // Save native upgrade phrase to mistake notebook if it improves user's phrasing significantly
      if (data.betterNativePhrase && data.betterNativePhrase.trim().toLowerCase() !== message.toLowerCase()) {
        recordMistake({
          languageCode: scenario.languageCode,
          prompt: `Diễn đạt tự nhiên hơn trong tình huống "${scenario.titleVi}"`,
          correctAnswer: data.betterNativePhrase,
          userWrongAnswer: message,
          explanationVi: data.naturalFeedbackVi,
          source: "roleplay",
        });
      }

      if (autoSpeak) {
        speakLine(formatText(data.replyNative, data.replyTraditional));
      }

      if (data.isScenarioComplete && data.finalScore) {
        setFinalScore(data.finalScore);
        void awardCompletionXp(data.finalScore.overall);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Đã có lỗi xảy ra khi gửi lượt hội thoại.");
      setTurns((prev) => prev.filter((t) => t.id !== userTurnId));
      setInputValue(message);
    } finally {
      setIsSending(false);
    }
  };

  const nativeUpgrades = useMemo(
    () =>
      turns.filter(
        (t) => t.role === "user" && Boolean(t.betterNativePhrase)
      ),
    [turns]
  );

  const missionProgressPercent = Math.round(
    (completedMissionIds.length / Math.max(1, scenario.missions.length)) * 100
  );

  return (
    <div className="space-y-5" data-testid="roleplay-session-studio">
      {/* Top Scenario Header & Mode Controls */}
      <div className="rounded-3xl border border-border bg-card p-4 sm:p-5 shadow-[0_1px_2px_rgba(31,29,26,0.04)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {onBack && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBack}
                  className="h-7 px-2.5 text-xs gap-1"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Đổi tình huống</span>
                </Button>
              )}
              <Badge variant="outline" className="text-[10px] font-bold">
                {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} · {scenario.levelCode}
              </Badge>
              <Badge variant="secondary" className="text-[10px] font-bold">
                Vai đối thoại: {scenario.aiRoleVi}
              </Badge>
              {providerLabel && (
                <span className="text-[10px] font-semibold text-muted-foreground">
                  {providerLabel === "gemini" ? "· Gemini AI Live" : "· Chế độ thực hành offline"}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground">
              {scenario.titleVi}
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">{scenario.settingVi}</p>
          </div>

          {/* Support Mode Switch: Có phao vs Thực chiến */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-2xl border border-border bg-muted p-1"
              role="group"
              aria-label="Chọn mức hỗ trợ hội thoại"
            >
              <button
                type="button"
                data-testid="roleplay-mode-scaffolded"
                aria-pressed={supportMode === "scaffolded"}
                onClick={() => setSupportMode("scaffolded")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                  supportMode === "scaffolded"
                    ? "bg-card text-primary shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Có phao</span>
              </button>
              <button
                type="button"
                data-testid="roleplay-mode-real"
                aria-pressed={supportMode === "real"}
                onClick={() => setSupportMode("real")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                  supportMode === "real"
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>Thực chiến</span>
              </button>
            </div>

            {!isGerman && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid="roleplay-pinyin-toggle"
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
              onClick={() => setAutoSpeak((v) => !v)}
              className="h-8 text-xs gap-1.5"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{autoSpeak ? "Tự phát âm: Bật" : "Tự phát âm: Tắt"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interactive Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT (8 cols): Live 2-Way Conversation */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="border-border bg-card overflow-hidden">
            <CardContent className="p-4 sm:p-5 space-y-4 max-h-[540px] overflow-y-auto">
              {turns.map((turn) => {
                const isAi = turn.role === "assistant";
                const displayNative = formatText(turn.native, turn.traditional);
                const showTranslation =
                  supportMode === "scaffolded" || Boolean(revealedTranslations[turn.id]);
                const showPinyin = !isGerman && !hidePinyin && supportMode === "scaffolded" && Boolean(turn.pinyin);

                return (
                  <div
                    key={turn.id}
                    className={cn(
                      "flex flex-col gap-1.5",
                      isAi ? "items-start" : "items-end"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 space-y-1.5 border",
                        isAi
                          ? "bg-muted/70 border-border text-foreground rounded-tl-sm"
                          : "bg-primary text-primary-foreground border-primary rounded-tr-sm"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <p
                          lang={scenario.languageCode}
                          className={cn(
                            "text-sm font-semibold leading-relaxed",
                            !isGerman && "font-chinese text-base"
                          )}
                        >
                          {displayNative}
                        </p>
                        {isAi && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakLine(displayNative, 0.95)}
                              aria-label="Nghe câu đối thoại"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-foreground hover:text-primary transition-colors"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => speakLine(displayNative, 0.72)}
                              title="Nghe chậm 0.72x"
                              aria-label="Nghe chậm"
                              className="inline-flex h-7 px-1.5 items-center justify-center rounded-full border border-border bg-card text-[10px] font-bold text-muted-foreground hover:text-primary"
                            >
                              0.7x
                            </button>
                          </div>
                        )}
                      </div>

                      {isAi && showPinyin && (
                        <p className="text-xs font-medium text-primary">{turn.pinyin}</p>
                      )}

                      {isAi && turn.translationVi && (
                        showTranslation ? (
                          <p className="text-xs text-muted-foreground border-t border-border/60 pt-1.5">
                            {turn.translationVi}
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedTranslations((prev) => ({ ...prev, [turn.id]: true }))
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline pt-0.5"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Xem dịch tiếng Việt</span>
                          </button>
                        )
                      )}
                    </div>

                    {/* Naturalness Coaching Feedback under Learner Bubble */}
                    {!isAi && (turn.feedbackVi || turn.betterNativePhrase) && (
                      <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl border border-border bg-card px-3.5 py-2.5 text-xs space-y-1.5 shadow-2xs">
                        {turn.feedbackVi && (
                          <p className="text-muted-foreground leading-relaxed">
                            <span className="font-bold text-primary">Góp ý: </span>
                            {turn.feedbackVi}
                          </p>
                        )}
                        {turn.betterNativePhrase && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent/60 px-2.5 py-1.5">
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                                Người bản xứ hay nói:
                              </span>
                              <span
                                lang={scenario.languageCode}
                                className={cn(
                                  "font-bold text-foreground",
                                  !isGerman && "font-chinese text-sm"
                                )}
                              >
                                {turn.betterNativePhrase}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => speakLine(turn.betterNativePhrase!)}
                                aria-label="Nghe câu bản xứ gợi ý"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-foreground hover:text-primary"
                              >
                                <Volume2 className="h-3 w-3" />
                              </button>
                              <QuickSaveToSrsButton
                                compact
                                languageCode={scenario.languageCode}
                                word={turn.betterNativePhrase}
                                meaningVi={`Mẫu câu tự nhiên (${scenario.titleVi})`}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground px-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span>{scenario.aiRoleVi} đang phản hồi...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </CardContent>

            {/* Scaffolded Suggested Replies (visible in Có phao mode before completion) */}
            {!finalScore && supportMode === "scaffolded" && suggestedReplies.length > 0 && (
              <div className="border-t border-border bg-muted/40 px-4 py-3 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span>Gợi ý câu đáp (chạm để điền nhanh hoặc sửa theo ý bạn):</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestedReplies.map((reply, idx) => {
                    const text = formatText(reply.native, reply.traditional);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setInputValue(text)}
                        className="rounded-xl border border-border bg-card px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-accent/50"
                      >
                        <div
                          lang={scenario.languageCode}
                          className={cn(
                            "text-xs font-bold text-foreground",
                            !isGerman && "font-chinese text-sm"
                          )}
                        >
                          {text}
                        </div>
                        {!isGerman && !hidePinyin && reply.pinyin && (
                          <div className="text-[10px] font-medium text-primary">{reply.pinyin}</div>
                        )}
                        {reply.meaningVi && (
                          <div className="text-[10px] text-muted-foreground">{reply.meaningVi}</div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Composer Bar */}
            {!finalScore && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendTurn(inputValue, false);
                }}
                className="border-t border-border bg-card p-3.5 sm:p-4 space-y-2.5"
              >
                {errorMsg && (
                  <p className="text-xs font-medium text-destructive">{errorMsg}</p>
                )}

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={isListening ? "destructive" : "outline"}
                    size="icon"
                    onClick={handleToggleMic}
                    aria-label={isListening ? "Dừng thu âm" : "Nói bằng micro"}
                    className="h-10 w-10 shrink-0 rounded-xl"
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </Button>

                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={
                      isListening
                        ? "Đang lắng nghe giọng nói của bạn..."
                        : isGerman
                          ? "Nhập hoặc nói câu tiếng Đức của bạn..."
                          : "Nhập hoặc nói câu tiếng Trung của bạn..."
                    }
                    data-testid="roleplay-input"
                    className="h-10 flex-1 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    disabled={isSending}
                  />

                  <Button
                    type="submit"
                    disabled={isSending || !inputValue.trim()}
                    data-testid="roleplay-send"
                    className="h-10 px-4 gap-1.5 shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Gửi</span>
                  </Button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {isGerman ? (
                    <GermanQuickKeysBar
                      compact
                      onInsertChar={(char) => setInputValue((prev) => prev + char)}
                    />
                  ) : (
                    <span className="text-[11px] text-muted-foreground">
                      Mẹo: Bạn có thể bấm nút micro để nói trực tiếp tiếng Trung ({chineseScript === "traditional" ? "Phồn thể" : "Giản thể"}).
                    </span>
                  )}

                  {turns.filter((t) => t.role === "user").length >= 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isSending}
                      onClick={() =>
                        void sendTurn(
                          inputValue.trim() || (isGerman ? "Vielen Dank, auf Wiedersehen!" : "谢谢，再见！"),
                          true
                        )
                      }
                      className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1"
                    >
                      <Flag className="h-3 w-3" />
                      <span>Kết thúc & Chấm điểm</span>
                    </Button>
                  )}
                </div>
              </form>
            )}
          </Card>

          {/* Debrief Summary Card on Scenario Completion */}
          {finalScore && (
            <Card
              data-testid="roleplay-debrief-card"
              className="border-primary/35 bg-card shadow-sm overflow-hidden"
            >
              <CardHeader className="p-5 pb-3 bg-accent/55 border-b border-border flex flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-extrabold text-foreground">
                      Hoàn thành Thực chiến AI (+30 XP)
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">{finalScore.summaryVi}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-extrabold text-primary tabular-nums">
                    {finalScore.overall}/100
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Tổng điểm
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-border bg-muted/45 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Hoàn thành mục tiêu
                    </div>
                    <div className="mt-1 text-lg font-extrabold text-primary tabular-nums">
                      {finalScore.missionCompletion}% ({completedMissionIds.length}/{scenario.missions.length})
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-muted/45 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Độ tự nhiên giao tiếp
                    </div>
                    <div className="mt-1 text-lg font-extrabold text-[#B85D38] dark:text-[#E59872] tabular-nums">
                      {finalScore.naturalness}/100
                    </div>
                  </div>
                </div>

                {nativeUpgrades.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-foreground">
                      Câu nói nâng cấp theo cách người bản xứ (đã lưu vào Sổ lỗi sai để ôn lại):
                    </p>
                    <div className="space-y-2">
                      {nativeUpgrades.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-border bg-muted/35 p-3 text-xs space-y-1"
                        >
                          <div className="text-muted-foreground line-through">{item.native}</div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              lang={scenario.languageCode}
                              className={cn(
                                "font-bold text-primary",
                                !isGerman && "font-chinese text-sm"
                              )}
                            >
                              → {item.betterNativePhrase}
                            </span>
                            <QuickSaveToSrsButton
                              compact
                              languageCode={scenario.languageCode}
                              word={item.betterNativePhrase!}
                              meaningVi={`Nâng cấp hội thoại: ${scenario.titleVi}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setSupportMode("real");
                      setTurns([
                        {
                          id: `restart_${Date.now()}`,
                          role: "assistant",
                          native: scenario.openingLine.native,
                          traditional: scenario.openingLine.traditional,
                          pinyin: scenario.openingLine.pinyin,
                          translationVi: scenario.openingLine.translationVi,
                        },
                      ]);
                      setCompletedMissionIds([]);
                      setFinalScore(null);
                      setXpAwarded(false);
                    }}
                    className="gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Chơi lại chế độ Thực chiến (không phao)</span>
                  </Button>
                  {onBack && (
                    <Button type="button" variant="outline" size="sm" onClick={onBack}>
                      Chọn tình huống tiếp theo
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* RIGHT (4 cols): Live Mission Checklist + Useful Phrases to Save to SRS */}
        <div className="lg:col-span-4 space-y-4">
          {/* Mission Checklist Card */}
          <Card className="border-border bg-card">
            <CardHeader className="p-4 pb-2.5 border-b border-border/70">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-extrabold text-foreground">
                  Nhiệm vụ hội thoại
                </CardTitle>
                <span
                  data-testid="roleplay-mission-counter"
                  className="text-xs font-extrabold text-primary tabular-nums"
                >
                  {completedMissionIds.length}/{scenario.missions.length} xong
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="warm-progress-gradient h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(6, missionProgressPercent)}%` }}
                />
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5">
              {scenario.missions.map((mission, idx) => {
                const done = completedMissionIds.includes(mission.id);
                return (
                  <div
                    key={mission.id}
                    className={cn(
                      "rounded-2xl border p-3 transition-colors space-y-1",
                      done
                        ? "border-primary/35 bg-accent/65"
                        : "border-border bg-muted/35"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
                      )}
                      <span
                        className={cn(
                          "text-xs font-semibold leading-snug",
                          done ? "text-foreground line-through opacity-80" : "text-foreground"
                        )}
                      >
                        {idx + 1}. {mission.labelVi}
                      </span>
                    </div>
                    {!done && supportMode === "scaffolded" && (
                      <p
                        lang={scenario.languageCode}
                        className={cn(
                          "pl-6 text-[11px] text-muted-foreground",
                          !isGerman && "font-chinese"
                        )}
                      >
                        Gợi ý: {formatText(mission.hintNative, mission.hintTraditional)}
                      </p>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Useful Phrases with 1-Click Audio & + Lưu SRS */}
          {scenario.usefulPhrases.length > 0 && (
            <Card className="border-border bg-card">
              <CardHeader className="p-4 pb-2.5 border-b border-border/70">
                <CardTitle className="text-sm font-extrabold text-foreground">
                  Cụm từ sinh tồn (chạm để lưu SRS)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2.5">
                {scenario.usefulPhrases.map((phrase, idx) => {
                  const text = formatText(phrase.native, phrase.traditional);
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-border bg-muted/30 p-3 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {phrase.article && (
                              <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-primary">
                                {phrase.article}
                              </span>
                            )}
                            <span
                              lang={scenario.languageCode}
                              className={cn(
                                "text-xs font-bold text-foreground",
                                !isGerman && "font-chinese text-sm"
                              )}
                            >
                              {text}
                            </span>
                          </div>
                          {!isGerman && !hidePinyin && phrase.pinyin && (
                            <p className="text-[11px] text-primary font-medium">{phrase.pinyin}</p>
                          )}
                          <p className="text-[11px] text-muted-foreground">{phrase.meaningVi}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakLine(text)}
                          aria-label={`Nghe ${text}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground hover:text-primary"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <QuickSaveToSrsButton
                        compact
                        languageCode={scenario.languageCode}
                        word={text}
                        meaningVi={phrase.meaningVi}
                        pronunciation={phrase.pinyin}
                        article={phrase.article}
                      />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
