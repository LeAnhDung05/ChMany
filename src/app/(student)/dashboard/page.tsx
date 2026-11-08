"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { repository } from "@/lib/db/repository";
import { Course, ExamResult, VocabularyReview } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Flame,
  Sparkles,
  BookOpen,
  Award,
  ArrowRight,
  Headphones,
  Calendar,
  BrainCircuit,
  Layers,
  Zap,
  Volume2,
} from "lucide-react";
import { studentDataReadiness } from "@/config/student-data-readiness";

export default function StudentDashboardPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [courses, setCourses] = useState<Course[]>([]);
  const [srsQueue, setSrsQueue] = useState<VocabularyReview[]>([]);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [totalXp, setTotalXp] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [completedLessonsCount, setCompletedLessonsCount] = useState(0);
  const metricsAvailable = Boolean(user) && studentDataReadiness.durablePersistence;

  useEffect(() => {
    async function loadData() {
      const loadedCourses = await repository.getCourses(activeLanguage);
      setCourses(loadedCourses);

      if (user && studentDataReadiness.durablePersistence) {
        const [queue, results, streak, xp, progress] = await Promise.all([
          repository.getSrsQueue(user.id, activeLanguage),
          repository.getExamResultsByUserId(user.id),
          repository.getUserStreak(user.id),
          repository.getUserTotalXp(user.id),
          repository.getUserLessonProgress(user.id),
        ]);
        setSrsQueue(queue);
        setExamResults(results.filter((r: ExamResult) => r.languageCode === activeLanguage));
        setStreakDays(streak.currentStreak);
        setTotalXp(xp);
        const count = Object.values(progress).filter(Boolean).length;
        setCompletedLessonsCount(count);
      } else {
        setSrsQueue([]);
        setStreakDays(0);
        setTotalXp(0);
        setCompletedLessonsCount(0);
      }
    }
    loadData();
  }, [user, activeLanguage]);

  const activeCourse = courses[0];
  const totalCourseLessons = activeCourse?.totalLessons ?? 0;
  const progressPercent = Math.min(100, Math.round((completedLessonsCount / Math.max(1, totalCourseLessons)) * 100));

  const formattedDate = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  const recommendationText = !metricsAvailable
    ? "Tiến độ, lịch ôn tập và thành tích chưa khả dụng vì chưa có lưu trữ học tập bền vững."
    : activeLanguage === "de"
    ? srsQueue.length > 0
      ? `Hôm nay bạn có ${srsQueue.length} từ vựng tiếng Đức cần ôn tập và bài học A1 sẵn sàng.`
      : "Chưa có từ vựng nào đến hạn ôn tập. Tiến độ ôn tập cần tài khoản và chưa được lưu bền vững."
    : srsQueue.length > 0
      ? `Hôm nay bạn có ${srsQueue.length} chữ Hán HSK cần ôn tập và bài luyện nghe thanh điệu.`
      : "Chưa có từ vựng nào đến hạn ôn tập. Tiến độ ôn tập cần tài khoản và chưa được lưu bền vững.";

  return (
    <div className="space-y-8">
      {/* 1. WELCOME HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <Calendar className="h-3.5 w-3.5" />
            <span className="capitalize">{formattedDate}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Chào mừng trở lại, {user?.fullName || "Học viên"}! 👋
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            {recommendationText}
          </p>
        </div>

        {/* Distinct Language Switcher Pill */}
        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 self-start md:self-auto shadow-inner">
          <button
            onClick={() => setActiveLanguage("de")}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              activeLanguage === "de"
                ? "bg-amber-500 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>🇩🇪</span>
            <span>Tiếng Đức (A1-C2)</span>
          </button>
          <button
            onClick={() => setActiveLanguage("zh")}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              activeLanguage === "zh"
                ? "bg-red-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>🇨🇳</span>
            <span>Tiếng Trung (HSK/TOCFL)</span>
          </button>
        </div>
      </div>

      {/* 2. STATS & GAMIFICATION METRICS */}
      {metricsAvailable ? (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Streak */}
        <Card className="border-amber-200/80 bg-gradient-to-br from-amber-50/50 to-white shadow-2xs">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between text-xs text-amber-800 font-semibold">
              <span>Chuỗi học (Streak)</span>
              <Flame className="h-4 w-4 text-amber-500 fill-amber-500" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-extrabold text-slate-900">{streakDays} Ngày</div>
            <p className="text-[11px] text-slate-500 mt-1">Đạt mục tiêu học 5 ngày liên tiếp!</p>
          </CardContent>
        </Card>

        {/* Total XP */}
        <Card className="border-indigo-200/80 bg-gradient-to-br from-indigo-50/50 to-white shadow-2xs">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between text-xs text-indigo-800 font-semibold">
              <span>Điểm kinh nghiệm</span>
              <Sparkles className="h-4 w-4 text-indigo-600" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-extrabold text-slate-900">{totalXp} XP</div>
            <p className="text-[11px] text-slate-500 mt-1">Hạng Bạc • Cần 120 XP để lên Hạng Vàng</p>
          </CardContent>
        </Card>

        {/* Due SRS Words */}
        <Card className="border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 to-white shadow-2xs">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between text-xs text-emerald-800 font-semibold">
              <span>Từ vựng đến hạn (SRS)</span>
              <BrainCircuit className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-extrabold text-slate-900">{srsQueue.length} Từ</div>
            <Link href={`/vocabulary?lang=${activeLanguage}`} className="text-[11px] text-emerald-700 font-semibold hover:underline mt-1 inline-block">
              Ôn tập ngay →
            </Link>
          </CardContent>
        </Card>

        {/* Exams Taken */}
        <Card className="border-purple-200/80 bg-gradient-to-br from-purple-50/50 to-white shadow-2xs">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between text-xs text-purple-800 font-semibold">
              <span>Đề thi đã thử sức</span>
              <Award className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-extrabold text-slate-900">{examResults.length} Đề</div>
            <Link href="/exam-history" className="text-[11px] text-purple-700 font-semibold hover:underline mt-1 inline-block">
              Xem lịch sử thi →
            </Link>
          </CardContent>
        </Card>
      </div>
      ) : (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Tiến độ học tập, XP, chuỗi ngày, số từ đến hạn và kết quả thi sẽ hiển thị khi có tài khoản đã xác thực và lưu trữ bền vững.
        </div>
      )}

      {/* 3. CONTINUE LEARNING & DAILY GOALS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CONTINUE LEARNING BANNER (2 COLS) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200 shadow-xs overflow-hidden">
            <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-3.5 px-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Khóa học đang có
                </span>
                <Badge variant={activeLanguage === "de" ? "german" : "chinese"}>
                  {activeLanguage === "de" ? "Tiếng Đức A1.1" : "Tiếng Trung HSK 1"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {activeCourse ? (
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{activeCourse.titleVi}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {activeCourse.descriptionVi}
                  </p>

                  {metricsAvailable && <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span>Tiến độ khóa học</span>
                      <span className="font-semibold text-slate-700">{progressPercent}% ({completedLessonsCount}/{totalCourseLessons} bài học)</span>
                    </div>
                    <Progress value={progressPercent} className="h-2" />
                  </div>}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      href={activeLanguage === "de" ? "/lessons/lesson_de_hello" : "/lessons/lesson_zh_pinyin"}
                    >
                      <Button size="sm" className="gap-2 text-xs font-semibold">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Mở bài học</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <Link href={`/courses?lang=${activeLanguage}`}>
                      <Button variant="outline" size="sm" className="text-xs">
                        Xem danh sách bài học
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-500">
                  Chưa có khóa học nào. Vui lòng vào mục Lộ trình để chọn khóa học.
                </div>
              )}
            </CardContent>
          </Card>

          {/* QUICK PRACTICE MODULES SHORTCUT (6 INNOVATIVE HUBS) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Link
              href={`/vocabulary?lang=${activeLanguage}`}
              className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-center hover:border-primary/60 hover:shadow-2xs transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <span className="font-bold text-xs text-slate-900">Từ Vựng SRS</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Lặp lại ngắt quãng</span>
            </Link>

            <Link
              href="/speed-quiz"
              className="flex flex-col items-center justify-center rounded-xl border border-amber-200/80 bg-gradient-to-b from-amber-50/40 to-white p-4 text-center hover:border-amber-400 hover:shadow-2xs transition-all group relative overflow-hidden"
            >
              <span className="absolute top-1.5 right-1.5 bg-red-600 text-[9px] font-black text-white px-1.5 py-0.2 rounded-full">
                HOT
              </span>
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Zap className="h-5 w-5 fill-amber-500" />
              </div>
              <span className="font-bold text-xs text-slate-900">Phản Xạ 60s</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Tốc độ & Combo</span>
            </Link>

            <Link
              href="/shadowing"
              className="flex flex-col items-center justify-center rounded-xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/40 to-white p-4 text-center hover:border-indigo-400 hover:shadow-2xs transition-all group relative overflow-hidden"
            >
              <span className="absolute top-1.5 right-1.5 bg-primary text-[9px] font-black text-white px-1.5 py-0.2 rounded-full">
                MỚI
              </span>
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Volume2 className="h-5 w-5" />
              </div>
              <span className="font-bold text-xs text-slate-900">Shadowing Lab</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Luyện âm & Thu giọng</span>
            </Link>

            <Link
              href={`/grammar?lang=${activeLanguage}`}
              className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-center hover:border-primary/60 hover:shadow-2xs transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Layers className="h-5 w-5" />
              </div>
              <span className="font-bold text-xs text-slate-900">Ngữ Pháp</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Quy tắc & Ví dụ</span>
            </Link>

            <Link
              href={`/listening?lang=${activeLanguage}`}
              className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-center hover:border-primary/60 hover:shadow-2xs transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Headphones className="h-5 w-5" />
              </div>
              <span className="font-bold text-xs text-slate-900">Luyện Nghe</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Audio 0.75x - 1.2x</span>
            </Link>

            <Link
              href={`/exams?lang=${activeLanguage}`}
              className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-center hover:border-primary/60 hover:shadow-2xs transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Award className="h-5 w-5" />
              </div>
              <span className="font-bold text-xs text-slate-900">Đề thi thực hành</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Phiên thi chưa khả dụng</span>
            </Link>
          </div>

          <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            Gói trả phí chưa khả dụng. Hiện chưa nhận thanh toán hoặc kích hoạt quyền lợi Pro.
          </div>
        </div>

        {/* TODAY'S LEARNING GOALS & RECENT ACTIVITY (1 COL) */}
        <div className="space-y-6">
          {/* Daily Goals */}
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="py-4 px-5 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">Mục tiêu hôm nay</CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <p role="status" className="text-xs leading-relaxed text-slate-600">
                Mục tiêu và hoạt động trong ngày chưa khả dụng khi tiến độ chưa được lưu bền vững.
              </p>
            </CardContent>
          </Card>

          {/* Quick Exam Shortcut Card */}
          <Card className="border-purple-200 bg-gradient-to-br from-purple-50/40 via-white to-purple-50/20 shadow-xs">
            <CardHeader className="p-5 pb-2">
              <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">
                Danh mục đề thi
              </span>
              <CardTitle className="text-sm font-bold text-slate-900 mt-1">
                {activeLanguage === "de"
                  ? "Luyện tập tiếng Đức A1"
                  : "Luyện tập tiếng Trung HSK 1"}
              </CardTitle>
              <CardDescription className="text-xs">
                Đề luyện tập độc lập. Phiên thi, tự lưu bài và điểm hiện chưa khả dụng.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-3">
              <Link href={`/exams?lang=${activeLanguage}`}>
                <Button size="sm" className="w-full bg-purple-700 hover:bg-purple-800 text-xs font-semibold gap-1.5">
                  <Award className="h-3.5 w-3.5" />
                  <span>Xem danh mục đề</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

    </div>
  );
}

