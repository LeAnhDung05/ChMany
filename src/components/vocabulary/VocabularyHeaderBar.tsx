"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChineseVocabularyFramework } from "@/lib/vocabulary-routing";
import type { VocabularyOverviewMetrics } from "@/lib/vocabulary/srs-selectors";
import type { LanguageCode } from "@/types";
import {
  Bookmark,
  BrainCircuit,
  CheckCircle2,
  Crown,
  Layers,
  ListChecks,
  Zap,
} from "lucide-react";

interface VocabularyHeaderBarProps {
  activeLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  selectedFramework: string;
  onSelectFramework: (framework: ChineseVocabularyFramework) => void;
  selectedLevelCode: string;
  onSelectLevel: (level: string) => void;
  levelOptions: Array<{ val: string; label: string }>;
  chineseScript: "simplified" | "traditional";
  onSelectChineseScript: (script: "simplified" | "traditional") => void;
  hasPro: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  metrics: VocabularyOverviewMetrics;
  onOpenBookmarkedDictionary: () => void;
}

export function VocabularyHeaderBar({
  activeLanguage,
  onSelectLanguage,
  selectedFramework,
  onSelectFramework,
  selectedLevelCode,
  onSelectLevel,
  levelOptions,
  chineseScript,
  onSelectChineseScript,
  hasPro,
  isLoading,
  isAuthenticated,
  metrics,
  onOpenBookmarkedDictionary,
}: VocabularyHeaderBarProps) {
  const isGerman = activeLanguage === "de";

  return (
    <section
      aria-label="Tổng quan Kho từ vựng và SRS"
      className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-[0_1px_2px_rgba(31,29,26,0.035)] space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                isGerman
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-red-200 bg-red-50 text-red-700"
              )}
            >
              <BrainCircuit className="h-3.5 w-3.5" />
              <span>SRS SM-2 · Ghi Nhớ Chủ Động</span>
            </span>
            {hasPro && (
              <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-semibold gap-1 py-0.5 px-2">
                <Crown className="h-3 w-3 text-emerald-600" />
                <span>Toàn quyền</span>
              </Badge>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {isGerman ? "Từ Vựng Tiếng Đức (SRS)" : "Từ Vựng Tiếng Trung (SRS)"}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Ôn tập theo lịch lặp lại ngắt quãng SM-2 chuẩn xác và tra cứu kho từ vựng phân cấp{" "}
            {isGerman ? "CEFR A1–B2 (der/die/das, IPA)" : "HSK 3.0 / HSK 2.0 / TOCFL (Giản thể, Phồn thể, Pinyin)"}.
          </p>
        </div>

        {/* Cross-module quick actions (no nested Link+Button) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={`/practice?lang=${activeLanguage}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:border-primary/40 hover:bg-indigo-50/60 hover:text-primary"
            )}
          >
            <ListChecks className="h-3.5 w-3.5 text-primary" />
            <span>Trung tâm luyện tập</span>
          </Link>

          <Link
            href={`/speed-quiz?lang=${activeLanguage}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 text-xs font-semibold border-slate-200 text-slate-700 hover:border-amber-300 hover:bg-amber-50/70 hover:text-amber-800"
            )}
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>Luyện Phản Xạ 60s</span>
          </Link>

          <div className="flex lg:hidden rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => onSelectLanguage("de")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap",
                isGerman ? "bg-amber-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              🇩🇪 Đức
            </button>
            <button
              type="button"
              onClick={() => onSelectLanguage("zh")}
              className={cn(
                "px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap",
                !isGerman ? "bg-red-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              🇨🇳 Trung
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Script Switcher Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2">
          {isGerman ? (
            <select
              aria-label="Cấp độ từ vựng tiếng Đức"
              value={selectedLevelCode}
              onChange={(event) => onSelectLevel(event.target.value)}
              className="h-9 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="">Tất cả cấp độ (A1–B2)</option>
              {levelOptions.map((level) => (
                <option key={level.val} value={level.val}>
                  {level.label}
                </option>
              ))}
            </select>
          ) : (
            <>
              <select
                aria-label="Chương trình tiếng Trung"
                value={selectedFramework}
                onChange={(event) =>
                  onSelectFramework(event.target.value as ChineseVocabularyFramework)
                }
                className="h-9 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="hsk_3_0">HSK 3.0 (Chuẩn CTI)</option>
                <option value="hsk_legacy">HSK Legacy 2.0</option>
                <option value="tocfl">TOCFL (Đài Loan)</option>
              </select>

              <select
                aria-label="Cấp độ từ vựng"
                value={selectedLevelCode}
                onChange={(event) => onSelectLevel(event.target.value)}
                className="h-9 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="">Tất cả cấp độ</option>
                {levelOptions.map((level) => (
                  <option key={level.val} value={level.val}>
                    {level.label}
                  </option>
                ))}
              </select>

              <div
                className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs"
                role="group"
                aria-label="Hệ chữ viết tiếng Trung"
              >
                <button
                  type="button"
                  aria-pressed={chineseScript === "simplified"}
                  onClick={() => onSelectChineseScript("simplified")}
                  className={cn(
                    "px-2.5 py-1 rounded-md font-semibold transition-all",
                    chineseScript === "simplified"
                      ? "bg-red-600 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  Giản thể
                </button>
                <button
                  type="button"
                  aria-pressed={chineseScript === "traditional"}
                  onClick={() => onSelectChineseScript("traditional")}
                  className={cn(
                    "px-2.5 py-1 rounded-md font-semibold transition-all",
                    chineseScript === "traditional"
                      ? "bg-red-600 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  Phồn thể (Đài Loan)
                </button>
              </div>
            </>
          )}
        </div>

        {/* Live SRS & Inventory Metrics Strip */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 px-2.5 py-1 text-indigo-900">
            <BrainCircuit className="h-3.5 w-3.5 text-primary" />
            <span className="font-semibold tabular-nums">
              {isLoading ? "…" : `${metrics.dueRemaining} thẻ đến hạn`}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
            <Layers className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-semibold tabular-nums">
              {isLoading ? "…" : `${metrics.catalogCount} từ`}
            </span>
          </div>

          {isAuthenticated && (
            <>
              <button
                type="button"
                onClick={onOpenBookmarkedDictionary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-amber-900 hover:bg-amber-100/80 transition-colors"
              >
                <Bookmark className="h-3.5 w-3.5 text-amber-600" />
                <span className="font-semibold tabular-nums">
                  Sổ tay: {metrics.bookmarkedInCatalog}
                </span>
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-emerald-900">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span className="font-semibold tabular-nums">
                  Đã thuộc: {metrics.masteredInCatalog}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
