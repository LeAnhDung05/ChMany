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
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
      <div className="text-xs text-slate-600 flex items-start gap-2">
        {locked && <Lock className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />}
        <div>
          <span className="font-semibold text-slate-800">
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

      <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shrink-0 self-start sm:self-auto">
        <button
          type="button"
          disabled={isDisabled}
          aria-pressed={selectedLanguage === "de"}
          onClick={() => onSelectLanguage("de")}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
            selectedLanguage === "de"
              ? "bg-amber-600 text-white shadow-2xs"
              : isDisabled
                ? "text-slate-400 cursor-not-allowed"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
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
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
            selectedLanguage === "zh"
              ? "bg-red-600 text-white shadow-2xs"
              : isDisabled
                ? "text-slate-400 cursor-not-allowed"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <span>🇨🇳</span>
          <span>Tiếng Trung</span>
        </button>
      </div>
    </div>
  );
}
