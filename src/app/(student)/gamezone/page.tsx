"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Gamepad2,
  Sparkles,
  Clock,
  ArrowRight,
  Headphones,
  LayoutGrid,
  Swords,
  Languages,
  BarChart3,
} from "lucide-react";
import { GameDefinition } from "@/types/gamezone";

const GAME_BANNER_GRADIENTS: Record<string, string> = {
  "word-master": "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 bg-indigo-700",
  "sentence-builder": "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-800 bg-teal-700",
  "speed-quiz": "bg-gradient-to-r from-purple-600 via-violet-600 to-purple-800 bg-purple-700",
  "tone-trainer": "bg-gradient-to-r from-rose-600 via-red-600 to-rose-800 bg-rose-700",
  "shadowing-arcade": "bg-gradient-to-r from-amber-600 via-orange-600 to-amber-800 bg-amber-700",
};

export default function GameZoneLobbyPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();
  const [games, setGames] = useState<GameDefinition[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const gamesRes = await fetch(`/api/gamezone/games?lang=${activeLanguage}`);

        if (gamesRes.ok) {
          const gJson = await gamesRes.json();
          setGames(gJson.data || []);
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

  const gameSetupHref = (gameId: string) => {
    const params = new URLSearchParams({ lang: activeLanguage });
    if (activeLanguage === "zh") {
      const track = searchParams.get("track");
      const framework = track === "tocfl" || track === "hsk_legacy" || track === "hsk_3_0" ? track : "hsk_3_0";
      params.set("track", framework);
      const level = searchParams.get("level");
      if (level) params.set("level", level);
    } else {
      const level = searchParams.get("level");
      if (level === "A1" || level === "A2") params.set("level", level);
    }
    return `/gamezone/games/${gameId}?${params.toString()}`;
  };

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
              Luyện từ vựng, sắp xếp câu và nghe hiểu với các câu hỏi có sẵn cho từng ngôn ngữ.
              Nội dung và cấp độ trò chơi đang được rà soát, còn lịch sử học tập chưa được lưu bền vững.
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

          <p className="max-w-xs rounded-xl border border-white/15 bg-white/10 p-4 text-xs leading-relaxed text-indigo-100">
            Lưu tiến độ, lịch sử, thành tựu và thử thách hàng ngày chưa khả dụng cho đến khi có lưu trữ bền vững.
          </p>
        </div>
      </div>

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
            <div className={`h-28 ${GAME_BANNER_GRADIENTS[game.id] || "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 bg-indigo-700"} p-4 flex items-start justify-between relative`}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md shadow-inner border border-white/20">
                {getGameIcon(game.iconName)}
              </div>

              <div className="flex flex-col items-end gap-1.5">
                <Badge className="bg-black/30 backdrop-blur-md text-white border-white/20 text-[10px] py-0 px-2 font-bold">
                  {game.releaseWave === 1 ? "WAVE 1 • CHÍNH THỨC" : "WAVE 2 • BETA"}
                </Badge>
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

              <Link href={gameSetupHref(game.id)}>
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

