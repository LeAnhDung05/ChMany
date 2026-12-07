"use client";

import Link from "next/link";
import type { LanguageCode, TodayLearningPlanResponse } from "@/types";
import { GUIDED_STEP_ORDER } from "@/lib/learning-loop/types";
import { DailyLanguagePicker } from "./DailyLanguagePicker";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  PlayCircle,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Compass,
  Clock,
  ArrowRight,
} from "lucide-react";

const STEP_SHORT_LABELS: Record<(typeof GUIDED_STEP_ORDER)[number], string> = {
  learn: "1. Học",
  listen: "2. Nghe",
  understand: "3. Hiểu",
  practice: "4. Luyện",
  recall: "5. Nhớ lại",
};

interface TodayLearningPanelProps {
  plan: TodayLearningPlanResponse | null;
  explicitLanguage: LanguageCode | null;
  loading: boolean;
  fallbackLanguage: LanguageCode;
  fallbackTitle: string;
  fallbackFreeHref: string;
  fallbackMinutes: number;
  fallbackSrsDue: number;
  onSelectLanguage: (lang: LanguageCode) => void;
}

export function TodayLearningPanel({
  plan,
  explicitLanguage,
  loading,
  fallbackLanguage,
  fallbackTitle,
  fallbackFreeHref,
  fallbackMinutes,
  fallbackSrsDue,
  onSelectLanguage,
}: TodayLearningPanelProps) {
  const selectedLanguage = plan?.selectedLanguage ?? fallbackLanguage;
  const targetMinutes = plan?.targetMinutes ?? fallbackMinutes;
  const srsDueCount = plan?.srsDueCount ?? fallbackSrsDue;
  const contentTitle = plan?.content.titleVi ?? fallbackTitle;
  const contentSubtitle =
    plan?.content.subtitleVi ?? "Phiên 5 bước có hướng dẫn: Học → Nghe → Hiểu → Luyện → Nhớ lại";
  const freeLearningHref = plan?.content.freeLearningHref ?? fallbackFreeHref;
  const session = plan?.session ?? null;
  const languageLocked = Boolean(plan?.languageLockedForToday);

  const completedSteps = session
    ? GUIDED_STEP_ORDER.filter((k) => session.steps[k]?.status === "completed").length
    : 0;
  const resolvedSteps = session
    ? GUIDED_STEP_ORDER.filter((k) => {
        const st = session.steps[k]?.status;
        return st === "completed" || st === "skipped";
      }).length
    : 0;

  const isCompleted = session?.status === "completed";
  const isResumable = Boolean(session && session.status === "in_progress" && resolvedSteps > 0);

  const ctaLabel = isCompleted
    ? "Xem lại phiên hôm nay"
    : isResumable
      ? `Tiếp tục phiên học (${resolvedSteps}/5 bước)`
      : `Bắt đầu phiên học ${targetMinutes} phút`;

  // Only pass ?lang= when user explicitly chose a language before today's session started;
  // otherwise let /learning-loop honor server rotation or today's locked session.
  const guidedSessionHref =
    !languageLocked && explicitLanguage
      ? `/learning-loop?lang=${explicitLanguage}`
      : "/learning-loop";

  return (
    <Card className="border-primary/25 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 shadow-sm overflow-hidden">
      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-primary text-white text-[11px] gap-1 font-bold">
              <Sparkles className="h-3 w-3" />
              <span>Hôm nay học {targetMinutes} phút</span>
            </Badge>
            <Badge variant="outline" className="text-[11px] bg-white text-slate-700 border-slate-200">
              5-Step Learning Loop · Hybrid
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {isCompleted ? (
              <Badge className="bg-emerald-600 text-white text-[11px] gap-1">
                <CheckCircle2 className="h-3 w-3" />
                <span>Đã hoàn thành hôm nay</span>
              </Badge>
            ) : isResumable ? (
              <Badge variant="secondary" className="bg-amber-100 text-amber-900 border-amber-200 text-[11px]">
                Đang học dở · {resolvedSteps}/5 bước
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[11px] text-slate-600 bg-white">
                {loading ? "Đang tải phiên..." : "Sẵn sàng bắt đầu"}
              </Badge>
            )}
          </div>
        </div>

        <DailyLanguagePicker
          selectedLanguage={selectedLanguage}
          rotation={plan?.rotation}
          locked={languageLocked}
          lockedReasonVi={plan?.lockedLanguageReasonVi}
          disabled={loading}
          onSelectLanguage={onSelectLanguage}
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span className="font-bold text-primary uppercase tracking-wider">
                Nhiệm vụ chính hôm nay
              </span>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                ~{targetMinutes} phút
              </span>
              <span aria-hidden="true">•</span>
              <span>
                <strong>{srsDueCount}</strong> thẻ SRS đến hạn
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
              {contentTitle}
            </h2>
            <p className="text-xs text-slate-600">{contentSubtitle}</p>

            {/* 5-step compact status pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {GUIDED_STEP_ORDER.map((stepKey) => {
                const st = session?.steps[stepKey]?.status ?? "pending";
                const cls =
                  st === "completed"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold"
                    : st === "skipped"
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : st === "in_progress"
                        ? "bg-indigo-50 text-primary border-primary/30 font-bold"
                        : "bg-slate-50 text-slate-600 border-slate-200";
                return (
                  <span
                    key={stepKey}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] ${cls}`}
                  >
                    {st === "completed" && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
                    <span>{STEP_SHORT_LABELS[stepKey]}</span>
                  </span>
                );
              })}
              {session && (
                <span className="text-[11px] text-slate-500 ml-1">
                  ({completedSteps}/5 hoàn tất)
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
            <Link
              href={guidedSessionHref}
              className={buttonVariants({
                className: "w-full sm:w-auto lg:w-full h-11 px-5 text-xs sm:text-sm font-bold gap-2 shadow-sm",
              })}
            >
              <PlayCircle className="h-4 w-4" />
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-slate-600 pt-0.5">
              <Link
                href={freeLearningHref}
                className="inline-flex items-center gap-1 hover:text-primary transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Học tự do</span>
              </Link>
              <span className="text-slate-300">|</span>
              <Link
                href={`/vocabulary?lang=${selectedLanguage}`}
                className="inline-flex items-center gap-1 hover:text-primary transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Kho SRS</span>
              </Link>
              <span className="text-slate-300">|</span>
              <Link
                href={`/beginner?lang=${selectedLanguage}`}
                className="inline-flex items-center gap-1 hover:text-primary transition-colors"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Số 0</span>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
