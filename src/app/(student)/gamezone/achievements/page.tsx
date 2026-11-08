"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Award,
  Sparkles,
  Flame,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Trophy,
  Zap,
} from "lucide-react";
import { GameAchievement } from "@/types/gamezone";

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<GameAchievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAchievements() {
      try {
        const res = await fetch("/api/gamezone/achievements");
        if (res.ok) {
          const json = await res.json();
          setAchievements(json.data || []);
        }
      } catch (err) {
        console.error("Error loading achievements:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAchievements();
  }, []);

  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;

  return (
    <div className="container max-w-4xl px-4 py-8 sm:px-6 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/gamezone"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại GameZone Lobby</span>
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Huy Hiệu & Cột Mốc Thành Tựu
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Ghi nhận nỗ lực rèn luyện của bạn qua từng chuỗi combo, điểm số hoàn hảo và thành thạo mạo từ.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-indigo-50 p-4 border border-indigo-200 shrink-0">
          <Trophy className="h-6 w-6 text-indigo-600" />
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Đã Mở Khóa</span>
            <span className="text-lg font-black text-indigo-950">
              {unlockedCount} / {achievements.length} Huy Hiệu
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Achievements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {achievements.map((ach) => (
          <Card
            key={ach.id}
            className={`border rounded-2xl transition-all ${
              ach.isUnlocked
                ? "border-emerald-200 bg-white shadow-xs"
                : "border-slate-200 bg-slate-50/60 opacity-80"
            }`}
          >
            <CardContent className="p-5 flex items-start gap-4">
              <div
                className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  ach.isUnlocked
                    ? "bg-gradient-to-tr from-amber-400 to-amber-500 text-white border-amber-300 shadow-md"
                    : "bg-slate-200 text-slate-400 border-slate-300"
                }`}
              >
                {ach.isUnlocked ? <Award className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">{ach.titleVi}</h3>
                  <Badge variant="outline" className="text-[10px] font-bold border-indigo-200 text-indigo-700">
                    +{ach.rewardXp} XP
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{ach.descriptionVi}</p>
                {ach.isUnlocked && (
                  <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 pt-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Đã mở khóa</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

