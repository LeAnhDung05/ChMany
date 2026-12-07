"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, Trophy } from "lucide-react";
import type { LanguageCode } from "@/types";
import type { DailyChallengeItem } from "@/lib/dashboard/dashboard-selectors";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DailyChallengesSkeleton } from "./DashboardSkeleton";
import { DashboardEmptyState } from "./DashboardEmptyState";

interface DailyChallengesProps {
  activeLanguage: LanguageCode;
  challenges: DailyChallengeItem[];
  claimingId: string | null;
  canClaim: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  onClaim: (challenge: DailyChallengeItem) => void;
  onRetry: () => void;
}

function withLanguageParam(href: string, lang: LanguageCode): string {
  if (!href.startsWith("/") || href.includes("lang=")) return href;
  const separator = href.includes("?") ? "&" : "?";
  return `${href}${separator}lang=${lang}`;
}

export function DailyChallenges({
  activeLanguage,
  challenges,
  claimingId,
  canClaim,
  isLoading,
  errorMessage,
  onClaim,
  onRetry,
}: DailyChallengesProps) {
  const completedCount = challenges.filter((c) => c.isCompleted).length;

  return (
    <section aria-labelledby="dashboard-challenges-heading">
      <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            <CardTitle
              id="dashboard-challenges-heading"
              className="text-sm font-bold text-slate-900 truncate"
            >
              Thử thách hôm nay
            </CardTitle>
            {!isLoading && challenges.length > 0 && (
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                ({completedCount}/{challenges.length})
              </span>
            )}
          </div>
          <Link
            href="/gamezone/daily-challenges"
            className="text-xs font-semibold text-primary hover:underline shrink-0"
          >
            Tất cả →
          </Link>
        </CardHeader>

        <CardContent className="p-4 space-y-2.5">
          {isLoading ? (
            <DailyChallengesSkeleton />
          ) : errorMessage ? (
            <DashboardEmptyState
              icon={AlertTriangle}
              tone="error"
              compact
              title="Không thể tải thử thách hôm nay"
              description={errorMessage}
              onRetry={onRetry}
            />
          ) : challenges.length === 0 ? (
            <DashboardEmptyState
              icon={Trophy}
              compact
              title="Chưa có thử thách nào cho hôm nay"
              description="Khám phá GameZone để luyện phản xạ và tích lũy XP hằng ngày."
              ctaLabel="Mở GameZone"
              ctaHref="/gamezone"
            />
          ) : (
            challenges.map((ch) => {
              const pct = Math.min(
                100,
                Math.round((ch.currentCount / Math.max(1, ch.targetCount)) * 100)
              );
              return (
                <div
                  key={ch.id}
                  className={`rounded-xl border p-3 space-y-2 transition-colors ${
                    ch.isClaimed
                      ? "border-emerald-200/80 bg-emerald-50/40"
                      : ch.isCompleted
                        ? "border-amber-200/90 bg-amber-50/40"
                        : "border-slate-200/80 bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        {ch.isCompleted && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{ch.titleVi}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        {ch.currentCount}/{ch.targetCount} · Thưởng +{ch.rewardXp} XP
                      </div>
                    </div>

                    {ch.isClaimed ? (
                      <Badge variant="success" className="text-[10px]">
                        Đã nhận
                      </Badge>
                    ) : ch.isCompleted && canClaim ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => onClaim(ch)}
                        disabled={claimingId === ch.id}
                        className="h-7 text-[11px] px-2.5 font-bold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                      >
                        {claimingId === ch.id ? "..." : `Nhận +${ch.rewardXp} XP`}
                      </Button>
                    ) : (
                      <Link
                        href={withLanguageParam(ch.href, activeLanguage)}
                        className="text-xs font-bold text-primary hover:underline shrink-0 pt-0.5"
                      >
                        Làm →
                      </Link>
                    )}
                  </div>
                  <Progress
                    value={pct}
                    aria-label={`${ch.titleVi}: ${pct}%`}
                    className="h-1.5"
                  />
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </section>
  );
}
