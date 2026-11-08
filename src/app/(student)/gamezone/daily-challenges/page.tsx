"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Calendar,
  Flame,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Award,
  Zap,
} from "lucide-react";
import { DailyChallenge } from "@/types/gamezone";

export default function DailyChallengesPage() {
  const { activeLanguage } = useAuthStore();
  const [challenge, setChallenge] = useState<DailyChallenge | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadChallenge() {
      try {
        const res = await fetch(`/api/gamezone/daily-challenge?lang=${activeLanguage}`);
        if (res.ok) {
          const json = await res.json();
          setChallenge(json.data);
        }
      } catch (err) {
        console.error("Error loading daily challenge:", err);
      } finally {
        setLoading(false);
      }
    }
    loadChallenge();
  }, [activeLanguage]);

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
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-amber-500 text-white font-extrabold text-[10px] px-2 py-0.5 gap-1">
              <Flame className="h-3 w-3 fill-amber-200" />
              <span>THỬ THÁCH HÀNG NGÀY</span>
            </Badge>
            <span className="text-xs font-semibold text-slate-400">
              {new Date().toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Nhiệm Vụ Rèn Luyện 24h
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Mỗi ngày một lộ trình ngắn gồm 2-3 thử thách được cá nhân hóa nhằm xây dựng thói quen học tập bền vững.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-amber-50 p-4 border border-amber-200 shrink-0">
          <Zap className="h-6 w-6 text-amber-500 fill-amber-400" />
          <div>
            <span className="text-[10px] font-bold text-amber-800 uppercase block">Phần thưởng hoàn tất</span>
            <span className="text-lg font-black text-amber-950">+50 XP Thưởng</span>
          </div>
        </div>
      </div>

      {/* Challenge Card */}
      {challenge && (
        <Card className="border-slate-200 shadow-xs overflow-hidden">
          <CardHeader className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">{challenge.titleVi}</CardTitle>
                <CardDescription className="text-xs text-slate-600 mt-0.5">{challenge.descriptionVi}</CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-bold text-indigo-700 border-indigo-200">
                Tiến độ: {challenge.progressPercentage}%
              </Badge>
            </div>
            <div className="pt-3">
              <Progress value={challenge.progressPercentage} className="h-2.5 bg-slate-200" />
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Danh sách nhiệm vụ hôm nay:
            </div>

            <div className="space-y-3">
              {challenge.tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-200 transition-all shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                        task.isFinished
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {task.isFinished ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{task.gameTitleVi}</h4>
                      <p className="text-xs text-slate-500">
                        Yêu cầu hoàn thành: {task.currentProgress} / {task.requiredCount} câu
                      </p>
                    </div>
                  </div>

                  <Link href={`/gamezone/games/${task.gameId}`}>
                    <Button
                      size="sm"
                      variant={task.isFinished ? "outline" : "default"}
                      className={`h-9 px-4 text-xs font-bold ${
                        task.isFinished
                          ? "text-emerald-700 border-emerald-300"
                          : "bg-indigo-700 hover:bg-indigo-800 text-white"
                      }`}
                    >
                      {task.isFinished ? "Đã Hoàn Thành" : "Bắt Đầu Ngay"}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

