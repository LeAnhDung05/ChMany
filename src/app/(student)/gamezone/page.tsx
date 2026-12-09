"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import type { DailyChallengeItem } from "@/lib/dashboard/dashboard-selectors";
import { DailyChallenges } from "@/components/dashboard/DailyChallenges";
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
import { siteConfig } from "@/config/site";
import { gameZoneReadiness } from "@/config/gamezone-readiness";

const CATEGORY_LABELS: Record<string, string> = {
  vocabulary: "Từ vựng",
  grammar: "Ngữ pháp",
  listening: "Luyện nghe",
  character: "Chữ Hán & Thanh điệu",
  quick: "Phản xạ nhanh",
  boss: "Thử thách tổng hợp",
};

const GAME_BANNER_GRADIENTS: Record<string, string> = {
  "word-master": "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 bg-indigo-700",
  "sentence-builder": "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-800 bg-teal-700",
  "speed-quiz": "bg-gradient-to-r from-purple-600 via-violet-600 to-purple-800 bg-purple-700",
  "tone-trainer": "bg-gradient-to-r from-rose-600 via-red-600 to-rose-800 bg-rose-700",
  "shadowing-arcade": "bg-gradient-to-r from-amber-600 via-orange-600 to-amber-800 bg-amber-700",
};

export default function GameZoneLobbyPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();
  const [games, setGames] = useState<GameDefinition[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [challenges, setChallenges] = useState<DailyChallengeItem[]>([]);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(true);
  const [challengesError, setChallengesError] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const loadChallenges = useCallback(async () => {
    setIsLoadingChallenges(true);
    setChallengesError(null);
    try {
      const res = await fetch("/api/gamezone/daily-challenge", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Không thể tải thử thách hôm nay.");
      const json = (await res.json()) as { challenges?: DailyChallengeItem[] } | null;
      setChallenges(Array.isArray(json?.challenges) ? json.challenges : []);
    } catch {
      setChallenges([]);
      setChallengesError("Chưa tải được danh sách thử thách hôm nay. Vui lòng thử lại.");
    } finally {
      setIsLoadingChallenges(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenges();
  }, [loadChallenges]);

  const handleClaimChallenge = async (challenge: DailyChallengeItem) => {
    if (!user || !challenge.isCompleted || challenge.isClaimed) return;
    setClaimingId(challenge.id);
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      await browserLearningClient.awardPracticeXp({
        amount: challenge.rewardXp,
        source: "daily_challenge",
        descriptionVi: `Thưởng nhiệm vụ ngày (${challenge.id}): ${challenge.titleVi}`,
        idempotencyKey: `daily_challenge:${user.id}:${todayKey}:${challenge.id}`,
      });
      setChallenges((prev) =>
        prev.map((c) => (c.id === challenge.id ? { ...c, isClaimed: true } : c))
      );
    } finally {
      setClaimingId(null);
    }
  };

  useEffect(() => {
    async function loadData() {
      try {
        const gamesRes = await fetch(`/api/gamezone/games?lang=${activeLanguage}`);

        if (gamesRes.ok) {
          const gJson = await gamesRes.json();
          setGames(gJson.data || []);
        }
      } catch (err) {
        console.error("Error loading GameZone data:", err);
      }
    }
    loadData();
  }, [activeLanguage]);

  const categories = [
    { id: "all", label: "Tất Cả Trò Chơi", icon: Gamepad2 },
    { id: "vocabulary", label: "Kho Từ Vựng", icon: Sparkles },
    { id: "grammar", label: "Kiến Trúc Ngữ Pháp", icon: LayoutGrid },
    { id: "listening", label: "Luyện Nghe Thám Tử", icon: Headphones },
    ...(activeLanguage === "zh"
      ? [{ id: "character", label: "Chữ Hán & Thanh Điệu", icon: Languages }]
      : []),
    { id: "boss", label: "Đấu Trùm Boss", icon: Swords },
  ];

  const isGameZonePaused = gameZoneReadiness.status !== "available";

  const formatGameLevelRange = (game: GameDefinition) => {
    if (activeLanguage === "zh") {
      return game.minLevel.startsWith("HSK")
        ? `${game.minLevel} – ${game.maxLevel}`
        : "HSK 1–2 · TOCFL Band A";
    }
    return `${game.minLevel} – ${game.maxLevel}`;
  };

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
              <span>{siteConfig.name} GameZone • Học Thông Minh Qua Tương Tác</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Học Mà Chơi · Phản Xạ Tự Nhiên
            </h1>
            <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
              Luyện từ vựng, sắp xếp câu và nghe hiểu trực tiếp từ kho kiến thức {siteConfig.name} theo đúng cấp độ của bạn.
            </p>

            {/* Language Switcher in GameZone */}
            <div className="flex items-center gap-2 pt-2 flex-wrap">
              <span className="text-xs font-semibold text-indigo-200">Chế độ ngôn ngữ:</span>
              <button
                type="button"
                onClick={() => setActiveLanguage("de")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeLanguage === "de"
                    ? "bg-white text-indigo-950 shadow-md"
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
                    ? "bg-white text-indigo-950 shadow-md"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <span>🇨🇳 Tiếng Trung (HSK & TOCFL)</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <Link href="/gamezone/daily-challenges">
              <Button size="sm" className="w-full bg-white text-indigo-900 hover:bg-indigo-50 text-xs font-bold">
                Nhiệm vụ hàng ngày →
              </Button>
            </Link>
            <Link href="/gamezone/achievements">
              <Button size="sm" variant="outline" className="w-full border-white/30 bg-white/10 text-white hover:bg-white/20 text-xs font-semibold">
                Huy hiệu & Thành tựu
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button size="sm" variant="outline" className="w-full border-white/30 bg-white/10 text-white hover:bg-white/20 text-xs font-semibold">
                Bảng xếp hạng XP
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Production Readiness Notice */}
      {isGameZonePaused && (
        <div
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950"
        >
          <div className="space-y-1">
            <div className="font-bold text-amber-900">Phiên chơi GameZone đang hoàn thiện lưu trữ trên hệ thống</div>
            <p className="text-amber-900/90 leading-relaxed">{gameZoneReadiness.message}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href={`/speed-quiz?lang=${activeLanguage}`}>
              <Button size="sm" variant="outline" className="text-xs font-bold border-amber-300 bg-white text-amber-950 hover:bg-amber-100">
                Luyện Phản Xạ 60s →
              </Button>
            </Link>
            <Link href={`/practice?lang=${activeLanguage}`}>
              <Button size="sm" className="text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white">
                Trung tâm Luyện tập
              </Button>
            </Link>
          </div>
        </div>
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
                    ? "bg-indigo-700 text-white shadow-sm"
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
            className="flex flex-col overflow-hidden border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 group rounded-2xl"
          >
            {/* Cover Banner */}
            <div className={`h-28 ${GAME_BANNER_GRADIENTS[game.id] || "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 bg-indigo-700"} p-4 flex items-start justify-between relative`}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md shadow-inner border border-white/20">
                {getGameIcon(game.iconName)}
              </div>

              <div className="flex flex-col items-end gap-1.5">
                <Badge className="bg-black/30 backdrop-blur-md text-white border-white/20 text-[10px] py-0 px-2 font-bold">
                  {isGameZonePaused
                    ? "ĐANG HOÀN THIỆN"
                    : game.releaseWave === 1
                      ? "CỐT LÕI"
                      : "THỬ NGHIỆM"}
                </Badge>
              </div>
            </div>

            <CardHeader className="p-5 pb-3 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {CATEGORY_LABELS[game.category] || game.category}
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-[11px] font-semibold text-indigo-600">
                  {formatGameLevelRange(game)}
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
                {game.modes
                  .filter((m) => !m.supportedLanguages || m.supportedLanguages.includes(activeLanguage))
                  .slice(0, 2)
                  .map((m) => (
                  <span
                    key={m.id}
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
                <Button size="sm" className="gap-1.5 font-bold text-xs bg-indigo-700 hover:bg-indigo-800 text-white cursor-pointer shadow-sm">
                  <span>{isGameZonePaused ? "Xem cấu hình" : "Bắt Đầu"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* DAILY CHALLENGES (Relocated from Dashboard 2.0) */}
      <DailyChallenges
        activeLanguage={activeLanguage}
        challenges={challenges}
        claimingId={claimingId}
        canClaim={Boolean(user)}
        isLoading={isLoadingChallenges}
        errorMessage={challengesError}
        onClaim={(ch) => void handleClaimChallenge(ch)}
        onRetry={() => void loadChallenges()}
      />
    </div>
  );
}

