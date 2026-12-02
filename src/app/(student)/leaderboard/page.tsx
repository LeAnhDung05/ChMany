"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Flame, Sparkles, Shield, EyeOff, Eye } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  totalXp: number;
  weeklyXp: number;
  currentStreak: number;
  levelBadge: string;
  isCurrentUser: boolean;
}

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [period, setPeriod] = useState<"weekly" | "all">("weekly");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(true);
  const [loading, setLoading] = useState(true);
  const [updatingPrivacy, setUpdatingPrivacy] = useState(false);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?period=${period}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = (await res.json()) as {
        entries?: LeaderboardEntry[];
        showOnLeaderboard?: boolean;
      };
      setEntries(json.entries || []);
      if (typeof json.showOnLeaderboard === "boolean") {
        setShowOnLeaderboard(json.showOnLeaderboard);
      }
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const handleTogglePrivacy = async () => {
    if (!user) return;
    const nextVal = !showOnLeaderboard;
    setUpdatingPrivacy(true);
    setShowOnLeaderboard(nextVal);
    try {
      await fetch("/api/study-plan", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          languageCode: "de",
          targetFramework: "cefr",
          currentLevel: "A1",
          targetLevel: "A2",
          dailyMinutes: 15,
          learningPurpose: "communication",
          showOnLeaderboard: nextVal,
        }),
      });
      void loadLeaderboard();
    } finally {
      setUpdatingPrivacy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-800 mb-1.5">
            <Trophy className="h-3.5 w-3.5" />
            <span>Bảng Xếp Hạng Thực Tế (100% Dữ Liệu Thật)</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bảng Xếp Hạng Học Tập
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Xếp hạng hoàn toàn dựa trên XP tích lũy từ bài học, ôn tập SRS và bài luyện tập thực tế. Không sử dụng tài khoản ảo.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => setPeriod("weekly")}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                period === "weekly" ? "bg-primary text-white" : "text-slate-600"
              }`}
            >
              Tuần này
            </button>
            <button
              type="button"
              onClick={() => setPeriod("all")}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                period === "all" ? "bg-primary text-white" : "text-slate-600"
              }`}
            >
              Tổng XP
            </button>
          </div>

          {user && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={updatingPrivacy}
              onClick={() => void handleTogglePrivacy()}
              className="text-xs gap-1.5 h-9"
            >
              {showOnLeaderboard ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{showOnLeaderboard ? "Đang hiện tên" : "Đang ẩn danh"}</span>
            </Button>
          )}
        </div>
      </div>

      <Card className="border-slate-200 bg-white shadow-2xs overflow-hidden">
        <CardHeader className="p-5 pb-3 border-b border-slate-100 bg-slate-50/70">
          <CardTitle className="text-sm font-bold text-slate-900">
            {period === "weekly" ? "Xếp hạng 7 ngày gần nhất" : "Xếp hạng tổng điểm XP"}
          </CardTitle>
          <CardDescription className="text-xs">
            Học viên có thể bật/tắt hiển thị cá nhân bất cứ lúc nào để bảo vệ quyền riêng tư.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-slate-100">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">Đang tải bảng xếp hạng...</div>
          ) : entries.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <Shield className="h-8 w-8 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-800">
                {user
                  ? "Chưa có dữ liệu XP được ghi nhận."
                  : "Đăng nhập để xem thứ hạng và tích lũy XP thực tế của bạn."}
              </div>
              <div className="flex justify-center gap-2">
                {!user ? (
                  <Link href="/login">
                    <Button size="sm" className="text-xs font-bold">Đăng nhập ngay</Button>
                  </Link>
                ) : (
                  <Link href="/courses">
                    <Button size="sm" className="text-xs font-bold">Học bài đầu tiên (+30 XP)</Button>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.userId}
                className={`flex items-center justify-between p-4 px-6 ${
                  entry.isCurrentUser ? "bg-indigo-50/60" : "hover:bg-slate-50/60"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-extrabold text-sm ${
                      entry.rank === 1
                        ? "bg-amber-100 text-amber-800"
                        : entry.rank === 2
                          ? "bg-slate-200 text-slate-800"
                          : entry.rank === 3
                            ? "bg-orange-100 text-orange-800"
                            : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    #{entry.rank}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 truncate">
                        {entry.displayName}
                      </span>
                      {entry.isCurrentUser && (
                        <Badge className="text-[10px]">Bạn</Badge>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">{entry.levelBadge}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs">
                  <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                    <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {entry.currentStreak} ngày
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-primary bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg">
                    <Sparkles className="h-3.5 w-3.5" />
                    {period === "weekly" ? entry.weeklyXp : entry.totalXp} XP
                  </span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
