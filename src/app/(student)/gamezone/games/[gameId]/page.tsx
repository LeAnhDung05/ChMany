"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Gamepad2,
  Sparkles,
  ArrowLeft,
  Play,
  Clock,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  Zap,
  Target,
  Loader2,
  Layers,
} from "lucide-react";
import { GameDefinition, GameDifficulty } from "@/types/gamezone";

export default function GameDetailPage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.gameId as string;
  const { activeLanguage, user } = useAuthStore();

  const [game, setGame] = useState<GameDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>("adaptive");
  const [selectedMode, setSelectedMode] = useState<string>("");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadGame() {
      try {
        const res = await fetch(`/api/gamezone/games?lang=${activeLanguage}`);
        if (res.ok) {
          const json = await res.json();
          const found = (json.data as GameDefinition[]).find((g) => g.id === gameId || g.slug === gameId);
          if (found) {
            setGame(found);
            if (found.modes.length > 0) {
              setSelectedMode(found.modes[0].id);
            }
          }
        }
      } catch (err) {
        console.error("Error loading game detail:", err);
      } finally {
        setLoading(false);
      }
    }
    loadGame();
  }, [gameId, activeLanguage]);

  const handleStartSession = async () => {
    if (!game) return;
    setIsStarting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/gamezone/session/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: game.id,
          language: activeLanguage,
          level: game.minLevel,
          difficulty: selectedDifficulty,
          questionCount,
          modeId: selectedMode,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể khởi tạo phiên chơi.");
      }

      router.push(`/gamezone/session/${json.data.id}`);
    } catch (err: any) {
      setErrorMsg(err.message || "Lỗi khi bắt đầu trò chơi");
      setIsStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="container max-w-4xl px-4 py-20 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <span className="text-xs font-semibold text-slate-500">Đang tải cấu hình trò chơi...</span>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="container max-w-4xl px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Trò chơi không tồn tại</h2>
        <p className="text-xs text-slate-600">Trò chơi này có thể đã được cập nhật hoặc không khả dụng.</p>
        <Link href="/gamezone">
          <Button variant="outline" size="sm">
            Quay lại GameZone
          </Button>
        </Link>
      </div>
    );
  }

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

      {/* Header Banner */}
      <div className={`rounded-3xl bg-gradient-to-r ${game.coverGradient} p-6 sm:p-8 text-white shadow-lg space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-white/20 text-white border-white/20 text-xs font-bold py-0.5 px-2.5">
            {game.category.toUpperCase()}
          </Badge>
          <Badge className="bg-white/20 text-white border-white/20 text-xs font-bold py-0.5 px-2.5">
            Trình độ: {game.minLevel} - {game.maxLevel}
          </Badge>
          <Badge className="bg-white/20 text-white border-white/20 text-xs font-bold py-0.5 px-2.5">
            {activeLanguage === "de" ? "🇩🇪 Tiếng Đức CEFR" : "🇨🇳 Tiếng Trung HSK/TOCFL"}
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{game.titleVi}</h1>
        <div className="text-xs sm:text-sm font-semibold text-indigo-100">{game.titleEn}</div>
        <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-2xl">{game.descriptionVi}</p>
      </div>

      {/* Configuration & Launch Card */}
      <Card className="border-slate-200 shadow-xs">
        <CardHeader className="p-6 pb-4">
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Target className="h-4 w-4 text-indigo-600" />
            <span>Tùy Chỉnh Phiên Chơi</span>
          </CardTitle>
          <CardDescription className="text-xs text-slate-600">
            Chọn chế độ và số lượng câu hỏi để hệ thống cá nhân hóa bài tập phù hợp với trình độ của bạn.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 pt-0 space-y-6">
          {/* Mode Selector */}
          {game.modes.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Chế độ chơi (Game Mode):</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {game.modes.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMode(m.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedMode === m.id
                        ? "border-indigo-600 bg-indigo-50/70 shadow-xs"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="font-bold text-xs text-slate-900">{m.titleVi}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{m.descriptionVi}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Difficulty Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Độ khó (Difficulty):</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "adaptive", label: "🎯 Tự Động (AI Adaptive)" },
                { id: "beginner", label: "🌱 Nhập Môn" },
                { id: "intermediate", label: "⚡ Trung Cấp" },
                { id: "advanced", label: "🔥 Nâng Cao" },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDifficulty(d.id as GameDifficulty)}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all text-center border cursor-pointer ${
                    selectedDifficulty === d.id
                      ? "bg-indigo-700 text-white border-indigo-700 shadow-2xs"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Count Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Số lượng câu hỏi:</label>
            <div className="flex gap-2">
              {[5, 10, 15].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`py-1.5 px-4 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    questionCount === cnt
                      ? "bg-indigo-700 text-white border-indigo-700 shadow-2xs"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cnt} câu (~{Math.round(cnt * 0.5)} phút)
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Start CTA */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Điểm số và XP sẽ được lưu trữ tự động vào hồ sơ học tập.</span>
            </div>

            <Button
              onClick={handleStartSession}
              disabled={isStarting}
              className="h-11 px-6 bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm shadow-md gap-2 cursor-pointer"
            >
              {isStarting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang khởi tạo câu hỏi...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-white" />
                  <span>Vào Chơi Ngay</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

