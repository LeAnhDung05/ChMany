"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Gamepad2,
  Sparkles,
  Flame,
  Trophy,
  Award,
  Zap,
  Clock,
  ArrowRight,
  Headphones,
  LayoutGrid,
  Swords,
  Languages,
  CheckCircle2,
  BarChart3,
  Calendar,
  ChevronRight,
  Shield,
  Crown,
} from "lucide-react";
import { GameDefinition, DailyChallenge, GameCategory } from "@/types/gamezone";

export default function GameZoneLobbyPage() {
  const { activeLanguage, setActiveLanguage, user } = useAuthStore();
  const [games, setGames] = useState<GameDefinition[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [gamesRes, challengeRes] = await Promise.all([
          fetch(`/api/gamezone/games?lang=${activeLanguage}`),
          fetch(`/api/gamezone/daily-challenge?lang=${activeLanguage}`),
        ]);

        if (gamesRes.ok) {
          const gJson = await gamesRes.json();
          setGames(gJson.data || []);
        }

        if (challengeRes.ok) {
          const cJson = await challengeRes.json();
          setDailyChallenge(cJson.data || null);
        }
      } catch (err) {
        console.error("Error loading GameZone data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [activeLanguage]);

  const categories = [
    { id: "all", label: "Tất Cả Trò Chơi", icon: Gamepad2 },
    { id: "vocabulary", label: "Kho Từ Vựng", icon: Sparkles },
    { id: "grammar", label: "Kiến Trúc Ngữ Pháp", icon: LayoutGrid },
    { id: "listening", label: "Luyện Nghe Thám Tử", icon: Headphones },
    { id: "character", label: "Chữ Hán & Thanh Điệu", icon: Languages },
    { id: "boss", label: "Đấu Trùm Boss", icon: Swords },
  ];

  const filteredGames = games.filter((g) => {
    if (selectedCategory === "all") return true;
    return g.category === selectedCategory;
  });

  const getGameIcon = (iconName: string) => {
    switch (iconName) {
      case "Sparkles":
        return <Sparkles className="h-6 w-6 text-white" />;
      case "LayoutGrid":
        return <LayoutGrid className="h-6 w-6 text-white" />;
      case "Headphones":
        return <Headphones className="h-6 w-6 text-white" />;
      case "Swords":
        return <Swords className="h-6 w-6 text-white" />;
      case "Languages":
        return <Languages className="h-6 w-6 text-white" />;
      default:
        return <Gamepad2 className="h-6 w-6 text-white" />;
    }
  };

  return (
    <div className="container max-w-6xl px-4 py-8 sm:px-6 space-y-10">
      {/* 1. HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 p-6 sm:p-10 text-white shadow-xl border border-indigo-700/40">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold backdrop-blur-md border border-white/15 text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>ChMany GameZone • Học Thông Minh Qua Tương Tác</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Learn. Play. Improve.
            </h1>
            <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
              Biến các bài tập từ vựng, ngữ pháp và luyện nghe thành những thử thách phản xạ hấp dẫn.
              Mỗi màn chơi đều bám sát chuẩn quốc tế CEFR (Đức) & HSK/TOCFL (Trung) và tích hợp thuật toán ghi nhớ SRS.
            </p>

            {/* Language Switcher in GameZone */}
            <div className="flex items-center gap-2 pt-2">
              <span className="text-xs font-semibold text-indigo-200">Chế độ ngôn ngữ:</span>
              <button
                type="button"
                onClick={() => setActiveLanguage("de")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeLanguage === "de"
                    ? "bg-white text-indigo-950 shadow-md scale-105"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <span>🇩🇪 Tiếng Đức (CEFR)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveLanguage("zh")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeLanguage === "zh"
                    ? "bg-white text-indigo-950 shadow-md scale-105"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <span>🇨🇳 Tiếng Trung (HSK & TOCFL)</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
            <Link
              href="/gamezone/daily-challenges"
              className="flex items-center gap-3 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md p-3.5 border border-white/15 transition-all group cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 shadow-inner">
                <Calendar className="h-5 w-5" />
              </div>
              <div className="text-left">
                <div className="text-[11px] font-medium text-indigo-200">Thử Thách Ngày</div>
                <div className="text-xs font-bold text-white group-hover:text-amber-200 flex items-center gap-1">
                  <span>+50 XP Thưởng</span>
                  <ChevronRight className="h-3 w-3" />
                </div>
              </div>
            </Link>

            <Link
              href="/gamezone/leaderboard"
              className="flex items-center gap-3 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md p-3.5 border border-white/15 transition-all group cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-400/20 text-purple-200 shadow-inner">
                <Trophy className="h-5 w-5" />
              </div>
              <div className="text-left">
                <div className="text-[11px] font-medium text-indigo-200">Bảng Vinh Danh</div>
                <div className="text-xs font-bold text-white group-hover:text-purple-200 flex items-center gap-1">
                  <span>Top Học Viên Tuần</span>
                  <ChevronRight className="h-3 w-3" />
                </div>
              </div>
            </Link>

            <Link
              href="/gamezone/achievements"
              className="flex items-center gap-3 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md p-3.5 border border-white/15 transition-all group cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300 shadow-inner">
                <Award className="h-5 w-5" />
              </div>
              <div className="text-left">
                <div className="text-[11px] font-medium text-indigo-200">Huy Hiệu & Thành Tựu</div>
                <div className="text-xs font-bold text-white group-hover:text-emerald-200 flex items-center gap-1">
                  <span>Mở Khóa Huy Hiệu</span>
                  <ChevronRight className="h-3 w-3" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. DAILY CHALLENGE HIGHLIGHT */}
      {dailyChallenge && (
        <Card className="border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-purple-50/50 to-white shadow-xs">
          <CardHeader className="p-4 sm:p-6 pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge className="bg-amber-500 text-white font-extrabold text-[10px] px-2 py-0.5 gap-1 shadow-2xs">
                  <Flame className="h-3 w-3 fill-amber-200" />
                  <span>NHIỆM VỤ NGÀY</span>
                </Badge>
                <CardTitle className="text-base font-bold text-slate-900">
                  {dailyChallenge.titleVi}
                </CardTitle>
              </div>
              <Badge variant="outline" className="text-xs font-bold text-indigo-700 border-indigo-200">
                +{dailyChallenge.bonusXp} XP Thưởng
              </Badge>
            </div>
            <CardDescription className="text-xs text-slate-600 mt-1">
              {dailyChallenge.descriptionVi}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
              {dailyChallenge.tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`h-6 w-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                        task.isFinished
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {task.isFinished ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </div>
                    <div>
                      <span className="font-bold text-slate-800">{task.gameTitleVi}</span>
                      <span className="text-slate-400 text-[11px] block">
                        Tiến độ: {task.currentProgress}/{task.requiredCount} câu
                      </span>
                    </div>
                  </div>

                  <Link href={`/gamezone/games/${task.gameId}`}>
                    <Button size="sm" variant={task.isFinished ? "outline" : "default"} className="h-7 text-xs font-bold">
                      {task.isFinished ? "Đã Xong" : "Làm Ngay"}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 3. CATEGORY SELECTOR */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Kho Trò Chơi Học Tập Chuẩn Sư Phạm
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Chọn trò chơi phù hợp với kỹ năng bạn muốn bứt phá: Từ vựng, Ngữ pháp, Thính giác hoặc Chữ Hán.
            </p>
          </div>

          <Link href="/gamezone/history">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold h-8 text-slate-700">
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Lịch Sử Chơi</span>
            </Button>
          </Link>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-indigo-700 text-white shadow-xs"
                    : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. GAME CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGames.map((game) => (
          <Card
            key={game.id}
            className="flex flex-col overflow-hidden border-slate-200 shadow-xs hover:shadow-md transition-all duration-200 group rounded-2xl"
          >
            {/* Cover Banner */}
            <div className={`h-28 bg-gradient-to-r ${game.coverGradient} p-4 flex items-start justify-between relative`}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md shadow-inner border border-white/20">
                {getGameIcon(game.iconName)}
              </div>

              <div className="flex flex-col items-end gap-1.5">
                <Badge className="bg-black/30 backdrop-blur-md text-white border-white/20 text-[10px] py-0 px-2 font-bold">
                  {game.releaseWave === 1 ? "WAVE 1 • CHÍNH THỨC" : "WAVE 2 • BETA"}
                </Badge>
                {game.isProOnly && (
                  <Badge className="bg-amber-400 text-amber-950 font-black text-[10px] py-0 px-1.5 gap-1">
                    <Crown className="h-2.5 w-2.5 fill-amber-950" />
                    <span>PRO</span>
                  </Badge>
                )}
              </div>
            </div>

            <CardHeader className="p-5 pb-3 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {game.category.toUpperCase()}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-[11px] font-semibold text-indigo-600">
                  {game.minLevel} - {game.maxLevel}
                </span>
              </div>
              <CardTitle className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {game.titleVi}
              </CardTitle>
              <div className="text-xs font-semibold text-slate-500 mb-2">
                {game.titleEn}
              </div>
              <CardDescription className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                {game.taglineVi}
              </CardDescription>
            </CardHeader>

            <CardContent className="px-5 py-2">
              <div className="flex flex-wrap gap-1.5">
                {game.modes.slice(0, 2).map((m, mIdx) => (
                  <span
                    key={mIdx}
                    className="rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-[10px] font-medium"
                  >
                    {m.titleVi}
                  </span>
                ))}
              </div>
            </CardContent>

            <CardFooter className="p-5 pt-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <Clock className="h-3.5 w-3.5" />
                <span>~{game.estimatedDurationMinutes} phút</span>
              </div>

              <Link href={`/gamezone/games/${game.id}`}>
                <Button size="sm" className="gap-1.5 font-bold text-xs bg-indigo-700 hover:bg-indigo-800 text-white cursor-pointer shadow-2xs">
                  <span>Bắt Đầu</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

