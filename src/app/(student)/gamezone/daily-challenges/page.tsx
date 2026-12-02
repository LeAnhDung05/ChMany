"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Trophy, CheckCircle2, Sparkles } from "lucide-react";

interface DailyChallengeItem {
  id: string;
  titleVi: string;
  descriptionVi: string;
  targetCount: number;
  currentCount: number;
  isCompleted: boolean;
  isClaimed: boolean;
  rewardXp: number;
  href: string;
}

export default function DailyChallengesPage() {
  const { user } = useAuthStore();
  const [challenges, setChallenges] = useState<DailyChallengeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/gamezone/daily-challenge", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = (await res.json()) as { challenges?: DailyChallengeItem[] };
      setChallenges(json.challenges || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenges();
  }, [loadChallenges]);

  const handleClaim = async (ch: DailyChallengeItem) => {
    if (!user || !ch.isCompleted || ch.isClaimed) return;
    setClaimingId(ch.id);
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      await browserLearningClient.awardPracticeXp({
        amount: ch.rewardXp,
        source: "daily_challenge",
        descriptionVi: `Thưởng nhiệm vụ ngày (${ch.id}): ${ch.titleVi}`,
        idempotencyKey: `daily_challenge:${user.id}:${todayKey}:${ch.id}`,
      });
      setChallenges((prev) => prev.map((c) => (c.id === ch.id ? { ...c, isClaimed: true } : c)));
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại Bàn học</span>
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl flex items-center gap-2">
          <Trophy className="h-6 w-6 text-amber-500" />
          <span>Nhiệm Vụ & Thử Thách Hàng Ngày</span>
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Hoàn thành các mục tiêu học tập thực tế hôm nay để nhận thưởng XP (tự động chống nhận trùng).
        </p>
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-slate-500">Đang tải nhiệm vụ hôm nay...</div>
      ) : (
        <div className="space-y-4">
          {challenges.map((ch) => {
            const pct = Math.min(100, Math.round((ch.currentCount / Math.max(1, ch.targetCount)) * 100));
            return (
              <Card key={ch.id} className="border-slate-200 bg-white shadow-2xs">
                <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900">{ch.titleVi}</CardTitle>
                    <CardDescription className="text-xs mt-0.5">{ch.descriptionVi}</CardDescription>
                  </div>
                  <Badge variant="secondary" className="bg-indigo-50 text-primary font-bold">
                    +{ch.rewardXp} XP
                  </Badge>
                </CardHeader>
                <CardContent className="p-5 pt-0 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>
                      Tiến độ: <strong>{ch.currentCount} / {ch.targetCount}</strong>
                    </span>
                    <span className="font-bold">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                  <div className="flex justify-end pt-1">
                    {ch.isClaimed ? (
                      <Badge variant="success" className="gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Đã nhận thưởng</span>
                      </Badge>
                    ) : ch.isCompleted && user ? (
                      <Button
                        size="sm"
                        disabled={claimingId === ch.id}
                        onClick={() => void handleClaim(ch)}
                        className="gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{claimingId === ch.id ? "Đang nhận..." : `Nhận thưởng +${ch.rewardXp} XP`}</span>
                      </Button>
                    ) : (
                      <Link href={ch.href}>
                        <Button size="sm" variant="outline" className="text-xs font-semibold">
                          Thực hiện ngay →
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
