"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { DEFAULT_DAILY_GOAL_MINUTES } from "@/lib/learning-loop/profile-enrollments";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Calendar,
  Target,
  Clock,
  CheckCircle2,
  ArrowRight,
  Save,
  Sparkles,
  BookOpen,
} from "lucide-react";

const PURPOSES = [
  { id: "communication", label: "Giao tiếp thực tế hàng ngày" },
  { id: "exam_prep", label: "Luyện thi chứng chỉ (Goethe / telc / HSK / TOCFL)" },
  { id: "study_abroad", label: "Du học Đức / Du học nghề / Du học Đài Loan" },
  { id: "work", label: "Công việc & Môi trường doanh nghiệp" },
  { id: "travel", label: "Du lịch & Trải nghiệm văn hóa" },
] as const;

export default function StudyPlanPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const isGerman = activeLanguage === "de";

  const [currentLevel, setCurrentLevel] = useState(isGerman ? "A1" : "HSK 1");
  const [targetLevel, setTargetLevel] = useState(isGerman ? "A2" : "HSK 2");
  const [dailyMinutes, setDailyMinutes] = useState<number>(DEFAULT_DAILY_GOAL_MINUTES);
  const [targetDate, setTargetDate] = useState<string>(() => {
    const d = new Date(Date.now() + 90 * 86_400_000);
    return d.toISOString().slice(0, 10);
  });
  const [purpose, setPurpose] = useState<"communication" | "study_abroad" | "exam_prep" | "work" | "travel">(
    "communication"
  );
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    setCurrentLevel(isGerman ? "A1" : "HSK 1");
    setTargetLevel(isGerman ? "A2" : "HSK 2");
    setSaveMessage(null);

    if (!user) return;
    fetch(`/api/study-plan?language=${activeLanguage}`, { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.plan) {
          setCurrentLevel(json.plan.currentLevel || (isGerman ? "A1" : "HSK 1"));
          setTargetLevel(json.plan.targetLevel || (isGerman ? "A2" : "HSK 2"));
          setDailyMinutes(
            json?.settings?.dailyGoalMinutes ?? json.plan.dailyMinutes ?? DEFAULT_DAILY_GOAL_MINUTES
          );
          if (json.plan.targetDate) setTargetDate(json.plan.targetDate);
          setPurpose(json.plan.learningPurpose || "communication");
          setShowOnLeaderboard(
            json?.settings?.showOnLeaderboard ?? json.plan.showOnLeaderboard ?? true
          );
        }
      })
      .catch(() => {});
  }, [user, activeLanguage, isGerman]);

  // Compute concrete personalized study roadmap
  const roadmap = useMemo(() => {
    const wordsPerDay = dailyMinutes <= 10 ? 8 : dailyMinutes <= 15 ? 12 : dailyMinutes <= 20 ? 18 : 25;
    const lessonsPerWeek = dailyMinutes <= 10 ? 3 : dailyMinutes <= 15 ? 5 : dailyMinutes <= 20 ? 6 : 7;
    const estimatedWeeks = Math.max(4, Math.round(1800 / Math.max(10, dailyMinutes * 7)));
    return {
      wordsPerDay,
      lessonsPerWeek,
      estimatedWeeks,
      srsMinutes: Math.max(3, Math.round(dailyMinutes * 0.25)),
      lessonMinutes: Math.max(5, Math.round(dailyMinutes * 0.5)),
      practiceMinutes: Math.max(2, dailyMinutes - Math.round(dailyMinutes * 0.75)),
    };
  }, [dailyMinutes]);

  const handleSavePlan = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      if (!user) {
        setSaveMessage("Kế hoạch tạm đã cập nhật. Hãy đăng nhập để đồng bộ kế hoạch học lên tài khoản.");
        return;
      }
      const res = await fetch("/api/study-plan", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          languageCode: activeLanguage,
          targetFramework: isGerman ? "cefr" : "hsk_legacy",
          currentLevel,
          targetLevel,
          dailyMinutes,
          targetDate: targetDate || null,
          learningPurpose: purpose,
          showOnLeaderboard,
        }),
      });
      if (!res.ok) throw new Error("Không thể lưu kế hoạch học tập.");
      setSaveMessage("Đã lưu kế hoạch học tập cá nhân và đồng bộ lên Bàn học (Dashboard)!");
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Lỗi lưu kế hoạch.");
    } finally {
      setSaving(false);
    }
  };

  const levelChoices = isGerman
    ? ["Số 0 (Mới bắt đầu)", "A1", "A2", "B1", "B2"]
    : ["Số 0 (Mới bắt đầu)", "HSK 1", "HSK 2", "HSK 3", "HSK 4", "TOCFL Band A", "TOCFL Band B"];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-primary mb-1.5">
            <Target className="h-3.5 w-3.5" />
            <span>Thiết Lập Kế Hoạch Học Tập Cá Nhân</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Lộ Trình Học {isGerman ? "Tiếng Đức" : "Tiếng Trung"} Dành Riêng Cho Bạn
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Tự động phân bổ thời lượng mỗi ngày cho Từ vựng SRS, Bài học tương tác và Luyện tập phản xạ.
          </p>
        </div>

        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveLanguage("de")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              isGerman ? "bg-amber-600 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            type="button"
            onClick={() => setActiveLanguage("zh")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              !isGerman ? "bg-red-600 text-white" : "text-slate-600"
            }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CONFIGURATION FORM */}
        <Card className="lg:col-span-7 border-slate-200 bg-white shadow-2xs">
          <CardHeader className="p-6 pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-bold text-slate-900">
              Cấu hình mục tiêu học tập
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Trình độ hiện tại
                </label>
                <select
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium"
                >
                  {levelChoices.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Trình độ mục tiêu
                </label>
                <select
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium"
                >
                  {levelChoices.slice(1).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Thời gian cam kết mỗi ngày (mục tiêu chung toàn tài khoản)
              </label>
              <p className="text-[11px] text-slate-500 mb-2">
                Mặc định 20 phút/ngày tổng cộng. Nếu học song ngữ Đức – Trung, hai ngôn ngữ luân phiên trong cùng quỹ thời gian này thay vì nhân đôi.
              </p>
              <div className="grid grid-cols-5 gap-2">
                {[10, 15, 20, 30, 45].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDailyMinutes(m)}
                    className={`py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      dailyMinutes === m
                        ? "bg-primary text-white border-primary"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {m} phút
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Mục đích học chính
                </label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as typeof purpose)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium"
                >
                  {PURPOSES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Ngày dự kiến hoàn thành
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showOnLeaderboard}
                onChange={(e) => setShowOnLeaderboard(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-primary"
              />
              <span>Hiển thị tên & điểm XP của tôi trên Bảng xếp hạng học tập</span>
            </label>

            {saveMessage && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}

            <Button onClick={() => void handleSavePlan()} disabled={saving} className="gap-2 text-xs font-bold">
              <Save className="h-4 w-4" />
              <span>{saving ? "Đang lưu kế hoạch..." : "Lưu kế hoạch học tập"}</span>
            </Button>
          </CardContent>
        </Card>

        {/* GENERATED ROADMAP PREVIEW */}
        <Card className="lg:col-span-5 border-slate-200 bg-white shadow-2xs">
          <CardHeader className="p-6 pb-3 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-bold text-slate-900">
                Lịch trình đề xuất cho bạn
              </CardTitle>
              <Badge variant={isGerman ? "german" : "chinese"}>
                {dailyMinutes} phút / ngày
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Tự động tính toán dựa trên mục tiêu {currentLevel} → {targetLevel}.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="text-[11px] text-slate-500">Số bài / tuần</div>
                <div className="text-xl font-extrabold text-primary mt-0.5">{roadmap.lessonsPerWeek} bài</div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="text-[11px] text-slate-500">Từ mới / ngày</div>
                <div className="text-xl font-extrabold text-emerald-700 mt-0.5">{roadmap.wordsPerDay} từ</div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="font-bold text-slate-900">Phân bổ mỗi buổi học ({dailyMinutes} phút):</div>
              <div className="rounded-xl border border-slate-200/80 p-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  <span>1. Ôn thẻ từ vựng đến hạn (SRS)</span>
                </span>
                <span className="font-bold text-slate-900">{roadmap.srsMinutes} phút</span>
              </div>
              <div className="rounded-xl border border-slate-200/80 p-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>2. Học bài mới (4 chế độ tương tác)</span>
                </span>
                <span className="font-bold text-slate-900">{roadmap.lessonMinutes} phút</span>
              </div>
              <div className="rounded-xl border border-slate-200/80 p-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600" />
                  <span>3. Luyện tập củng cố / Truyện song ngữ</span>
                </span>
                <span className="font-bold text-slate-900">{roadmap.practiceMinutes} phút</span>
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3.5 text-xs text-indigo-950 flex items-center gap-2.5">
              <Calendar className="h-4 w-4 text-primary shrink-0" />
              <span>
                Dự kiến hoàn thành lộ trình trong khoảng <strong>{roadmap.estimatedWeeks} tuần</strong> nếu duy trì đều đặn.
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Link href={currentLevel.includes("Số 0") ? `/beginner?lang=${activeLanguage}` : `/courses?lang=${activeLanguage}`}>
                <Button className="w-full gap-1.5 text-xs font-bold">
                  <span>
                    {currentLevel.includes("Số 0")
                      ? "Bắt đầu ngay từ Bước 1 (Số 0)"
                      : "Vào khóa học phù hợp ngay"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full text-xs font-semibold">
                  Quay về Bàn học
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
