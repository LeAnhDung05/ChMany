"use client";

import { useEffect, useState } from "react";
import {
  Bookmark,
  BookOpenCheck,
  CheckCircle2,
  Eye,
  Trash2,
  Volume2,
  XCircle,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import {
  useMistakeNotebookStore,
  type MistakeEntry,
  type MistakeSource,
} from "@/stores/mistake-notebook-store";
import { playSpeech } from "@/lib/speech";
import { GermanQuickKeysBar } from "@/components/shared/GermanQuickKeysBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const SOURCE_LABELS: Record<MistakeSource, string> = {
  lesson_drill: "Thực chiến bài học",
  learning_loop: "Học hôm nay",
  practice: "Luyện tập",
  srs: "Ôn SRS",
  roleplay: "Thực chiến AI",
  story: "Truyện song ngữ",
};

interface MistakeNotebookPanelProps {
  activeLanguage: LanguageCode;
}

export function MistakeNotebookPanel({ activeLanguage }: MistakeNotebookPanelProps) {
  const {
    mistakes,
    savedPhrases,
    hydrateFromStorage,
    recordCorrectRecall,
    removeMistake,
    clearLanguageMistakes,
    removeSavedPhrase,
  } = useMistakeNotebookStore();

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const isGerman = activeLanguage === "de";
  const langMistakes = mistakes.filter((m) => m.languageCode === activeLanguage);
  const langPhrases = savedPhrases.filter((p) => p.languageCode === activeLanguage);

  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[.,!?，。！？]/g, "")
      .replace(/\s+/g, " ");

  const handleCheck = (item: MistakeEntry) => {
    const attempt = inputs[item.id] ?? "";
    if (!attempt.trim()) return;
    const ok = normalize(attempt) === normalize(item.correctAnswer);
    if (ok) {
      const { graduated } = recordCorrectRecall(item.id);
      setInputs((prev) => ({ ...prev, [item.id]: "" }));
      setFeedback((prev) => ({
        ...prev,
        [item.id]: {
          ok: true,
          msg: graduated
            ? "Tuyệt vời! Đúng 2 lần liên tiếp — đã gỡ khỏi Sổ lỗi sai."
            : "Chính xác (1/2)! Trả lời đúng thêm 1 lần nữa để tốt nghiệp câu này.",
        },
      }));
    } else {
      setRevealed((prev) => ({ ...prev, [item.id]: true }));
      setFeedback((prev) => ({
        ...prev,
        [item.id]: {
          ok: false,
          msg: `Chưa khớp — đáp án chuẩn là: "${item.correctAnswer}".`,
        },
      }));
    }
  };

  return (
    <div className="space-y-6" data-testid="mistake-notebook-panel">
      {/* SECTION 1: ACTIVE MISTAKE NOTEBOOK */}
      <Card className="border-border bg-card">
        <CardHeader className="p-5 pb-3.5 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-extrabold text-foreground flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-primary" />
              <span>
                Sổ Lỗi Sai Thực Chiến ({isGerman ? "Tiếng Đức" : "Tiếng Trung"}) · {langMistakes.length} câu
              </span>
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Tự động gom mọi câu bạn làm sai hoặc câu nâng cấp từ Thực chiến AI. Trả lời đúng 2 lần liên tiếp để xóa sạch lỗi!
            </p>
          </div>
          {langMistakes.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => clearLanguageMistakes(activeLanguage)}
              className="h-8 text-xs text-muted-foreground hover:text-destructive shrink-0"
            >
              Xóa tất cả
            </Button>
          )}
        </CardHeader>

        <CardContent className="p-5">
          {langMistakes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-muted/35 p-8 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-primary mx-auto" />
              <p className="text-sm font-bold text-foreground">
                Sổ lỗi sai {isGerman ? "Tiếng Đức" : "Tiếng Trung"} đang sạch bóng!
              </p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Khi bạn làm bài ghép câu, luyện kỹ năng hoặc trò chuyện với AI Roleplay, các câu sai hoặc cần diễn đạt mượt hơn sẽ tự động xuất hiện tại đây để ôn lại.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {langMistakes.map((item) => {
                const fb = feedback[item.id];
                const isRevealed = Boolean(revealed[item.id]);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px] font-bold">
                            {SOURCE_LABELS[item.source]}
                          </Badge>
                          <span className="text-[10px] font-bold text-[#B85D38] dark:text-[#E59872]">
                            Sai {item.missCount} lần
                          </span>
                          <span className="text-[10px] font-semibold text-primary">
                            · Đúng liên tiếp: {item.correctStreak}/2
                          </span>
                        </div>
                        <p className="text-sm font-bold text-foreground leading-snug">
                          {item.prompt}
                        </p>
                        {item.userWrongAnswer && (
                          <p className="text-xs text-muted-foreground">
                            Lần trước bạn chọn/gõ:{" "}
                            <span className="line-through text-destructive">
                              {item.userWrongAnswer}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => playSpeech(item.correctAnswer, activeLanguage)}
                          aria-label="Nghe đáp án chuẩn"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground hover:text-primary"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMistake(item.id)}
                          aria-label="Xóa khỏi sổ lỗi sai"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Active Recall Check Input */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={inputs[item.id] ?? ""}
                        onChange={(e) =>
                          setInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleCheck(item);
                          }
                        }}
                        placeholder={
                          isGerman
                            ? "Gõ lại câu/từ tiếng Đức chuẩn..."
                            : "Gõ lại câu/từ tiếng Trung chuẩn..."
                        }
                        className="h-9 flex-1 rounded-xl border border-input bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleCheck(item)}
                          disabled={!(inputs[item.id] ?? "").trim()}
                          className="h-9 text-xs"
                        >
                          Kiểm tra
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setRevealed((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="h-9 text-xs gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{isRevealed ? "Ẩn đáp án" : "Xem đáp án"}</span>
                        </Button>
                      </div>
                    </div>

                    {isGerman && (
                      <GermanQuickKeysBar
                        compact
                        onInsertChar={(char) =>
                          setInputs((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? "") + char }))
                        }
                      />
                    )}

                    {isRevealed && (
                      <div className="rounded-xl border border-primary/25 bg-accent/55 px-3 py-2 text-xs space-y-1">
                        <div>
                          <span className="font-bold text-primary">Đáp án chuẩn: </span>
                          <span
                            lang={activeLanguage}
                            className={cn(
                              "font-extrabold text-foreground",
                              !isGerman && "font-chinese text-sm"
                            )}
                          >
                            {item.correctAnswer}
                          </span>
                        </div>
                        {item.explanationVi && (
                          <p className="text-muted-foreground">{item.explanationVi}</p>
                        )}
                      </div>
                    )}

                    {fb && (
                      <div
                        className={cn(
                          "flex items-center gap-1.5 text-xs font-semibold",
                          fb.ok ? "text-primary" : "text-destructive"
                        )}
                      >
                        {fb.ok ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span>{fb.msg}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* SECTION 2: QUICK-SAVED PHRASES FROM LESSONS / ROLEPLAY / STORIES */}
      <Card className="border-border bg-card">
        <CardHeader className="p-5 pb-3 border-b border-border/70">
          <CardTitle className="text-base font-extrabold text-foreground flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-primary" />
            <span>
              Cụm từ &amp; mẫu câu bạn vừa lưu ({langPhrases.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          {langPhrases.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Chưa có cụm từ lưu nhanh nào cho {isGerman ? "Tiếng Đức" : "Tiếng Trung"}. Khi học bài hoặc chat Thực chiến AI, bấm nút <strong>+ Lưu SRS</strong> để ghim cụm từ hay tại đây.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {langPhrases.map((phrase) => (
                <div
                  key={phrase.id}
                  className="rounded-2xl border border-border bg-muted/30 p-3.5 flex items-start justify-between gap-2.5"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {phrase.article && (
                        <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-primary">
                          {phrase.article}
                        </span>
                      )}
                      <span
                        lang={activeLanguage}
                        className={cn(
                          "text-sm font-extrabold text-foreground",
                          !isGerman && "font-chinese text-base"
                        )}
                      >
                        {phrase.word}
                      </span>
                    </div>
                    {phrase.pronunciation && (
                      <p className="text-[11px] font-mono text-primary">{phrase.pronunciation}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{phrase.meaningVi}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => playSpeech(phrase.word, activeLanguage)}
                      aria-label={`Nghe ${phrase.word}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-foreground hover:text-primary"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedPhrase(phrase.id)}
                      aria-label={`Gỡ ${phrase.word}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
