"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  Flame,
  ArrowLeft,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { GameSession } from "@/types/gamezone";

export default function GameHistoryPage() {
  const { user, activeLanguage } = useAuthStore();
  const [history, setHistory] = useState<GameSession[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock initial session records for demo/testing display
  useEffect(() => {
    // Generate simulated recent history if local empty
    const mockHistory: GameSession[] = [
      {
        id: "sess_demo_1",
        userId: user?.id || "user_student_demo",
        gameId: "word-master",
        languageCode: activeLanguage,
        targetLevel: activeLanguage === "de" ? "A1" : "HSK 1",
        difficulty: "adaptive",
        status: "completed",
        totalQuestions: 10,
        currentQuestionIndex: 10,
        score: 115,
        totalXpAwarded: 90,
        accuracyRate: 0.9,
        streakCount: 9,
        maxStreak: 9,
        hintsUsed: 1,
        timeSpentSeconds: 145,
        questions: [],
        answers: [],
        startedAt: new Date(Date.now() - 3600000).toISOString(),
        lastSavedAt: new Date(Date.now() - 3400000).toISOString(),
        completedAt: new Date(Date.now() - 3400000).toISOString(),
      },
      {
        id: "sess_demo_2",
        userId: user?.id || "user_student_demo",
        gameId: "sentence-builder",
        languageCode: activeLanguage,
        targetLevel: activeLanguage === "de" ? "A1" : "HSK 1",
        difficulty: "adaptive",
        status: "completed",
        totalQuestions: 8,
        currentQuestionIndex: 8,
        score: 95,
        totalXpAwarded: 75,
        accuracyRate: 0.75,
        streakCount: 4,
        maxStreak: 4,
        hintsUsed: 2,
        timeSpentSeconds: 210,
        questions: [],
        answers: [],
        startedAt: new Date(Date.now() - 86400000).toISOString(),
        lastSavedAt: new Date(Date.now() - 86200000).toISOString(),
        completedAt: new Date(Date.now() - 86200000).toISOString(),
      },
    ];
    setHistory(mockHistory);
    setLoading(false);
  }, [user, activeLanguage]);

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
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Lịch Sử & Nhật Ký Luyện Tập GameZone
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Theo dõi tiến trình củng cố kiến thức, điểm số và các chủ điểm đã ghi nhận vào hàng đợi ôn tập ngắt quãng (SRS).
        </p>
      </div>

      {/* History List */}
      <div className="space-y-4">
        {history.map((sess) => {
          const accuracyPct = Math.round(sess.accuracyRate * 100);
          const isHighAccuracy = accuracyPct >= 80;

          return (
            <Card key={sess.id} className="border-slate-200 shadow-2xs rounded-2xl overflow-hidden">
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900 uppercase">
                      {sess.gameId.replace("-", " ")}
                    </h3>
                    <Badge variant="outline" className="text-[10px] font-bold border-indigo-200 text-indigo-700">
                      {sess.targetLevel}
                    </Badge>
                    <Badge
                      className={`text-[10px] font-bold ${
                        isHighAccuracy ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      } border-none`}
                    >
                      Chính xác: {accuracyPct}%
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{Math.round(sess.timeSpentSeconds / 60)} phút chơi</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-amber-500" />
                      <span>Combo tối đa x{sess.maxStreak}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      <span>+{sess.totalXpAwarded} XP</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/gamezone/games/${sess.gameId}`}>
                    <Button variant="outline" size="sm" className="h-8 text-xs font-bold gap-1">
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Chơi lại</span>
                    </Button>
                  </Link>

                  <Link href="/vocabulary">
                    <Button size="sm" className="h-8 text-xs font-bold gap-1 bg-indigo-700 hover:bg-indigo-800 text-white">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Ôn SRS</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

