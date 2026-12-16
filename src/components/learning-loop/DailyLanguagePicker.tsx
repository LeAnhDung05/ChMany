"use client";

import type { LanguageCode, LanguageRotationRecommendation } from "@/types";
import { Lock } from "lucide-react";

interface DailyLanguagePickerProps {
  selectedLanguage: LanguageCode;
  rotation?: LanguageRotationRecommendation | null;
  onSelectLanguage: (lang: LanguageCode) => void;
  disabled?: boolean;
  locked?: boolean;
  lockedReasonVi?: string | null;
}

export function DailyLanguagePicker({
  selectedLanguage,
  rotation,
  onSelectLanguage,
  disabled = false,
  locked = false,
  lockedReasonVi = null,
}: DailyLanguagePickerProps) {
  const isDisabled = disabled || locked;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-border/85 bg-card/90 px-4 py-2.5 chmany-soft-shadow">
      <div className="text-xs text-muted-foreground flex items-start gap-2">
        {locked && <Lock className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />}
        <div>
          <span className="font-bold text-foreground">
            {locked ? "Ngôn ngữ phiên hôm nay (đã cố định): " : "Ngôn ngữ gợi ý hôm nay: "}
          </span>
          <span>
            {locked && lockedReasonVi
              ? lockedReasonVi
              : rotation?.reasonVi ||
                "Lịch luân phiên Đức – Trung (luôn đổi thủ công trước khi bắt đầu phiên)."}
          </span>
        </div>
      </div>

      <div className="flex items-center rounded-full border border-border bg-muted/70 p-0.5 shrink-0 self-start sm:self-auto">
        <button
          type="button"
          disabled={isDisabled}
          aria-pressed={selectedLanguage === "de"}
          onClick={() => onSelectLanguage("de")}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all ${
            selectedLanguage === "de"
              ? "chmany-violet-gradient text-white shadow-xs"
              : isDisabled
                ? "text-muted-foreground/50 cursor-not-allowed"
                : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <span>🇩🇪</span>
          <span>Tiếng Đức</span>
        </button>
        <button
          type="button"
          disabled={isDisabled}
          aria-pressed={selectedLanguage === "zh"}
          onClick={() => onSelectLanguage("zh")}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all ${
            selectedLanguage === "zh"
              ? "chmany-violet-gradient text-white shadow-xs"
              : isDisabled
                ? "text-muted-foreground/50 cursor-not-allowed"
                : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <span>🇨🇳</span>
          <span>Tiếng Trung</span>
        </button>
      </div>
    </div>
  );
}
