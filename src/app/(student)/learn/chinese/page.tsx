"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { buildChineseFrameworkQuery, resolveChineseFramework } from "@/lib/language-routing";
import { browserCatalogClient, type LearnCatalogPayload } from "@/lib/db/browser-catalog-client";
import { getLevelAvailability } from "@/lib/curriculum/availability";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Clock, Award } from "lucide-react";

export default function ChineseLearnPathPage() {
  const { setActiveLanguage } = useAuthStore();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = resolveChineseFramework(searchParams.get("track"));
  const [catalog, setCatalog] = useState<LearnCatalogPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveLanguage("zh");
    let active = true;
    browserCatalogClient
      .getLearnCatalog("zh")
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setActiveLanguage]);

  const allLevels = useMemo(() => {
    const base = catalog?.levels ?? [];
    const wave1 = catalog?.wave1Levels ?? [];
    const seen = new Set(base.map((l) => l.id));
    return [...base, ...wave1.filter((l) => !seen.has(l.id))];
  }, [catalog]);

  const coursesList = catalog?.courses ?? [];
  const unitsList = catalog?.units ?? [];
  const lessonsList = catalog?.lessons ?? [];
  const examsList = catalog?.exams ?? [];

  const levels = useMemo(() => {
    if (!activeTab) return [];
    const filtered = allLevels.filter((l) => l.frameworkId === activeTab);
    if (activeTab === "tocfl") {
      const priorityOrder: Record<string, number> = {
        zh_tocfl1: 1,
        zh_tocfl_level1: 2,
        zh_tocfl_level2: 3,
        zh_tocfl2: 4,
        zh_tocfl3: 5,
      };
      return [...filtered].sort(
        (a, b) => (priorityOrder[a.id] || 99) - (priorityOrder[b.id] || 99)
      );
    }
    return filtered;
  }, [activeTab, allLevels]);

  const selectFramework = (framework: "hsk_legacy" | "hsk_3_0" | "tocfl") => {
    const query = buildChineseFrameworkQuery(searchParams.toString(), framework, activeTab);
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-600 to-red-700 p-6 text-white shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-red-100 uppercase tracking-wider mb-1">
          <span>🇨🇳 Tiếng Trung • HSK 2.0, HSK 3.0 và TOCFL</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Lộ Trình Tiếng Trung Tiêu Chuẩn Quốc Tế
        </h1>
        <p className="mt-2 text-xs text-red-100 max-w-2xl leading-relaxed">
          Chọn đúng chương trình học. HSK 2.0 (khóa học &amp; bài luyện đã xuất bản), HSK 3.0 (kho từ
          vựng mới &amp; bản xem trước bài học) và TOCFL Đài Loan (Phồn thể) được tách biệt hoàn toàn.
        </p>
      </div>

      {/* Framework Switcher Tabs (Accessible high-contrast badges in both active & inactive states) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          aria-pressed={activeTab === "hsk_legacy"}
          onClick={() => selectFramework("hsk_legacy")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "hsk_legacy"
              ? "bg-red-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-800 hover:bg-slate-200"
          }`}
        >
          <span>Khung HSK 2.0 (HSK 1–6)</span>
          <Badge
            variant="outline"
            className={`text-[10px] ${
              activeTab === "hsk_legacy"
                ? "text-white border-white/50"
                : "text-slate-700 border-slate-300 bg-white"
            }`}
          >
            Trung Quốc Đại Lục
          </Badge>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "hsk_3_0"}
          onClick={() => selectFramework("hsk_3_0")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "hsk_3_0"
              ? "bg-red-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-800 hover:bg-slate-200"
          }`}
        >
          <span>HSK 3.0 (Bản xem trước)</span>
          <Badge
            variant="outline"
            className={`text-[10px] ${
              activeTab === "hsk_3_0"
                ? "text-white border-white/50"
                : "text-slate-700 border-slate-300 bg-white"
            }`}
          >
            Đề cương mới
          </Badge>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "tocfl"}
          onClick={() => selectFramework("tocfl")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "tocfl"
              ? "bg-red-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-800 hover:bg-slate-200"
          }`}
        >
          <span>Khung TOCFL (Band A, B, C)</span>
          <Badge
            variant="outline"
            className={`text-[10px] ${
              activeTab === "tocfl"
                ? "text-white border-white/50"
                : "text-slate-700 border-slate-300 bg-white"
            }`}
          >
            Đài Loan (Phồn thể)
          </Badge>
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {!activeTab ? (
            <div
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
            >
              Khung học không hợp lệ. Hãy chọn HSK 2.0, HSK 3.0 hoặc TOCFL để xem đúng nội dung.
            </div>
          ) : null}
          {levels.map((lvl) => {
            const courses = coursesList.filter((c) => c.levelId === lvl.id);
            const levelExams = examsList.filter(
              (exam) =>
                exam.languageCode === "zh" &&
                exam.examFramework === activeTab &&
                exam.levelCode === lvl.levelCode &&
                exam.isPublished
            );
            const availability = getLevelAvailability(lvl.id, coursesList, unitsList, lessonsList);
            const hasPreviewCourses = courses.some((course) => !course.isPublished);
            const availabilityLabel =
              availability === "AVAILABLE"
                ? "Đã thẩm định"
                : hasPreviewCourses
                  ? "Bản xem trước"
                  : availability === "LIMITED"
                    ? "Nội dung giới hạn"
                    : "Sắp có";

            return (
              <Card
                key={lvl.id}
                className={`border transition-all ${
                  availability === "LIMITED"
                    ? "border-red-400 bg-white shadow-sm ring-1 ring-red-400/30"
                    : "border-slate-200 bg-white/80"
                }`}
              >
                <CardHeader className="p-6 pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-900 font-extrabold text-base shadow-sm">
                        {lvl.levelCode.split(" ")[0]}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg font-bold text-slate-900">
                            {lvl.titleVi}
                          </CardTitle>
                          <Badge
                            variant={availability === "LIMITED" ? "warning" : "outline"}
                            className="text-[10px]"
                            title={availability}
                          >
                            {availabilityLabel}
                          </Badge>
                        </div>
                        <CardDescription className="text-xs mt-0.5">
                          {lvl.descriptionVi}
                        </CardDescription>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 self-end sm:self-auto">
                      <div className="flex items-center gap-1 font-medium">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {lvl.estimatedStudyHours === 0
                            ? "Thời lượng học chưa được xác minh"
                            : `Ước tính: ${lvl.estimatedStudyHours} giờ`}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6 pt-2">
                  <div className="mt-2 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Khóa học trong cấp độ {lvl.levelCode}:
                    </h4>

                    {courses.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {courses.map((course) => (
                          <div
                            key={course.id}
                            className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 hover:border-red-400 transition-all flex flex-col justify-between"
                          >
                            <div>
                              <h5 className="font-bold text-xs text-slate-900">{course.titleVi}</h5>
                              {!course.isPublished && (
                                <Badge variant="warning" className="mt-2 text-[10px]">
                                  Bản xem trước · cần biên tập
                                </Badge>
                              )}
                              <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
                                {course.descriptionVi}
                              </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2">
                              <span className="text-[11px] text-slate-500">
                                {course.totalLessons} bài học
                              </span>
                              <Link
                                href={`/courses/${course.id}`}
                                className={buttonVariants({
                                  size: "sm",
                                  variant: "outline",
                                  className: "h-7 text-xs gap-1",
                                })}
                              >
                                <span>Vào học</span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
                        Chưa có khóa học đã công bố cho cấp độ {lvl.levelCode} trong khung này.
                      </div>
                    )}

                    {levelExams.length > 0 ? (
                      levelExams.map((exam) => (
                        <div
                          key={exam.id}
                          className="mt-3 flex items-center justify-between rounded-lg bg-red-50/60 p-3 border border-red-200/60 text-xs"
                        >
                          <div className="flex items-center gap-2 text-red-900">
                            <Award className="h-4 w-4 text-red-600" />
                            <span>
                              Bài luyện{" "}
                              {activeTab === "hsk_legacy"
                                ? "HSK 2.0"
                                : activeTab === "hsk_3_0"
                                  ? "HSK 3.0"
                                  : "TOCFL"}{" "}
                              ({lvl.levelCode})
                            </span>
                          </div>
                          <Link
                            href={`/exams?${new URLSearchParams({ lang: "zh", track: exam.examFramework, level: lvl.levelCode })}`}
                            className={buttonVariants({
                              size: "sm",
                              variant: "ghost",
                              className: "h-7 text-xs text-red-900 hover:bg-red-100 font-semibold shrink-0",
                            })}
                          >
                            Mở bài luyện →
                          </Link>
                        </div>
                      ))
                    ) : (
                      <div className="mt-3 rounded-lg border border-dashed border-red-200 p-3 text-xs text-red-900">
                        Chưa có bài thi đã công bố cho {lvl.levelCode} trong khung này.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
