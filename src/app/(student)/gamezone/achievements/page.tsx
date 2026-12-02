"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Award, CheckCircle2, Lock } from "lucide-react";

interface RealAchievementItem {
  id: string;
  titleVi: string;
  descriptionVi: string;
  category: string;
  currentCount: number;
  requiredCount: number;
  unlocked: boolean;
  rewardXp: number;
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<RealAchievementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gamezone/achievements", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { achievements?: RealAchievementItem[] } | null) => {
        setAchievements(json?.achievements || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <Link
        href="/progress"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại Tiến độ & Thành tích</span>
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            <span>Huy Hiệu & Thành Tựu Học Tập</span>
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Tính toán trực tiếp từ số bài học, thẻ SRS, chuỗi ngày học và bài thi thử thực tế của bạn.
          </p>
        </div>
        <Badge variant="outline" className="text-xs font-bold px-3 py-1">
          Đã mở khóa: {unlockedCount} / {achievements.length}
        </Badge>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-slate-500">Đang tải danh sách huy hiệu...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {achievements.map((ach) => {
            const pct = Math.min(100, Math.round((ach.currentCount / Math.max(1, ach.requiredCount)) * 100));
            return (
              <Card
                key={ach.id}
                className={`border transition-all ${
                  ach.unlocked ? "border-emerald-300 bg-emerald-50/30" : "border-slate-200 bg-white"
                }`}
              >
                <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                        ach.unlocked ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {ach.unlocked ? <CheckCircle2 className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                    </div>
                    <div>
                      <CardTitle className="text-sm font-bold text-slate-900">{ach.titleVi}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">{ach.descriptionVi}</CardDescription>
                    </div>
                  </div>
                  <Badge variant={ach.unlocked ? "success" : "outline"} className="text-[10px]">
                    {ach.unlocked ? "Đạt được" : `+${ach.rewardXp} XP`}
                  </Badge>
                </CardHeader>
                <CardContent className="p-5 pt-0 space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Tiến độ: {ach.currentCount} / {ach.requiredCount}</span>
                    <span className="font-semibold">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-1.5" />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
