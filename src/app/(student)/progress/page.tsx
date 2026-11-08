"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { repository } from "@/lib/db/repository";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Flame,
  Sparkles,
  Award,
  CheckCircle2,
  Lock,
  Trophy,
  Star,
  Target,
} from "lucide-react";

export default function ProgressPage() {
  const { user } = useAuthStore();
  const [streakDays, setStreakDays] = useState(5);
  const [totalXp, setTotalXp] = useState(380);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [s, xp] = await Promise.all([
        repository.getUserStreak(user.id),
        repository.getUserTotalXp(user.id),
      ]);
      setStreakDays(s.currentStreak);
      setTotalXp(xp);
    }
    load();
  }, [user]);

  const achievements = [
    {
      id: "first_lesson",
      title: "Khởi Đầu Vững Chắc",
      description: "Hoàn thành bài học đầu tiên trên hệ thống",
      icon: CheckCircle2,
      isUnlocked: true,
      xpBonus: 50,
    },
    {
      id: "first_exam",
      title: "Thử Lửa Thành Công",
      description: "Hoàn thành và nộp bài thi thử đầu tiên",
      icon: Award,
      isUnlocked: true,
      xpBonus: 100,
    },
    {
      id: "streak_7",
      title: "Chiến Binh 7 Ngày",
      description: "Duy trì chuỗi học tập liên tục 7 ngày (hiện tại: 5/7)",
      icon: Flame,
      isUnlocked: false,
      xpBonus: 150,
    },
    {
      id: "words_100",
      title: "Vốn Từ Phong Phú",
      description: "Làm chủ 100 từ vựng theo thuật toán lặp lại ngắt quãng SM-2",
      icon: Star,
      isUnlocked: false,
      xpBonus: 200,
    },
    {
      id: "listening_pro",
      title: "Đôi Tai Vàng",
      description: "Đạt trên 85% điểm trong 3 bài thi nghe liên tiếp",
      icon: Trophy,
      isUnlocked: true,
      xpBonus: 120,
    },
    {
      id: "grammar_master",
      title: "Bậc Thầy Cú Pháp",
      description: "Hoàn thành tất cả các bài tập kiểm tra ngữ pháp cấp độ A1/HSK1",
      icon: Target,
      isUnlocked: false,
      xpBonus: 150,
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Huy Hiệu & Thành Tích Học Tập
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Mỗi ngày học tập đều được ghi nhận bằng chuỗi ngày (Streak) và điểm kinh nghiệm (XP).
        </p>
      </div>

      {/* Gamification Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Streak card */}
        <Card className="border-amber-200 bg-gradient-to-br from-amber-500/10 via-white to-amber-50/40 p-6 flex items-center gap-5 shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shrink-0">
            <Flame className="h-9 w-9 fill-white" />
          </div>
          <div>
            <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
              Chuỗi học liên tục
            </span>
            <div className="text-3xl font-black text-slate-900 mt-0.5">{streakDays} Ngày</div>
            <p className="text-xs text-slate-500 mt-1">
              Hãy tiếp tục học ngày mai để đạt mốc 7 ngày!
            </p>
          </div>
        </Card>

        {/* XP Card */}
        <Card className="border-indigo-200 bg-gradient-to-br from-indigo-500/10 via-white to-indigo-50/40 p-6 flex items-center gap-5 shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white shadow-md shrink-0">
            <Sparkles className="h-9 w-9" />
          </div>
          <div>
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Cấp độ & Điểm kinh nghiệm
            </span>
            <div className="text-3xl font-black text-slate-900 mt-0.5">{totalXp} XP</div>
            <p className="text-xs text-slate-500 mt-1">
              Hạng Bạc (Học viên chăm chỉ)
            </p>
          </div>
        </Card>
      </div>

      {/* Achievements Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 uppercase tracking-wider">
          Bộ sưu tập huy hiệu danh dự:
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => {
            const Icon = ach.icon;

            return (
              <Card
                key={ach.id}
                className={`border transition-all ${
                  ach.isUnlocked
                    ? "border-emerald-200 bg-white shadow-2xs"
                    : "border-slate-200 bg-slate-50/60 opacity-75"
                }`}
              >
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                        ach.isUnlocked
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-400"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    <Badge
                      variant={ach.isUnlocked ? "success" : "outline"}
                      className="text-[10px]"
                    >
                      {ach.isUnlocked ? "Đã mở khóa" : "Chưa mở khóa"}
                    </Badge>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{ach.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                    <span>Phần thưởng:</span>
                    <span className="text-primary font-bold">+{ach.xpBonus} XP</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

