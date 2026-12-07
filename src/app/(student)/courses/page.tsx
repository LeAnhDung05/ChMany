"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { Course } from "@/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowRight,
  BookOpen,
  Clock,
  CheckCircle2,
  Search,
  Crown,
  Filter,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";

interface CourseWithMetrics {
  course: Course;
  modulesCount: number;
  totalLessonsCount: number;
  publishedLessonsCount: number;
  previewLessonsCount: number;
  accessibleLessonsCount: number;
  frameworkLabel: string;
}

export default function CoursesPage() {
  const searchParams = useSearchParams();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();

  const [coursesData, setCoursesData] = useState<CourseWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters: default to global active language unless ?lang=all is explicitly requested
  const [selectedLanguage, setSelectedLanguage] = useState<"all" | "de" | "zh">(activeLanguage);
  const [userChoseAll, setUserChoseAll] = useState(false);
  const [selectedFramework, setSelectedFramework] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "preview">("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Sync with URL query params and global active language switcher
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

  useEffect(() => {
    let isCurrent = true;

    async function loadData() {
      setLoading(true);
      setLoadError(null);
      try {
        const { courses: rawCourses, units: allUnits, lessons: allLessons } =
          await browserCatalogClient.getCoursesWithStructure(undefined, true);

        if (!isCurrent) return;

        const enriched: CourseWithMetrics[] = rawCourses
          // Rule: Draft or Rejected are NEVER displayed to students
          .filter((c) => c.editorialStatus !== "draft" && c.editorialStatus !== "rejected")
          .map((c) => {
            const courseUnits = allUnits.filter((u) => u.courseId === c.id);
            const courseLessons = allLessons.filter((l) => courseUnits.some((u) => u.id === l.unitId));

            const publishedLessons = courseLessons.filter((l) => l.isPublished);
            const previewLessons = courseLessons.filter(
              (l) => !l.isPublished && (l.editorialStatus === "needs_human_review" || !l.editorialStatus)
            );

            let fwLabel = "Chương trình tiêu chuẩn";
            if (c.frameworkId === "cefr") fwLabel = "Khung chuẩn CEFR";
            else if (c.frameworkId === "hsk_3_0") fwLabel = "HSK 3.0 (Đề cương mới)";
            else if (c.frameworkId === "tocfl") fwLabel = "TOCFL (Đài Loan)";
            else if (c.frameworkId === "hsk_legacy") fwLabel = "HSK 2.0 (Truyền thống)";

            return {
              course: c,
              modulesCount: courseUnits.length,
              totalLessonsCount: courseLessons.length,
              publishedLessonsCount: publishedLessons.length,
              previewLessonsCount: previewLessons.length,
              accessibleLessonsCount: c.isPublished ? publishedLessons.length : previewLessons.length,
              frameworkLabel: fwLabel,
            };
          });

        setCoursesData(enriched);
      } catch {
        if (!isCurrent) return;
        setLoadError("Không thể tải danh sách khóa học lúc này. Vui lòng thử lại.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    void loadData();

    return () => {
      isCurrent = false;
    };
  }, []);

  // Filtered courses
  const filteredCourses = useMemo(() => {
    return coursesData.filter(({ course }) => {
      // Language filter
      if (selectedLanguage !== "all" && course.languageCode !== selectedLanguage) return false;

      // Framework filter
      if (selectedFramework !== "all" && course.frameworkId !== selectedFramework) return false;

      // Level filter (from ?level= query param)
      if (selectedLevel !== "all") {
        const target = selectedLevel.toLowerCase();
        const code = (course.levelCode || "").toLowerCase();
        const lid = (course.levelId || "").toLowerCase();
        if (code !== target && !code.includes(target) && !lid.includes(target)) return false;
      }

      // Status filter
      if (statusFilter === "published" && !course.isPublished) return false;
      if (statusFilter === "preview" && course.isPublished) return false;

      // Search term
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesTitle = course.titleVi.toLowerCase().includes(q);
        const matchesDesc = course.descriptionVi.toLowerCase().includes(q);
        const matchesLvl = course.levelCode?.toLowerCase().includes(q) || false;
        if (!matchesTitle && !matchesDesc && !matchesLvl) return false;
      }

      return true;
    });
  }, [coursesData, selectedLanguage, selectedFramework, selectedLevel, statusFilter, searchTerm]);

  // Statistics
  const totalCount = coursesData.length;
  const publishedCount = coursesData.filter((i) => i.course.isPublished).length;
  const previewCount = coursesData.filter((i) => !i.course.isPublished).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Danh Mục Khóa Học Toàn Diện
          </h1>
          <p className="mt-1 text-xs text-slate-600 max-w-2xl leading-relaxed">
            Học theo đơn vị bài học tích hợp đối thoại, từ vựng, ngữ pháp và bài tập tương tác theo chuẩn Tiếng Đức (CEFR A1–B2) và Tiếng Trung (HSK 2.0, HSK 3.0 &amp; TOCFL Đài Loan).
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Tìm theo tên, cấp độ hoặc nội dung..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        {/* Row 1: Language and Program Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          {/* Language Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" />
              <span>Ngôn ngữ:</span>
            </span>
            <button
              data-testid="filter-lang-all"
              onClick={() => {
                setUserChoseAll(true);
                setSelectedLanguage("all");
                setSelectedFramework("all");
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedLanguage === "all"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tất cả
            </button>
            <button
              data-testid="filter-lang-de"
              onClick={() => {
                setUserChoseAll(false);
                setSelectedLanguage("de");
                setActiveLanguage("de");
                if (selectedFramework !== "all" && selectedFramework !== "cefr") {
                  setSelectedFramework("all");
                }
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedLanguage === "de"
                  ? "bg-amber-600 text-white shadow-sm"
                  : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
              }`}
            >
              <span>🇩🇪</span>
              <span>Tiếng Đức</span>
            </button>
            <button
              data-testid="filter-lang-zh"
              onClick={() => {
                setUserChoseAll(false);
                setSelectedLanguage("zh");
                setActiveLanguage("zh");
                if (selectedFramework === "cefr") {
                  setSelectedFramework("all");
                }
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedLanguage === "zh"
                  ? "bg-red-600 text-white shadow-sm"
                  : "bg-red-50 text-red-800 hover:bg-red-100 border border-red-200"
              }`}
            >
              <span>🇨🇳</span>
              <span>Tiếng Trung</span>
            </button>
          </div>

          {/* Program Framework Selector */}
          <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
            <span className="text-xs font-semibold text-slate-500 mr-1">Chương trình:</span>
            <select
              data-testid="filter-framework"
              aria-label="Chọn chương trình học"
              value={selectedFramework}
              onChange={(e) => setSelectedFramework(e.target.value)}
              className="h-9 max-w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 leading-tight"
            >
              <option value="all">
                {loading ? "Đang tải chương trình..." : `Tất cả chương trình (${coursesData.length})`}
              </option>
              {selectedLanguage !== "zh" && (
                <option value="cefr">🇩🇪 CEFR (Start Deutsch / telc A1–B2)</option>
              )}
              {selectedLanguage !== "de" && (
                <>
                  <option value="hsk_3_0">🇨🇳 HSK 3.0 (Chuẩn mới 2025 · Level 1–2)</option>
                  <option value="tocfl">🇹🇼 TOCFL (Đài Loan Phồn thể · Level 1–2)</option>
                  <option value="hsk_legacy">🇨🇳 HSK Legacy 2.0 (Truyền thống · HSK 1–4)</option>
                </>
              )}
            </select>
          </div>
        </div>

        {/* Row 2: Publication Status Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              data-testid="filter-status-all"
              onClick={() => setStatusFilter("all")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === "all"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tất cả ({totalCount})
            </button>
            <button
              data-testid="filter-status-published"
              onClick={() => setStatusFilter("published")}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === "published"
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Đã phát hành ({publishedCount})</span>
            </button>
            <button
              data-testid="filter-status-preview"
              onClick={() => setStatusFilter("preview")}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === "preview"
                  ? "bg-amber-700 text-white shadow-sm"
                  : "bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200"
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>Xem trước ({previewCount})</span>
            </button>
          </div>

          <span className="text-xs text-slate-500">
            Hiển thị <strong>{filteredCourses.length}</strong> / {totalCount} khóa học
          </span>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-16 text-center text-xs text-slate-500" role="status">
          Đang tải danh mục khóa học chuẩn hóa...
        </div>
      )}

      {/* Error state */}
      {loadError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center" role="alert">
          <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
          <h2 className="text-sm font-bold text-red-900">{loadError}</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="mt-3 text-xs"
          >
            Thử tải lại trang
          </Button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !loadError && filteredCourses.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-800">Không tìm thấy khóa học phù hợp</h2>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            Không có khóa học nào khớp với bộ lọc ngôn ngữ, chương trình hoặc từ khóa hiện tại.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedLanguage("all");
              setSelectedFramework("all");
              setStatusFilter("all");
              setSearchTerm("");
            }}
            className="mt-4 text-xs font-semibold"
          >
            Đặt lại tất cả bộ lọc
          </Button>
        </div>
      )}

      {/* Courses Grid */}
      {!loading && !loadError && filteredCourses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCourses.map(
            ({
              course,
              totalLessonsCount,
              accessibleLessonsCount,
              frameworkLabel,
            }) => {
              return (
                <Card
                  key={course.id}
                  data-testid="course-card"
                  data-course-id={course.id}
                  className="border-slate-200 shadow-sm hover:shadow-sm transition-all flex flex-col justify-between bg-white"
                >
                  <CardHeader className="p-6 pb-3">
                    {/* Header Badges */}
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Language Badge */}
                        <Badge variant={course.languageCode === "de" ? "german" : "chinese"}>
                          {course.languageCode === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                        </Badge>

                        {/* Framework Badge */}
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-bold ${
                            course.frameworkId === "hsk_3_0"
                              ? "border-red-300 bg-red-50/70 text-red-800"
                              : course.frameworkId === "tocfl"
                              ? "border-orange-300 bg-orange-50/70 text-orange-800"
                              : course.frameworkId === "cefr"
                              ? "border-amber-300 bg-amber-50/70 text-amber-800"
                              : "border-slate-200 bg-slate-50 text-slate-700"
                          }`}
                        >
                          {frameworkLabel}
                        </Badge>

                        {/* Level Code Badge */}
                        {course.levelCode && (
                          <Badge variant="outline" className="text-[10px] font-mono text-slate-700">
                            Cấp độ {course.levelCode}
                          </Badge>
                        )}

                        {course.isPro && (
                          <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-[10px] px-2 py-0.5 gap-1 shadow-sm border-amber-300">
                            <Crown className="h-3 w-3 fill-white" />
                            <span>Nâng cao</span>
                          </Badge>
                        )}
                      </div>

                      {/* Publication Status Badge */}
                      {course.isPublished ? (
                        <Badge variant="success" className="text-[10px] gap-1 py-0.5 px-2">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Đã phát hành</span>
                        </Badge>
                      ) : (
                        <Badge variant="warning" className="text-[10px] gap-1 py-0.5 px-2">
                          <Clock className="h-3 w-3" />
                          <span>Bản xem trước · Thẩm định</span>
                        </Badge>
                      )}
                    </div>

                    {/* Course Title */}
                    <CardTitle className="text-base font-bold text-slate-900 leading-snug">
                      {course.titleVi}
                    </CardTitle>

                    {/* Description */}
                    <CardDescription className="text-xs mt-1.5 leading-relaxed text-slate-600 line-clamp-3">
                      {course.descriptionVi}
                    </CardDescription>

                    {/* Course Metrics Overview */}
                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3 text-center border border-slate-100">
                      <div>
                        <span className="block text-[11px] text-slate-400">Bài được phép học</span>
                        <span className="font-bold text-xs text-primary">
                          {accessibleLessonsCount} / {totalLessonsCount} bài
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400">Độ hoàn thiện</span>
                        <span
                          className={`font-bold text-xs ${
                            course.isPublished ? "text-emerald-700" : "text-amber-700"
                          }`}
                        >
                          {course.isPublished ? "Hoàn thiện" : "Đang hoàn thiện"}
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6 pt-0">
                    <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold flex items-center gap-1 ${
                          course.isPublished ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {course.isPublished
                            ? "Mở học miễn phí"
                            : "Mở học bản xem trước"}
                        </span>
                      </span>

                      <Link
                        href={`/courses/${course.id}`}
                        className={buttonVariants({ size: "sm", className: "gap-1.5 text-xs font-semibold" })}
                      >
                        <span>
                          {course.isPublished ? "Vào học ngay" : "Mở bài học"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            }
          )}
        </div>
      )}
    </div>
  );
}
