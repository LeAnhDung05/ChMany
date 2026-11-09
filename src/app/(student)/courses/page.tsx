"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { Course } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Clock, CheckCircle2, Search, Lock, Crown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { isUserPro } from "@/lib/subscription";

export default function CoursesPage() {
  const { user } = useAuthStore();
  const { activeLanguage } = useRouteLanguage();
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "preview">("all");

  const hasPro = isUserPro(user);

  useEffect(() => {
    async function load() {
      const data = await repository.getCourses(activeLanguage);
      setCourses(data);
    }
    load();
  }, [activeLanguage]);

  const publishedCount = courses.filter((c) => c.isPublished).length;
  const previewCount = courses.filter((c) => !c.isPublished).length;

  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.titleVi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.descriptionVi.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (statusFilter === "published") return c.isPublished;
    if (statusFilter === "preview") return !c.isPublished;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Khóa Học Tiếng Đức" : "Khóa Học Tiếng Trung"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Học theo đơn vị bài học tích hợp đối thoại, từ vựng và bài tập tương tác từ A1 đến C2.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Tìm kiếm khóa học..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Publication Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
        <button
          onClick={() => setStatusFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            statusFilter === "all"
              ? "bg-slate-900 text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Tất cả khóa học ({courses.length})
        </button>
        <button
          onClick={() => setStatusFilter("published")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            statusFilter === "published"
              ? "bg-emerald-700 text-white shadow-xs"
              : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Đã phát hành ({publishedCount})</span>
        </button>
        <button
          onClick={() => setStatusFilter("preview")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            statusFilter === "preview"
              ? "bg-amber-700 text-white shadow-xs"
              : "bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200"
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>Bản xem trước · Thẩm định ({previewCount})</span>
        </button>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCourses.map((course) => {
          const isLocked = course.isPro && !hasPro;

          return (
            <Card
              key={course.id}
              className={`border-slate-200 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between ${
                isLocked ? "bg-slate-50/60" : "bg-white"
              }`}
            >
              <CardHeader className="p-6 pb-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={course.languageCode === "de" ? "german" : "chinese"}>
                      {course.languageCode === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                    </Badge>
                    {course.isPro && (
                      <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-[10px] px-2 py-0.5 gap-1 shadow-xs border-amber-300">
                        <Crown className="h-3 w-3 fill-white" />
                        <span>Nội dung nâng cao</span>
                      </Badge>
                    )}
                    {!course.isPublished && (
                      <Badge variant="warning" className="text-[10px]">Bản xem trước · cần biên tập</Badge>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {course.totalLessons} bài học
                  </span>
                </div>
                <CardTitle className="text-base font-bold text-slate-900 leading-snug">
                  {course.titleVi}
                </CardTitle>
                <CardDescription className="text-xs mt-1.5 leading-relaxed">
                  {course.descriptionVi}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 pt-0">
                <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                  {isLocked ? (
                    <span className="text-xs font-semibold text-amber-700 flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5 text-amber-600" />
                      <span>Nội dung hiện chưa khả dụng</span>
                    </span>
                  ) : (
                    <span className={`text-xs font-semibold flex items-center gap-1 ${course.isPublished ? "text-emerald-700" : "text-amber-700"}`}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{course.isPublished ? "Đã phát hành" : "Có thể xem bản thử nghiệm"}</span>
                    </span>
                  )}

                  {isLocked ? (
                    <Button
                      size="sm"
                      disabled
                      variant="outline"
                      className="gap-1.5 text-xs"
                      title="Gói trả phí chưa mở bán"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Pro chưa khả dụng</span>
                    </Button>
                  ) : (
                    <Link href={`/courses/${course.id}`}>
                      <Button size="sm" className="gap-1.5 text-xs font-semibold">
                        <span>{course.isPublished ? "Xem nội dung bài học" : "Mở bản xem trước"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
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
