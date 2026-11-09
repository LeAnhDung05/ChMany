"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { buildChineseFrameworkQuery, resolveChineseFramework } from "@/lib/language-routing";
import { SEED_LEVELS, SEED_COURSES, SEED_LESSONS, SEED_UNITS, SEED_EXAMINATIONS } from "@/lib/db/seed-data";
import { getWave1Catalog } from "@/lib/curriculum/wave1-curriculum";
import { getLevelAvailability } from "@/lib/curriculum/availability";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Clock, Award, CheckCircle2 } from "lucide-react";

const WAVE1 = getWave1Catalog();
const LEARNER_COURSES = [...SEED_COURSES, ...WAVE1.courses];
const LEARNER_UNITS = [...SEED_UNITS, ...WAVE1.units];
const LEARNER_LESSONS = [...SEED_LESSONS, ...WAVE1.lessons];

export default function ChineseLearnPathPage() {
  const { setActiveLanguage } = useAuthStore();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = resolveChineseFramework(searchParams.get("track"));

  useEffect(() => {
    setActiveLanguage("zh");
  }, [setActiveLanguage]);

  const allLevels = [...SEED_LEVELS, ...WAVE1.levels];
  const levels = useMemo(() => {
    if (!activeTab) return [];
    const filtered = allLevels.filter((l) =>
      l.frameworkId === activeTab && !(activeTab === "tocfl" && l.id === "zh_tocfl1")
    );
    if (activeTab === "tocfl") {
      // Sort TOCFL levels logically: Level 1 -> Level 2 -> Band B -> Band C
      const priorityOrder: Record<string, number> = {
        zh_tocfl_level1: 1,
        zh_tocfl_level2: 2,
        zh_tocfl2: 3,
        zh_tocfl3: 4,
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
      {/* Header */}
      <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-600 to-red-700 p-6 text-white shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-red-100 uppercase tracking-wider mb-1">
          <span>🇨🇳 Tiếng Trung • HSK Legacy, HSK 3.0 và TOCFL</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Lộ Trình Tiếng Trung Tiêu Chuẩn Quốc Tế
        </h1>
        <p className="mt-2 text-xs text-red-100 max-w-2xl leading-relaxed">
          Chọn đúng chương trình học. HSK 3.0 và HSK Legacy được tách riêng; TOCFL ưu tiên chữ Phồn thể và cách dùng tại Đài Loan.
        </p>
      </div>

      {/* Framework Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          aria-pressed={activeTab === "hsk_legacy"}
          onClick={() => selectFramework("hsk_legacy")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "hsk_legacy"
              ? "bg-red-600 text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>Khung HSK truyền thống 2.0 (HSK 1–6)</span>
          <Badge variant="outline" className="text-[10px] text-white border-white/40">
            Trung Quốc Đại Lục
          </Badge>
        </button>

        <button
          aria-pressed={activeTab === "hsk_3_0"}
          onClick={() => selectFramework("hsk_3_0")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "hsk_3_0" ? "bg-red-600 text-white shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>HSK 3.0 (Levels 1–9)</span>
          <Badge variant="outline" className="text-[10px] text-white border-white/40">Đề cương mới</Badge>
        </button>

        <button
          aria-pressed={activeTab === "tocfl"}
          onClick={() => selectFramework("tocfl")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "tocfl"
              ? "bg-red-600 text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>Khung TOCFL (Band A, B, C)</span>
          <Badge variant="outline" className="text-[10px] text-white border-white/40">
            Đài Loan (Phồn thể)
          </Badge>
        </button>
      </div>

      {/* Levels list */}
      <div className="space-y-6">
        {!activeTab ? (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            Khung học không hợp lệ. Hãy chọn HSK Legacy, HSK 3.0 hoặc TOCFL để xem đúng nội dung.
          </div>
        ) : null}
        {levels.map((lvl) => {
          const courses = LEARNER_COURSES.filter((c) => c.levelId === lvl.id && c.id !== "course_zh_tocfl_band_a");
          const levelExams = SEED_EXAMINATIONS.filter(
            (exam) => exam.languageCode === "zh" && exam.examFramework === activeTab && exam.levelCode === lvl.levelCode && exam.isPublished
          );
          const availability = getLevelAvailability(lvl.id, LEARNER_COURSES, LEARNER_UNITS, LEARNER_LESSONS);
          const hasPreviewCourses = courses.some((course) => !course.isPublished);
          const availabilityLabel = availability === "AVAILABLE"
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
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-900 font-extrabold text-base shadow-2xs">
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
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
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
                            {!course.isPublished && <Badge variant="warning" className="mt-2 text-[10px]">Bản xem trước · cần biên tập</Badge>}
                            <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                              {course.descriptionVi}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2">
                            <span className="text-[11px] text-slate-500">
                              {course.totalLessons} bài học
                            </span>
                            <Link href={`/courses/${course.id}`}>
                              <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                                <span>Vào học</span>
                                <ArrowRight className="h-3 w-3" />
                              </Button>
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

                  {levelExams.length > 0 ? levelExams.map((exam) => (
                    <div key={exam.id} className="mt-3 flex items-center justify-between rounded-lg bg-red-50/60 p-3 border border-red-200/60 text-xs">
                      <div className="flex items-center gap-2 text-red-900">
                        <Award className="h-4 w-4 text-red-600" />
                        <span>
                          Bài luyện {activeTab === "hsk_legacy" ? "HSK Legacy" : activeTab === "hsk_3_0" ? "HSK 3.0" : "TOCFL"} ({lvl.levelCode})
                        </span>
                      </div>
                      <Link href={`/exams?${new URLSearchParams({ lang: "zh", track: exam.examFramework, level: lvl.levelCode })}`}>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-red-900 hover:bg-red-100 font-semibold">
                          Mở bài luyện →
                        </Button>
                      </Link>
                    </div>
                  )) : (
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
    </div>
  );
}

