"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { SEED_LEVELS, SEED_COURSES } from "@/lib/db/seed-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Clock, Award, CheckCircle2 } from "lucide-react";

export default function ChineseLearnPathPage() {
  const { setActiveLanguage } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"hsk" | "tocfl">("hsk");

  useEffect(() => {
    setActiveLanguage("zh");
  }, [setActiveLanguage]);

  const levels = SEED_LEVELS.filter((l) => l.frameworkId === activeTab);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-600 to-red-700 p-6 text-white shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-red-100 uppercase tracking-wider mb-1">
          <span>🇨🇳 Tiếng Trung Quốc Tế • HSK 3.0 & TOCFL</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Lộ Trình Tiếng Trung Tiêu Chuẩn Quốc Tế
        </h1>
        <p className="mt-2 text-xs text-red-100 max-w-2xl leading-relaxed">
          Hệ thống đào tạo toàn diện hỗ trợ chuyển đổi Giản thể & Phồn thể, phiên âm Pinyin chuẩn Bắc Kinh và Bopomofo Đài Loan.
        </p>
      </div>

      {/* Framework Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          onClick={() => setActiveTab("hsk")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "hsk"
              ? "bg-red-600 text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>Khung HSK 3.0 (HSK 1 – 9)</span>
          <Badge variant="outline" className="text-[10px] text-white border-white/40">
            Trung Quốc Đại Lục
          </Badge>
        </button>

        <button
          onClick={() => setActiveTab("tocfl")}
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
        {levels.map((lvl) => {
          const courses = SEED_COURSES.filter((c) => c.levelId === lvl.id);
          const isCurrent = lvl.levelCode === "HSK 1" || lvl.levelCode.includes("Band A");

          return (
            <Card
              key={lvl.id}
              className={`border transition-all ${
                isCurrent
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
                        {isCurrent ? (
                          <Badge variant="chinese" className="text-[10px]">
                            Đang học
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px]">
                            Khả dụng
                          </Badge>
                        )}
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
                      Đang cập nhật khóa học chuyên sâu cho cấp độ {lvl.levelCode}. Học viên có thể làm đề thi thử để củng cố kiến thức.
                    </div>
                  )}

                  {/* Mock Exam Link */}
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-red-50/60 p-3 border border-red-200/60 text-xs">
                    <div className="flex items-center gap-2 text-red-900">
                      <Award className="h-4 w-4 text-red-600" />
                      <span>Đề thi thử chuẩn {activeTab.toUpperCase()} ({lvl.levelCode})</span>
                    </div>
                    <Link href={`/exams?lang=zh&level=${lvl.levelCode}`}>
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-red-900 hover:bg-red-100 font-semibold">
                        Làm đề thi thử →
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

