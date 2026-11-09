"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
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

export default function GermanLearnPathPage() {
  const { setActiveLanguage } = useAuthStore();
  const germanLevels = SEED_LEVELS.filter((l) => l.frameworkId === "cefr");

  useEffect(() => {
    setActiveLanguage("de");
  }, [setActiveLanguage]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-500 to-amber-600 p-6 text-white shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-100 uppercase tracking-wider mb-1">
          <span>🇩🇪 Tiếng Đức • Khung Chuẩn CEFR</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Lộ Trình Tiếng Đức Toàn Diện (A1 – C2)
        </h1>
        <p className="mt-2 text-xs text-amber-100 max-w-2xl leading-relaxed">
          Được thiết kế theo tiêu chuẩn Hội đồng Châu Âu và các viện khảo thí Goethe-Institut, telc GmbH, ÖSD.
          Hoàn thành từng cấp độ để mở khóa đề thi thử tương ứng.
        </p>
      </div>

      {/* Levels Grid */}
      <div className="space-y-6">
        {germanLevels.map((lvl, index) => {
          const courses = LEARNER_COURSES.filter((c) => c.levelId === lvl.id);
          const levelExams = SEED_EXAMINATIONS.filter(
            (exam) => exam.languageCode === "de" && exam.levelCode === lvl.levelCode && exam.isPublished
          );
          const availability = getLevelAvailability(lvl.id, LEARNER_COURSES, LEARNER_UNITS, LEARNER_LESSONS);
          const availabilityLabel = availability === "AVAILABLE"
            ? "Đã thẩm định"
            : availability === "LIMITED"
              ? "Nội dung giới hạn"
              : "Sắp có";

          return (
            <Card
              key={lvl.id}
              className={`border transition-all ${
                availability === "LIMITED"
                  ? "border-amber-400 bg-white shadow-sm ring-1 ring-amber-400/30"
                  : "border-slate-200 bg-white/80"
              }`}
            >
              <CardHeader className="p-6 pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-900 font-extrabold text-xl shadow-2xs">
                      {lvl.levelCode}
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
                      <span>Ước tính: {lvl.estimatedStudyHours} giờ</span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6 pt-2">
                {/* Courses inside this level */}
                <div className="mt-2 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Khóa học trong cấp độ {lvl.levelCode}:
                  </h4>

                  {courses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {courses.map((course) => (
                        <div
                          key={course.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 hover:border-amber-400 transition-all flex flex-col justify-between"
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
                      Chưa có khóa học đã công bố cho trình độ {lvl.levelCode}.
                    </div>
                  )}

                  {/* Mock Exam Link for this level */}
                  {levelExams.length > 0 ? levelExams.map((exam) => (
                    <div key={exam.id} className="mt-3 flex items-center justify-between rounded-lg bg-amber-50/60 p-3 border border-amber-200/60 text-xs">
                      <div className="flex items-center gap-2 text-amber-900">
                        <Award className="h-4 w-4 text-amber-600" />
                        <span>Bài luyện {exam.examFramework.toUpperCase()} {lvl.levelCode}</span>
                      </div>
                      <Link href={`/exams?${new URLSearchParams({ lang: "de", track: exam.examFramework, level: lvl.levelCode })}`}>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-amber-900 hover:bg-amber-100 font-semibold">
                          Mở bài luyện →
                        </Button>
                      </Link>
                    </div>
                  )) : (
                    <div className="mt-3 rounded-lg border border-dashed border-amber-200 p-3 text-xs text-amber-900">
                      Chưa có bài thi đã công bố cho trình độ {lvl.levelCode}.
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

