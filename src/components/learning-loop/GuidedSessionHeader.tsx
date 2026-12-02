"use client";

import Link from "next/link";
import type { LanguageCode } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, ExternalLink, Pause, Play, ArrowLeft } from "lucide-react";

interface GuidedSessionHeaderProps {
  languageCode: LanguageCode;
  titleVi: string;
  targetMinutes: number;
  elapsedSeconds: number;
  isPaused: boolean;
  onTogglePause: () => void;
  freeLearningHref: string;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function GuidedSessionHeader({
  languageCode,
  titleVi,
  targetMinutes,
  elapsedSeconds,
  isPaused,
  onTogglePause,
  freeLearningHref,
}: GuidedSessionHeaderProps) {
  const isGerman = languageCode === "de";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs text-slate-600 gap-1">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Về Hôm nay</span>
            </Button>
          </Link>
          <Badge variant={isGerman ? "german" : "chinese"} className="text-[11px]">
            {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
          </Badge>
          <Badge variant="outline" className="text-[11px] font-semibold text-primary border-primary/25 bg-indigo-50/50">
            5-Step Learning Loop · {targetMinutes} phút
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-mono font-semibold text-slate-700"
            title="Thời gian là gợi ý mềm, không ép buộc"
          >
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>{formatClock(elapsedSeconds)}</span>
            <span className="text-slate-400">/ {targetMinutes}p</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onTogglePause}
            className="h-8 text-xs gap-1.5"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-600" />
                <span>Tiếp tục</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-slate-600" />
                <span>Tạm dừng</span>
              </>
            )}
          </Button>

          <Link href={freeLearningHref}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-slate-600 hover:text-primary gap-1"
            >
              <span>Học tự do</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      <div>
        <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
          {titleVi}
        </h1>
      </div>
    </div>
  );
}
