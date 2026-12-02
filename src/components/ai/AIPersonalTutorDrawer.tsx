"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  Send,
  X,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Wand2,
} from "lucide-react";

interface AIPersonalTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  lessonId?: string;
}

export function AIPersonalTutorDrawer({
  isOpen,
  onClose,
  initialQuery,
  lessonId,
}: AIPersonalTutorDrawerProps) {
  const { activeLanguage } = useRouteLanguage();
  const [tab, setTab] = useState<"chat" | "sentence">("chat");
  const [mounted, setMounted] = useState(false);

  // Chat State
  const [inputQuery, setInputQuery] = useState(initialQuery || "");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    {
      role: "user" | "assistant";
      content: string;
      citations?: { type: string; id: string; title: string; url?: string }[];
      followUps?: string[];
    }[]
  >([
    {
      role: "assistant",
      content:
        activeLanguage === "de"
          ? `Hallo! Mình là Trợ Lý Gia Sư Tiếng Đức ${siteConfig.name}. Bạn có thắc mắc gì về ngữ pháp (Akkusativ, Dativ, Perfekt), mạo từ der/die/das hay muốn luyện tập gì hôm nay?`
          : `你好！Mình là Trợ Lý Học Tiếng Trung ${siteConfig.name}. Bạn cần giải thích chữ Hán, Pinyin, thanh điệu hay cấu trúc ngữ pháp nào?`,
      followUps:
        activeLanguage === "de"
          ? ["Giải thích cách Akkusativ", "Phân biệt der, die, das", "Quy tắc vị trí động từ"]
          : ["Quy tắc biến điệu thanh 3", "Cấu trúc câu chữ 是", "Phân biệt lượng từ 个 và 位"],
    },
  ]);

  // Sentence Correction State
  const [sentenceInput, setSentenceInput] = useState("");
  const [sentenceLoading, setSentenceLoading] = useState(false);
  const [sentenceResult, setSentenceResult] = useState<{
    isCorrect: boolean;
    original: string;
    suggested: string;
    detailedAnalysisVi: string;
    ruleCitations: string[];
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle ESC key to close modal & prevent background scrolling
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsg = textToSend.trim();
    setInputQuery("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          language: activeLanguage,
          currentLevel: "A1",
          lessonId,
          userQuery: userMsg,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: json.data.reply,
              citations: json.data.citations,
              followUps: json.data.suggestedFollowUps,
            },
          ]);
        }
      }
    } catch (err) {
      console.error("Failed to query AI Tutor:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckSentence = async () => {
    if (!sentenceInput.trim() || sentenceLoading) return;
    setSentenceLoading(true);
    setSentenceResult(null);

    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "sentence_correction",
          language: activeLanguage,
          currentLevel: "A1",
          sentence: sentenceInput.trim(),
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setSentenceResult(json.data);
        }
      }
    } catch (err) {
      console.error("Sentence check error:", err);
    } finally {
      setSentenceLoading(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in cursor-pointer select-auto"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative flex h-[88vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-700 to-indigo-800 p-4 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white shadow-inner">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm">Gia Sư AI ChMany</h3>
                <Badge className="bg-emerald-500/30 text-emerald-100 border-none text-[10px] py-0 px-1.5">
                  Grounded RAG
                </Badge>
              </div>
              <p className="text-[11px] text-indigo-200">
                {activeLanguage === "de" ? "🇩🇪 Tiếng Đức CEFR A1-C2" : "🇨🇳 Tiếng Trung HSK & TOCFL"} • Giải thích bằng tiếng Việt
              </p>
            </div>
          </div>

          {/* Prominent Close Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            className="flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/35 px-3 py-1.5 text-xs font-bold text-white transition-all cursor-pointer border border-white/20 select-none shadow-sm"
            title="Đóng cửa sổ (Phím Esc hoặc click bên ngoài)"
            aria-label="Đóng cửa sổ Gia Sư AI"
          >
            <X className="h-4 w-4" />
            <span>Đóng (Esc)</span>
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-100 bg-slate-50/70 p-1.5 text-xs font-semibold shrink-0">
          <button
            type="button"
            onClick={() => setTab("chat")}
            className={`flex-1 rounded-lg py-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === "chat" ? "bg-white text-indigo-700 shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Hỏi Đáp & Giảng Giải Ngữ Pháp</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("sentence")}
            className={`flex-1 rounded-lg py-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === "sentence" ? "bg-white text-indigo-700 shadow-sm font-bold" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Sửa Lỗi Câu Văn (Writing AI)</span>
          </button>
        </div>

        {/* Tab 1: Chat Mode */}
        {tab === "chat" && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.role === "assistant" && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 text-xs font-bold mt-0.5">
                      AI
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 ${
                    m.role === "user"
                      ? "bg-primary text-white rounded-tr-none font-medium"
                      : "bg-slate-100/80 text-slate-800 rounded-tl-none border border-slate-200/50"
                  }`}>
                    <p className="whitespace-pre-line">{m.content}</p>

                    {/* Citations */}
                    {m.citations && m.citations.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/60 space-y-1">
                        <span className="font-bold text-[10px] uppercase text-indigo-800 block">
                          Tài liệu & Bài học liên quan trên ChMany:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {m.citations.map((c, cIdx) => (
                            <Link
                              key={cIdx}
                              href={c.url || "#"}
                              onClick={onClose}
                              className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200 hover:bg-indigo-50 shadow-sm"
                            >
                              <BookOpen className="h-3 w-3" />
                              <span>{c.title}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Follow up suggestions */}
                    {m.followUps && m.followUps.length > 0 && (
                      <div className="mt-2.5 pt-2 flex flex-wrap gap-1.5">
                        {m.followUps.map((fu, fuIdx) => (
                          <button
                            key={fuIdx}
                            type="button"
                            onClick={() => handleSendMessage(fu)}
                            className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-medium text-slate-700 border border-slate-200 hover:border-indigo-400 hover:text-indigo-700 transition-colors cursor-pointer"
                          >
                            💡 {fu}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 italic">
                  <div className="h-2 w-2 rounded-full bg-indigo-600 animate-ping" />
                  <span>Trợ Lý Gia Sư ChMany đang tra cứu giáo trình và soạn câu trả lời...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="border-t border-slate-200 p-3 bg-white shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <Input
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder={
                    activeLanguage === "de"
                      ? "Hỏi về ngữ pháp, chia động từ tiếng Đức, mạo từ der/die/das..."
                      : "Hỏi về chữ Hán, Pinyin, ngữ pháp câu chữ 是, lượng từ..."
                  }
                  className="text-xs h-10 rounded-xl"
                />
                <Button
                  type="submit"
                  disabled={loading || !inputQuery.trim()}
                  className="h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: Sentence Correction Mode */}
        {tab === "sentence" && (
          <div className="flex flex-1 flex-col overflow-y-auto p-6 space-y-5">
            <div>
              <h4 className="font-bold text-sm text-slate-900">
                Kiểm tra & Sửa lỗi câu {activeLanguage === "de" ? "Tiếng Đức" : "Tiếng Trung"}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Nhập câu văn của bạn để Trợ lý AI phân tích vị trí động từ, ngữ pháp, mạo từ và gợi ý diễn đạt chuẩn người bản xứ.
              </p>
            </div>

            <div className="space-y-3">
              <textarea
                rows={3}
                value={sentenceInput}
                onChange={(e) => setSentenceInput(e.target.value)}
                placeholder={
                  activeLanguage === "de"
                    ? "Ví dụ: Ich will lernen Deutsch (Nhập câu tiếng Đức của bạn...)"
                    : "Ví dụ: 我很喜欢看很多书 (Nhập câu tiếng Trung của bạn...)"
                }
                className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />

              <div className="flex justify-between items-center">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSentenceInput(
                        activeLanguage === "de" ? "Ich will lernen Deutsch" : "我很喜欢看很多书"
                      )
                    }
                    className="text-[11px] text-primary hover:underline font-medium cursor-pointer"
                  >
                    Thử câu mẫu lỗi ➔
                  </button>
                </div>

                <Button
                  type="button"
                  onClick={handleCheckSentence}
                  disabled={sentenceLoading || !sentenceInput.trim()}
                  className="text-xs font-semibold h-9 px-4 bg-primary hover:bg-primary/90 text-white gap-1.5 cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>{sentenceLoading ? "Đang phân tích..." : "Phân tích câu văn"}</span>
                </Button>
              </div>
            </div>

            {sentenceResult && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-4 animate-in fade-in">
                <div className="flex items-center gap-2">
                  {sentenceResult.isCorrect ? (
                    <Badge variant="success" className="gap-1 py-1 text-xs font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Câu văn chính xác hoàn toàn</span>
                    </Badge>
                  ) : (
                    <Badge variant="warning" className="gap-1 py-1 text-xs font-bold">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Phát hiện lỗi ngữ pháp cần cải thiện</span>
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <span className="font-semibold text-slate-400 block mb-1">Câu gốc của bạn:</span>
                    <p className="font-medium text-slate-800">{sentenceResult.original}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
                    <span className="font-bold text-emerald-800 block mb-1">Gợi ý chuẩn xác:</span>
                    <p className="font-bold text-emerald-950">{sentenceResult.suggested}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-white p-4 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <span className="font-bold text-slate-900 block mb-1">Giải thích sư phạm:</span>
                  <p>{sentenceResult.detailedAnalysisVi}</p>

                  {sentenceResult.ruleCitations.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 items-center">
                      <span className="font-bold text-[10px] text-slate-500 uppercase">Quy tắc liên quan:</span>
                      {sentenceResult.ruleCitations.map((rc, rIdx) => (
                        <span
                          key={rIdx}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                        >
                          {rc}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
