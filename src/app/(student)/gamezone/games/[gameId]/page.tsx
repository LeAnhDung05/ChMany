"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Play,
  ShieldCheck,
  Target,
  Loader2,
} from "lucide-react";
import { GameDefinition, GameDifficulty } from "@/types/gamezone";
import { gameZoneReadiness } from "@/config/gamezone-readiness";
import { resolveGameRouteSelection } from "@/lib/vocabulary-routing";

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

export default function GameDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const gameId = params.gameId as string;
  const { activeLanguage } = useRouteLanguage();

  const [game, setGame] = useState<GameDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>("adaptive");
  const [selectedMode, setSelectedMode] = useState<string>("");
  const routeSelection = resolveGameRouteSelection(activeLanguage, searchParams.get("track"), searchParams.get("level"));
  const [selectedFramework, setSelectedFramework] = useState(routeSelection.frameworkId);
  const [selectedLevel, setSelectedLevel] = useState(routeSelection.levelCode);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [availableQuestionCount, setAvailableQuestionCount] = useState<number | null>(null);
  const [availabilityError, setAvailabilityError] = useState("");
  const [isAvailabilityLoading, setIsAvailabilityLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const selection = resolveGameRouteSelection(activeLanguage, searchParams.get("track"), searchParams.get("level"));
    setSelectedFramework(selection.frameworkId);
    setSelectedLevel(selection.levelCode);
  }, [activeLanguage, searchParams]);

  const levelOptions = activeLanguage === "de"
    ? ["A1", "A2"]
    : selectedFramework === "hsk_legacy"
      ? ["HSK 1", "HSK 2"]
      : ["1", "2"];

  const selectedFrameworkLabel = activeLanguage === "de"
    ? `Tiếng Đức CEFR ${selectedLevel}`
    : selectedFramework === "tocfl"
      ? `TOCFL Level ${selectedLevel} · Band A`
      : selectedFramework === "hsk_legacy"
        ? `HSK Legacy 2.0 ${selectedLevel}`
        : `HSK 3.0 Level ${selectedLevel}`;
  const frameworkQuery = new URLSearchParams({ lang: activeLanguage });
  if (activeLanguage === "zh") frameworkQuery.set("track", selectedFramework);
  frameworkQuery.set("level", selectedLevel);

  useEffect(() => {
    async function loadGame() {
      setLoading(true);
      setGame(null);
      try {
        const res = await fetch(`/api/gamezone/games?lang=${activeLanguage}`);
        if (res.ok) {
          const json = await res.json();
          const found = (json.data as GameDefinition[]).find((g) => g.id === gameId || g.slug === gameId);
          if (found) {
            setGame(found);
            const compatibleModes = found.modes.filter(
              (m) => !m.supportedLanguages || m.supportedLanguages.includes(activeLanguage)
            );
            if (compatibleModes.length > 0) {
              setSelectedMode(compatibleModes[0].id);
            } else if (found.modes.length > 0) {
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

  useEffect(() => {
    if (!game) return;
    let cancelled = false;
    setAvailableQuestionCount(null);
    setAvailabilityError("");
    setIsAvailabilityLoading(true);
    const query = new URLSearchParams({ language: activeLanguage, level: selectedLevel, frameworkId: selectedFramework });
    fetch(`/api/gamezone/games/${game.id}/availability?${query.toString()}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Không tải được số câu hỏi.");
        return data.data.availableQuestions as number;
      })
      .then((count) => {
        if (cancelled) return;
        setAvailableQuestionCount(count);
        const allowed = [3, 5, 10, 15].filter((value) => value <= count);
        setQuestionCount((previous) => allowed.includes(previous) ? previous : allowed[allowed.length - 1] ?? 0);
      })
      .catch((error) => {
        if (!cancelled) setAvailabilityError(error instanceof Error ? error.message : "Không tải được số câu hỏi.");
      })
      .finally(() => {
        if (!cancelled) setIsAvailabilityLoading(false);
      });
    return () => { cancelled = true; };
  }, [game, activeLanguage, selectedFramework, selectedLevel]);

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
          frameworkId: selectedFramework,
          level: selectedLevel,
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
          href={`/gamezone?${frameworkQuery.toString()}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại GameZone Lobby</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className={`rounded-3xl ${GAME_BANNER_GRADIENTS[game.id] || "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 bg-indigo-700"} p-6 sm:p-8 text-white shadow-lg space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-white/20 text-white border-white/20 text-xs font-bold py-0.5 px-2.5">
            {CATEGORY_LABELS[game.category] || game.category}
          </Badge>
          <Badge className="bg-white/20 text-white border-white/20 text-xs font-bold py-0.5 px-2.5">
            {selectedFrameworkLabel}
          </Badge>
          <Badge className="bg-white/20 text-white border-white/20 text-xs font-bold py-0.5 px-2.5">
            {activeLanguage === "de" ? "🇩🇪 CEFR" : selectedFramework === "tocfl" ? "🇹🇼 TOCFL" : "🇨🇳 HSK"}
          </Badge>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{game.titleVi}</h1>
        <div className="text-xs sm:text-sm font-semibold text-indigo-100">{game.titleEn}</div>
        <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-2xl">{game.descriptionVi}</p>
      </div>

      {/* Configuration & Launch Card */}
      <Card className="border-slate-200 shadow-sm">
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
          {(() => {
            const visibleModes = game.modes.filter(
              (m) => !m.supportedLanguages || m.supportedLanguages.includes(activeLanguage)
            );
            if (visibleModes.length === 0) return null;
            return (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Chế độ chơi:</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {visibleModes.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMode(m.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedMode === m.id
                          ? "border-indigo-600 bg-indigo-50/70 shadow-sm"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-900">{m.titleVi}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{m.descriptionVi}</div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Difficulty Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Cấp độ luyện tập:</label>
            <div className="flex flex-wrap gap-2">
              {activeLanguage === "zh" && (
                <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Chọn khung tiếng Trung">
                  {[
                    { id: "hsk_3_0", label: "HSK 3.0" },
                    { id: "hsk_legacy", label: "HSK Legacy 2.0" },
                    { id: "tocfl", label: "TOCFL · Đài Loan" },
                  ].map((framework) => (
                    <button
                      key={framework.id}
                      type="button"
                      onClick={() => {
                        setSelectedFramework(framework.id as typeof selectedFramework);
                        setSelectedLevel(framework.id === "hsk_legacy" ? "HSK 1" : "1");
                      }}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold ${selectedFramework === framework.id ? "border-red-700 bg-red-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                    >
                      {framework.label}
                    </button>
                  ))}
                </div>
              )}
              {levelOptions.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedLevel(level)}
                  className={`rounded-lg border px-4 py-2 text-xs font-bold ${
                    selectedLevel === level
                      ? "border-indigo-700 bg-indigo-700 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Độ khó (Difficulty):</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "adaptive", label: "🎯 Tự Động" },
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
                      ? "bg-indigo-700 text-white border-indigo-700 shadow-sm"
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
              {[3, 5, 10, 15].filter((cnt) => availableQuestionCount !== null && cnt <= availableQuestionCount).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`py-1.5 px-4 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    questionCount === cnt
                      ? "bg-indigo-700 text-white border-indigo-700 shadow-sm"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cnt} câu (~{Math.round(cnt * 0.5)} phút)
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500" role="status">
              {isAvailabilityLoading
                ? "Đang kiểm tra số câu có sẵn…"
                : availabilityError
                ? availabilityError
                : availableQuestionCount === null
                ? ""
                : `${availableQuestionCount} câu hỏi đã được biên soạn cho lựa chọn này. Không tự thêm câu để đủ số lượng.`}
            </p>
          </div>

          {gameZoneReadiness.status !== "available" && (
            <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
              {gameZoneReadiness.message}
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Start CTA */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Điểm số, chuỗi đúng và kết quả phiên chơi được chấm trên máy chủ và lưu vào tài khoản.</span>
            </div>

            <Button
              onClick={handleStartSession}
              disabled={isStarting || gameZoneReadiness.status !== "available" || isAvailabilityLoading || questionCount < 3 || availableQuestionCount === null}
              className="h-11 px-6 bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm shadow-md gap-2 cursor-pointer"
            >
              {isStarting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang khởi tạo câu hỏi...</span>
                </>
              ) : process.env.NODE_ENV === "production" ? (
                <span>Phiên chơi chưa khả dụng</span>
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

