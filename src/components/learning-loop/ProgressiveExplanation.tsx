"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, AlertTriangle, Lightbulb } from "lucide-react";

interface ProgressiveExplanationProps {
  commonMistakeVi?: string;
  deepDiveVi?: string;
}

export function ProgressiveExplanation({
  commonMistakeVi,
  deepDiveVi,
}: ProgressiveExplanationProps) {
  const [open, setOpen] = useState(false);

  if (!commonMistakeVi && !deepDiveVi) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-xs font-bold text-slate-700 hover:bg-slate-100/70 transition-colors"
      >
        <span className="inline-flex items-center gap-1.5">
          <Lightbulb className="h-4 w-4 text-amber-500" />
          <span>Giải thích thêm &amp; Lỗi thường gặp</span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-slate-200/80 text-xs">
          {commonMistakeVi && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-3 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>Lỗi người Việt hay gặp</span>
              </div>
              <p className="text-amber-950 leading-relaxed">{commonMistakeVi}</p>
            </div>
          )}

          {deepDiveVi && (
            <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-1">
              <div className="font-bold text-slate-800">Mở rộng chi tiết</div>
              <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                {deepDiveVi}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
