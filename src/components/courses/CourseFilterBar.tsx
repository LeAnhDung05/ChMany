"use client";

import { CheckCircle2, Clock, Filter, RotateCcw } from "lucide-react";
import type { LanguageCode } from "@/types";
import type {
  CourseLanguageFilter,
  CourseProgressFilter,
  CourseStatusFilter,
} from "@/lib/courses/course-explorer-selectors";

interface CourseFilterBarProps {
  selectedLanguage: CourseLanguageFilter;
  selectedFramework: string;
  selectedLevel: string;
  statusFilter: CourseStatusFilter;
  progressFilter: CourseProgressFilter;
  availableLevels: string[];
  loading: boolean;
  totalCatalogCount: number;
  scopedCounts: {
    totalCount: number;
    publishedCount: number;
    previewCount: number;
    inProgressCount: number;
    completedCount: number;
  };
  filteredCount: number;
  hasProgressTracking: boolean;
  hasActiveFilters: boolean;
  onSelectLanguage: (lang: CourseLanguageFilter) => void;
  onSelectFramework: (fw: string) => void;
  onSelectLevel: (level: string) => void;
  onSelectStatus: (status: CourseStatusFilter) => void;
  onSelectProgress: (progress: CourseProgressFilter) => void;
  onResetAll: () => void;
}

export function CourseFilterBar({
  selectedLanguage,
  selectedFramework,
  selectedLevel,
  statusFilter,
  progressFilter,
  availableLevels,
  loading,
  totalCatalogCount,
  scopedCounts,
  filteredCount,
  hasProgressTracking,
  hasActiveFilters,
  onSelectLanguage,
  onSelectFramework,
  onSelectLevel,
  onSelectStatus,
  onSelectProgress,
  onResetAll,
}: CourseFilterBarProps) {
  const handleLangClick = (lang: CourseLanguageFilter) => {
    onSelectLanguage(lang);
  };

  return (
    <section
      aria-label="Bộ lọc danh mục khóa học"
      className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3.5"
    >
      {/* Row 1: Language & Program Framework */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1 inline-flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ngôn ngữ:</span>
          </span>
          <button
            type="button"
            data-testid="filter-lang-all"
            aria-pressed={selectedLanguage === "all"}
            onClick={() => handleLangClick("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              selectedLanguage === "all"
                ? "bg-slate-900 text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            data-testid="filter-lang-de"
            aria-pressed={selectedLanguage === "de"}
            onClick={() => handleLangClick("de" as LanguageCode)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              selectedLanguage === "de"
                ? "bg-amber-600 text-white shadow-2xs"
                : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
            }`}
          >
            <span>🇩🇪</span>
            <span>Tiếng Đức</span>
          </button>
          <button
            type="button"
            data-testid="filter-lang-zh"
            aria-pressed={selectedLanguage === "zh"}
            onClick={() => handleLangClick("zh" as LanguageCode)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              selectedLanguage === "zh"
                ? "bg-red-600 text-white shadow-2xs"
                : "bg-red-50 text-red-800 hover:bg-red-100 border border-red-200"
            }`}
          >
            <span>🇨🇳</span>
            <span>Tiếng Trung</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <label
            htmlFor="course-framework-select"
            className="text-xs font-semibold text-slate-500"
          >
            Chương trình:
          </label>
          <select
            id="course-framework-select"
            data-testid="filter-framework"
            aria-label="Chọn chương trình học"
            value={selectedFramework}
            onChange={(e) => onSelectFramework(e.target.value)}
            className="h-9 max-w-full rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="all">
              {loading
                ? "Đang tải chương trình..."
                : `Tất cả chương trình (${scopedCounts.totalCount || totalCatalogCount})`}
            </option>
            {selectedLanguage !== "zh" && (
              <option value="cefr">🇩🇪 CEFR (Start Deutsch / telc A1–B2)</option>
            )}
            {selectedLanguage !== "de" && (
              <>
                <option value="hsk_legacy">🇨🇳 HSK 2.0 (Truyền thống · HSK 1–4)</option>
                <option value="hsk_3_0">🇨🇳 HSK 3.0 (Chuẩn mới 2025 · Level 1–2)</option>
                <option value="tocfl">🇹🇼 TOCFL (Đài Loan Phồn thể · Band A–B)</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Row 2: Dynamic Level Filter Chips */}
      {availableLevels.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-3.5"
          role="group"
          aria-label="Lọc theo cấp độ"
        >
          <span className="text-xs font-semibold text-slate-500 mr-1">Cấp độ:</span>
          <button
            type="button"
            data-testid="filter-level-all"
            aria-pressed={selectedLevel === "all"}
            onClick={() => onSelectLevel("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              selectedLevel === "all"
                ? "bg-primary text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả
          </button>
          {availableLevels.map((lvl) => {
            const active = selectedLevel.toLowerCase() === lvl.toLowerCase();
            return (
              <button
                key={lvl}
                type="button"
                data-testid={`filter-level-${lvl.toLowerCase().replace(/\s+/g, "-")}`}
                aria-pressed={active}
                onClick={() => onSelectLevel(lvl)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? "bg-primary text-white shadow-2xs"
                    : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>
      )}

      {/* Row 3: Publication Status + Personal Progress Filter + Count */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="filter-status-all"
            aria-pressed={statusFilter === "all"}
            onClick={() => onSelectStatus("all")}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === "all"
                ? "bg-slate-900 text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả ({scopedCounts.totalCount})
          </button>
          <button
            type="button"
            data-testid="filter-status-published"
            aria-pressed={statusFilter === "published"}
            onClick={() => onSelectStatus("published")}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === "published"
                ? "bg-emerald-700 text-white shadow-2xs"
                : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Đã phát hành ({scopedCounts.publishedCount})</span>
          </button>
          {scopedCounts.previewCount > 0 && (
            <button
              type="button"
              data-testid="filter-status-preview"
              aria-pressed={statusFilter === "preview"}
              onClick={() => onSelectStatus("preview")}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === "preview"
                  ? "bg-amber-700 text-white shadow-2xs"
                  : "bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200"
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Xem trước ({scopedCounts.previewCount})</span>
            </button>
          )}

          {hasProgressTracking && (
            <>
              <span className="hidden sm:inline text-slate-300 mx-1" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                data-testid="filter-progress-in-progress"
                aria-pressed={progressFilter === "in_progress"}
                onClick={() =>
                  onSelectProgress(progressFilter === "in_progress" ? "all" : "in_progress")
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  progressFilter === "in_progress"
                    ? "bg-primary text-white shadow-2xs"
                    : "bg-indigo-50/70 text-primary hover:bg-indigo-100 border border-indigo-200/80"
                }`}
              >
                Đang học ({scopedCounts.inProgressCount})
              </button>
              <button
                type="button"
                data-testid="filter-progress-completed"
                aria-pressed={progressFilter === "completed"}
                onClick={() =>
                  onSelectProgress(progressFilter === "completed" ? "all" : "completed")
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  progressFilter === "completed"
                    ? "bg-emerald-700 text-white shadow-2xs"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                Hoàn thành ({scopedCounts.completedCount})
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>
            Hiển thị <strong className="text-slate-800">{filteredCount}</strong> /{" "}
            {scopedCounts.totalCount} khóa học
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
