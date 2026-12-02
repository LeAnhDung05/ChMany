"use client";

import type { LanguageCode, LanguageRotationRecommendation } from "@/types";

interface DailyLanguagePickerProps {
  selectedLanguage: LanguageCode;
  rotation?: LanguageRotationRecommendation | null;
  onSelectLanguage: (lang: LanguageCode) => void;
  disabled?: boolean;
}

export function DailyLanguagePicker({
  selectedLanguage,
  rotation,
  onSelectLanguage,
  disabled = false,
}: DailyLanguagePickerProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
      <div className="text-xs text-slate-600">
        <span className="font-semibold text-slate-800">Ngôn ngữ hôm nay: </span>
        <span>
          {rotation?.reasonVi ||
            "Lịch luân phiên Đức – Trung (luôn đổi thủ công bất cứ lúc nào)."}
        </span>
      </div>

      <div className="flex items-center rounded-lg border border-slate-200 bg-white p-1 shrink-0 self-start sm:self-auto">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelectLanguage("de")}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
            selectedLanguage === "de"
              ? "bg-amber-600 text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <span>🇩🇪</span>
          <span>Tiếng Đức</span>
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelectLanguage("zh")}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
            selectedLanguage === "zh"
              ? "bg-red-600 text-white shadow-2xs"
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
