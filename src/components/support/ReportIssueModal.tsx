"use client";

import { useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { IssueCategory, IssueContextType, LanguageCode } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Flag,
  AlertCircle,
  CheckCircle2,
  Send,
  HelpCircle,
  FileQuestion,
  Volume2,
  SpellCheck,
  Bug,
  MessageSquare,
} from "lucide-react";

interface ReportIssueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contextType?: IssueContextType;
  contextId?: string;
  contextTitle?: string;
  language?: LanguageCode;
  targetLevel?: string;
}

const CATEGORY_OPTIONS: { id: IssueCategory; label: string; icon: any }[] = [
  { id: "wrong_answer", label: "Sai đáp án / giải thích", icon: FileQuestion },
  { id: "audio_issue", label: "Lỗi phát âm / file audio", icon: Volume2 },
  { id: "typo_grammar", label: "Lỗi chính tả / ngữ pháp", icon: SpellCheck },
  { id: "ui_bug", label: "Lỗi hiển thị / phần mềm", icon: Bug },
  { id: "feedback", label: "Đóng góp ý kiến cải tiến", icon: MessageSquare },
];

export function ReportIssueModal({
  open,
  onOpenChange,
  contextType = "general",
  contextId,
  contextTitle,
  language = "de",
  targetLevel,
}: ReportIssueModalProps) {
  const { user } = useAuthStore();
  const [category, setCategory] = useState<IssueCategory>("wrong_answer");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.trim().length < 5) {
      setErrorMsg("Vui lòng mô tả chi tiết lỗi (tối thiểu 5 ký tự).");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const pageUrl = typeof window !== "undefined" ? window.location.pathname : undefined;
      const res = await fetch("/api/support/report-error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          language,
          targetLevel,
          contextType,
          contextId,
          contextTitle,
          pageUrl,
          description: description.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Không thể gửi báo cáo.");
      }

      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setDescription("");
        onOpenChange(false);
      }, 1800);
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi khi gửi báo cáo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-white sm:rounded-2xl border-slate-200">
        {/* HEADER */}
        <div className="bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
              <Flag className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-white">
                Báo Lỗi Nội Dung & Đóng Góp Ý Kiến
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-xs mt-0.5">
                Giúp ChMany hoàn thiện chất lượng giảng dạy và ngân hàng câu hỏi.
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-4">
          {isSuccess ? (
            <div className="py-8 text-center space-y-3 animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="h-7 w-7 text-emerald-600" />
              </div>
              <h4 className="text-base font-bold text-slate-900">
                Gửi Báo Cáo Thành Công!
              </h4>
              <p className="text-xs text-slate-600 max-w-xs mx-auto">
                Cảm ơn bạn đã đóng góp! Đội ngũ chuyên môn sẽ kiểm tra và cập nhật sớm nhất.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Context Tag */}
              {contextTitle && (
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Nội dung đang xem:
                  </span>
                  <span className="font-semibold text-slate-800 line-clamp-1">
                    {contextTitle}
                  </span>
                  {targetLevel && (
                    <span className="text-[10px] text-primary font-bold mt-0.5 block">
                      Cấp độ: {targetLevel} • {language === "de" ? "Tiếng Đức" : "Tiếng Trung"}
                    </span>
                  )}
                </div>
              )}

              {/* Category Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Loại vấn đề gặp phải:
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {CATEGORY_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = category === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCategory(opt.id)}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs font-medium text-left transition-all ${
                          isSelected
                            ? "bg-indigo-50 border-primary text-primary font-bold shadow-2xs"
                            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${isSelected ? "text-primary" : "text-slate-400"}`} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Mô tả chi tiết:
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ví dụ: Câu 3 phần Nghe đáp án A bị thiếu từ 'nicht' hoặc âm thanh bị rè..."
                  required
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  className="text-xs"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary/90 text-white font-bold text-xs gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isSubmitting ? "Đang gửi..." : "Gửi báo cáo"}</span>
                </Button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

