"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Flame,
  ArrowLeft,
  Crown,
  Medal,
  Sparkles,
  Shield,
  EyeOff,
} from "lucide-react";
import { LeaderboardEntry } from "@/types/gamezone";

export default function LeaderboardPage() {
  const { activeLanguage, setActiveLanguage } = useAuthStore();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        const res = await fetch(`/api/gamezone/leaderboard?lang=${activeLanguage}`);
        if (res.ok) {
          const json = await res.json();
          setEntries(json.data || []);
        }
      } catch (err) {
        console.error("Error loading leaderboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadLeaderboard();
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
            <Badge className="bg-purple-600 text-white font-extrabold text-[10px] px-2 py-0.5 gap-1">
              <Trophy className="h-3 w-3" />
              <span>BẢNG XẾP HẠNG TUẦN</span>
            </Badge>
            <span className="text-xs font-semibold text-slate-400">
              Làm mới mỗi Chủ Nhật 23:59
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Top Học Viên Tích Cực
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Vinh danh các học viên có tổng điểm XP rèn luyện cao nhất trong tuần thông qua GameZone và bài học.
          </p>
        </div>

        {/* Language Tabs */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveLanguage("de")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeLanguage === "de"
                ? "bg-white text-indigo-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            type="button"
            onClick={() => setActiveLanguage("zh")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeLanguage === "zh"
                ? "bg-white text-indigo-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {/* Leaderboard Table Card */}
      <Card className="border-slate-200 shadow-xs overflow-hidden rounded-2xl">
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {entries.map((entry) => {
              const isTop1 = entry.rank === 1;
              const isTop2 = entry.rank === 2;
              const isTop3 = entry.rank === 3;

              return (
                <div
                  key={entry.rank}
                  className={`flex items-center justify-between p-4 sm:px-6 transition-colors ${
                    entry.isCurrentStudent
                      ? "bg-indigo-50/70 border-l-4 border-l-indigo-600"
                      : "hover:bg-slate-50/80"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank Badge */}
                    <div className="flex h-9 w-9 items-center justify-center shrink-0">
                      {isTop1 ? (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-amber-950 font-black text-sm shadow-xs border border-amber-300">
                          1
                        </div>
                      ) : isTop2 ? (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-300 text-slate-800 font-black text-sm shadow-xs border border-slate-200">
                          2
                        </div>
                      ) : isTop3 ? (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-600 text-white font-black text-sm shadow-xs">
                          3
                        </div>
                      ) : (
                        <span className="font-bold text-sm text-slate-400">#{entry.rank}</span>
                      )}
                    </div>

                    {/* Learner Info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-sm ${
                            entry.isCurrentStudent ? "text-indigo-900" : "text-slate-900"
                          }`}
                        >
                          {entry.userName}
                        </span>
                        {entry.isCurrentStudent && (
                          <Badge className="bg-indigo-600 text-white text-[9px] py-0 px-1.5 font-bold">
                            BẠN
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span>Cấp độ: {entry.level}</span>
                        <span>•</span>
                        <span>{entry.gamesPlayed} ván chơi</span>
                        <span>•</span>
                        <span>Chính xác {entry.accuracyPercentage}%</span>
                      </div>
                    </div>
                  </div>

                  {/* XP Count */}
                  <div className="text-right">
                    <span className="font-black text-sm sm:text-base text-amber-600 flex items-center justify-end gap-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{entry.weeklyXp.toLocaleString()} XP</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Privacy note */}
      <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80 text-xs text-slate-500 flex items-center gap-2">
        <Shield className="h-4 w-4 text-slate-400 shrink-0" />
        <span>
          ChMany tôn trọng quyền riêng tư. Bạn có thể ẩn tên của mình trên Bảng xếp hạng bất kỳ lúc nào trong mục Cài đặt tài khoản.
        </span>
      </div>
    </div>
  );
}

