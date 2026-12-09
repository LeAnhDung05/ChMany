"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, BookOpen, RefreshCw, Search, X } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { useCourseExplorer } from "@/hooks/use-course-explorer";
import {
  computeScopedCatalogCounts,
  extractAvailableLevels,
  filterCourseExplorerItems,
  findActiveInProgressCourses,
  findRecommendedCourseForLanguage,
  type CourseLanguageFilter,
  type CourseProgressFilter,
  type CourseStatusFilter,
} from "@/lib/courses/course-explorer-selectors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { WorkspaceHubTabs } from "@/components/layout/WorkspaceHubTabs";
import { CourseFilterBar } from "@/components/courses/CourseFilterBar";
import { CourseResumeBanner } from "@/components/courses/CourseResumeBanner";
import { CourseCard } from "@/components/courses/CourseCard";
import { CourseGridSkeleton } from "@/components/courses/CourseExplorerSkeleton";

export default function CoursesPage() {
  const searchParams = useSearchParams();
  const { user, enrollments, isPro } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const userIsPro = isPro();

  const {
    items: coursesData,
    loadingCatalog,
    catalogError,
    progressStatus,
    hasProgressTracking,
    retryCatalog,
    retryProgress,
  } = useCourseExplorer(user);

  const [selectedLanguage, setSelectedLanguage] = useState<CourseLanguageFilter>(activeLanguage);
  const [userChoseAll, setUserChoseAll] = useState(false);
  const [selectedFramework, setSelectedFramework] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<CourseStatusFilter>("all");
  const [progressFilter, setProgressFilter] = useState<CourseProgressFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Sync URL query params and global language switcher
  useEffect(() => {
    const qLang = searchParams.get("lang");
    if (qLang === "all") {
      setSelectedLanguage("all");
      setUserChoseAll(true);
    } else if (qLang === "de" || qLang === "zh") {
      setSelectedLanguage(qLang);
      setUserChoseAll(false);
    } else if (!userChoseAll) {
      setSelectedLanguage(activeLanguage);
      setSelectedFramework((prev) => {
        if (activeLanguage === "de" && prev !== "all" && prev !== "cefr") return "all";
        if (activeLanguage === "zh" && prev === "cefr") return "all";
        return prev;
      });
    }

    const qFw = searchParams.get("fw") || searchParams.get("track");
    if (qFw && ["cefr", "hsk_3_0", "tocfl", "hsk_legacy"].includes(qFw)) {
      setSelectedFramework(qFw);
    }
    const qLevel = searchParams.get("level");
    if (qLevel) {
      setSelectedLevel(qLevel);
    }
    const qStatus = searchParams.get("status");
    if (qStatus === "published" || qStatus === "preview") {
      setStatusFilter(qStatus);
    }
  }, [searchParams, activeLanguage, userChoseAll]);

  const availableLevels = useMemo(
    () => extractAvailableLevels(coursesData, selectedLanguage, selectedFramework),
    [coursesData, selectedLanguage, selectedFramework]
  );

  const scopedCounts = useMemo(
    () => computeScopedCatalogCounts(coursesData, selectedLanguage),
    [coursesData, selectedLanguage]
  );

  const filteredCourses = useMemo(
    () =>
      filterCourseExplorerItems(coursesData, {
        language: selectedLanguage,
        framework: selectedFramework,
        level: selectedLevel,
        status: statusFilter,
        progress: hasProgressTracking ? progressFilter : "all",
        searchTerm,
      }),
    [
      coursesData,
      selectedLanguage,
      selectedFramework,
      selectedLevel,
      statusFilter,
      progressFilter,
      hasProgressTracking,
      searchTerm,
    ]
  );

  const activeInProgressCourses = useMemo(
    () =>
      hasProgressTracking
        ? findActiveInProgressCourses(coursesData, selectedLanguage, 2)
        : [],
    [coursesData, selectedLanguage, hasProgressTracking]
  );

  const recommendedCourseIds = useMemo(() => {
    const ids = new Set<string>();
    const langsToCheck: Array<"de" | "zh"> =
      selectedLanguage === "all" ? ["de", "zh"] : [selectedLanguage];

    for (const lang of langsToCheck) {
      const enr = enrollments.find((e) => e.languageCode === lang && e.isActive !== false);
      const rec = findRecommendedCourseForLanguage(coursesData, {
        languageCode: lang,
        targetFramework: enr?.targetFramework ?? null,
        levelHint: enr?.targetLevel ?? null,
      });
      if (rec) ids.add(rec.course.id);
    }
    return ids;
  }, [coursesData, selectedLanguage, enrollments]);

  const hasActiveFilters =
    selectedFramework !== "all" ||
    selectedLevel !== "all" ||
    statusFilter !== "all" ||
    progressFilter !== "all" ||
    searchTerm.trim().length > 0;

  const handleSelectLanguage = (lang: CourseLanguageFilter) => {
    if (lang === "all") {
      setUserChoseAll(true);
      setSelectedLanguage("all");
      setSelectedFramework("all");
      setSelectedLevel("all");
      return;
    }
    setUserChoseAll(false);
    setSelectedLanguage(lang);
    setActiveLanguage(lang);
    setSelectedLevel("all");
    if (lang === "de" && selectedFramework !== "all" && selectedFramework !== "cefr") {
      setSelectedFramework("all");
    }
    if (lang === "zh" && selectedFramework === "cefr") {
      setSelectedFramework("all");
    }
  };

  const handleSelectFramework = (fw: string) => {
    setSelectedFramework(fw);
    setSelectedLevel("all");
  };

  const handleResetAll = () => {
    setSelectedFramework("all");
    setSelectedLevel("all");
    setStatusFilter("all");
    setProgressFilter("all");
    setSearchTerm("");
  };

  return (
    <div className="space-y-6 pb-8">
      <WorkspaceHubTabs
        ariaLabel="Điều hướng nhóm Khóa học và Lộ trình"
        activeLanguage={activeLanguage}
        items={[
          { label: "Khóa học", href: "/courses" },
          { label: "Nhập môn từ số 0", href: "/beginner" },
          { label: "Lộ trình tổng quan", href: "/learn", preserveLang: false },
          { label: "Học hôm nay (20p)", href: "/learning-loop" },
        ]}
      />

      {/* Page Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Danh Mục Khóa Học Toàn Diện
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            Học theo từng chương tích hợp hội thoại, từ vựng, ngữ pháp và bài tập tương tác theo
            chuẩn Tiếng Đức (CEFR A1–B2) và Tiếng Trung (HSK 2.0, HSK 3.0 &amp; TOCFL Đài Loan).
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Tìm kiếm khóa học theo tên, cấp độ hoặc nội dung"
            placeholder="Tìm theo tên, cấp độ hoặc chủ đề..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-8 h-10 text-xs bg-white rounded-xl"
          />
          {searchTerm && (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Persistence error banner for progress sync (non-blocking for catalog browsing) */}
      {progressStatus.state !== "idle" && progressStatus.state !== "syncing" && (
        <PersistenceStatusBanner status={progressStatus} onRetry={() => void retryProgress()} compact />
      )}

      {/* Active In-Progress Courses Section (Supports up to 2 bilingual tracks per PRD §11) */}
      {!loadingCatalog && activeInProgressCourses.length > 0 && (
        <section
          aria-label="Khóa học đang học"
          data-testid="courses-active-section"
          className="space-y-3"
        >
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Khóa học đang học ({activeInProgressCourses.length})
            </h3>
          </div>
          <div
            className={
              activeInProgressCourses.length > 1
                ? "grid grid-cols-1 xl:grid-cols-2 gap-4"
                : "grid grid-cols-1 gap-4"
            }
          >
            {activeInProgressCourses.map((activeItem) => (
              <CourseResumeBanner key={activeItem.course.id} item={activeItem} />
            ))}
          </div>
        </section>
      )}

      {/* Multi-axis Filter Toolbar */}
      <CourseFilterBar
        selectedLanguage={selectedLanguage}
        selectedFramework={selectedFramework}
        selectedLevel={selectedLevel}
        statusFilter={statusFilter}
        progressFilter={progressFilter}
        availableLevels={availableLevels}
        loading={loadingCatalog}
        totalCatalogCount={coursesData.length}
        scopedCounts={scopedCounts}
        filteredCount={filteredCourses.length}
        hasProgressTracking={hasProgressTracking}
        hasActiveFilters={hasActiveFilters}
        onSelectLanguage={handleSelectLanguage}
        onSelectFramework={handleSelectFramework}
        onSelectLevel={setSelectedLevel}
        onSelectStatus={setStatusFilter}
        onSelectProgress={setProgressFilter}
        onResetAll={handleResetAll}
      />

      {/* Loading Skeleton */}
      {loadingCatalog && <CourseGridSkeleton />}

      {/* Catalog Error State */}
      {!loadingCatalog && catalogError && (
        <div
          className="rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center space-y-3"
          role="alert"
        >
          <AlertCircle className="h-8 w-8 text-rose-600 mx-auto" aria-hidden="true" />
          <h3 className="text-sm font-bold text-rose-950">{catalogError}</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void retryCatalog()}
            className="h-9 px-4 text-xs font-semibold gap-1.5 bg-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Thử tải lại danh mục</span>
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loadingCatalog && !catalogError && filteredCourses.length === 0 && (
        <div
          role="status"
          className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2.5"
        >
          <BookOpen className="h-10 w-10 text-slate-300 mx-auto" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900">Không tìm thấy khóa học phù hợp</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Không có khóa học nào khớp với bộ lọc ngôn ngữ, chương trình, cấp độ hoặc từ khóa hiện
            tại.
          </p>
          <div className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setUserChoseAll(true);
                setSelectedLanguage("all");
                handleResetAll();
              }}
              className="h-9 px-4 text-xs font-semibold"
            >
              Đặt lại tất cả bộ lọc
            </Button>
          </div>
        </div>
      )}

      {/* Courses Responsive Grid */}
      {!loadingCatalog && !catalogError && filteredCourses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5">
          {filteredCourses.map((item) => (
            <CourseCard
              key={item.course.id}
              item={item}
              hasProgressTracking={hasProgressTracking}
              userIsPro={userIsPro}
              isRecommendedForUser={recommendedCourseIds.has(item.course.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
