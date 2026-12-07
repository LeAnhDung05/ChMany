"use client";

import Link from "next/link";
import type { GuidedStepKey, LanguageCode, TodayLearningPlanResponse } from "@/types";
import { GUIDED_STEP_ORDER } from "@/lib/learning-loop/types";
import { computeGuidedMissionSummary } from "@/lib/dashboard/dashboard-selectors";
import { DailyLanguagePicker } from "./DailyLanguagePicker";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import {
  PlayCircle,
  CheckCircle2,
  SkipForward,
  Sparkles,
  BookOpen,
  Compass,
  Clock,
  ArrowRight,
  CircleDot,
} from "lucide-react";

const STEP_META: Record<
  GuidedStepKey,
  { number: number; shortLabel: string; detailVi: string }
> = {
  learn: { number: 1, shortLabel: "1. Học", detailVi: "Từ vựng" },
  listen: { number: 2, shortLabel: "2. Nghe", detailVi: "Nghe hiểu" },
  understand: { number: 3, shortLabel: "3. Hiểu", detailVi: "Ngữ pháp" },
  practice: { number: 4, shortLabel: "4. Luyện", detailVi: "Thực hành" },
  recall: { number: 5, shortLabel: "5. Nhớ lại", detailVi: "Ôn SRS" },
};

interface TodayLearningPanelProps {
  plan: TodayLearningPlanResponse | null;
  explicitLanguage: LanguageCode | null;
  loading: boolean;
  fallbackLanguage: LanguageCode;
  fallbackTitle?: string | null;
  fallbackFreeHref?: string | null;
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
  const contentTitle =
    plan?.content.titleVi ??
    fallbackTitle ??
    (selectedLanguage === "de"
      ? "Phiên học có hướng dẫn Tiếng Đức"
      : "Phiên học có hướng dẫn Tiếng Trung");
  const contentSubtitle =
    plan?.content.subtitleVi ??
    "Phiên 5 bước có hướng dẫn: Học → Nghe → Hiểu → Luyện → Nhớ lại";
  const freeLearningHref =
    plan?.content.freeLearningHref ?? fallbackFreeHref ?? `/courses?lang=${selectedLanguage}`;
  const session = plan?.session ?? null;
  const languageLocked = Boolean(plan?.languageLockedForToday);

  const mission = computeGuidedMissionSummary(plan);
  const isCompleted = mission.sessionState === "completed";
  const isResumable = mission.sessionState === "in_progress";

  const ctaLabel = isCompleted
    ? "Xem lại phiên hôm nay"
    : isResumable
      ? `Tiếp tục phiên học (${mission.resolvedCount}/5 bước)`
      : `Bắt đầu phiên học ${targetMinutes} phút`;

  // Only pass ?lang= when user explicitly chose a language before today's session started;
  // otherwise let /learning-loop honor server rotation or today's locked session.
  const guidedSessionHref =
    !languageLocked && explicitLanguage
      ? `/learning-loop?lang=${explicitLanguage}`
      : "/learning-loop";

  const showInitialSkeleton = loading && !plan;

  return (
    <Card className="border-primary/20 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] overflow-hidden">
      <div className="h-1 w-full bg-primary" aria-hidden="true" />
      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-primary text-white text-[11px] gap-1 font-bold">
              <Sparkles className="h-3 w-3" />
              <span>Hôm nay học {targetMinutes} phút</span>
            </Badge>
            <Badge
              variant="outline"
              className="text-[11px] bg-slate-50 text-slate-700 border-slate-200 font-medium"
            >
              Guided Learning · 5 bước
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {isCompleted ? (
              <Badge variant="success" className="text-[11px] gap-1">
                <CheckCircle2 className="h-3 w-3" />
                <span>Đã hoàn thành hôm nay</span>
              </Badge>
            ) : isResumable ? (
              <Badge variant="warning" className="text-[11px] gap-1">
                <CircleDot className="h-3 w-3" />
                <span>Đang học dở · {mission.resolvedCount}/5 bước</span>
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[11px] text-slate-600 bg-white">
                {loading ? "Đang tải phiên..." : "Chưa bắt đầu hôm nay"}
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

        {showInitialSkeleton ? (
          <div
            className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-4"
            aria-busy="true"
            aria-label="Đang tải nhiệm vụ học hôm nay"
          >
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-44" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="grid grid-cols-5 gap-2">
              {GUIDED_STEP_ORDER.map((step) => (
                <Skeleton key={step} className="h-14 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-10 w-52 rounded-lg" />
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2 min-w-0 flex-1">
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
                    <strong className="text-slate-700">{srsDueCount}</strong> thẻ SRS đến hạn
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {contentTitle}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{contentSubtitle}</p>
              </div>

              <div className="flex flex-col gap-2 shrink-0 lg:min-w-[232px]">
                <Link
                  href={guidedSessionHref}
                  className={buttonVariants({
                    className:
                      "w-full h-11 px-5 text-xs sm:text-sm font-bold gap-2 shadow-xs",
                  })}
                >
                  <PlayCircle className="h-4 w-4 shrink-0" />
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>

                <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-slate-600 pt-0.5">
                  <Link
                    href={freeLearningHref}
                    className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Học tự do</span>
                  </Link>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <Link
                    href={`/vocabulary?lang=${selectedLanguage}`}
                    className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Kho SRS</span>
                  </Link>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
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

            {/* Overall 5-step progress bar & current/next indicator */}
            <div className="space-y-2.5 pt-3 border-t border-slate-200/80">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-slate-600">
                  {isCompleted ? (
                    <span className="font-semibold text-emerald-700">
                      Hoàn tất phiên học 5 bước ({mission.completedCount}/5 đạt
                      {mission.skippedCount > 0 ? `, ${mission.skippedCount} bỏ qua` : ""})
                    </span>
                  ) : mission.currentStep ? (
                    <span>
                      Bước hiện tại:{" "}
                      <strong className="text-slate-900">
                        {STEP_META[mission.currentStep].shortLabel} (
                        {STEP_META[mission.currentStep].detailVi})
                      </strong>
                      {mission.nextStep && (
                        <span className="text-slate-500">
                          {" "}
                          · Tiếp theo: {STEP_META[mission.nextStep].shortLabel}
                        </span>
                      )}
                    </span>
                  ) : null}
                </div>
                <span className="font-bold text-slate-700 tabular-nums">
                  {mission.progressPercent}% ({mission.resolvedCount}/5 bước)
                </span>
              </div>

              <Progress
                value={mission.progressPercent}
                aria-label={`Tiến độ phiên học 5 bước: ${mission.progressPercent}%`}
                className="h-2 bg-slate-200/80"
              />

              {/* 5-Step Guided Learning Visual Strip */}
              <ol
                className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1"
                aria-label="Tiến độ 5 bước phiên học có hướng dẫn"
              >
                {GUIDED_STEP_ORDER.map((stepKey) => {
                  const meta = STEP_META[stepKey];
                  const rawStatus = session?.steps[stepKey]?.status ?? "pending";
                  const isCurrent = !isCompleted && mission.currentStep === stepKey;
                  const isNext = !isCompleted && mission.nextStep === stepKey;
                  const isDone = rawStatus === "completed";
                  const isSkipped = rawStatus === "skipped";

                  const cardTone = isDone
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                    : isSkipped
                      ? "border-amber-200 bg-amber-50/70 text-amber-900"
                      : isCurrent
                        ? "border-primary/40 bg-primary-50/70 text-primary-900 ring-1 ring-primary/15"
                        : isNext
                          ? "border-slate-300 bg-white text-slate-700"
                          : "border-slate-200 bg-white/70 text-slate-500";

                  const statusLabel = isDone
                    ? "Đã xong"
                    : isSkipped
                      ? "Bỏ qua"
                      : isCurrent
                        ? isResumable
                          ? "Đang học"
                          : "Bắt đầu"
                        : isNext
                          ? "Tiếp theo"
                          : "Chờ";

                  return (
                    <li
                      key={stepKey}
                      aria-current={isCurrent ? "step" : undefined}
                      className={`rounded-xl border px-2.5 py-2 flex flex-col justify-between gap-1.5 transition-colors ${cardTone}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold leading-tight">
                          {meta.shortLabel}
                        </span>
                        {isDone ? (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                            aria-hidden="true"
                          />
                        ) : isSkipped ? (
                          <SkipForward
                            className="h-3.5 w-3.5 text-amber-600 shrink-0"
                            aria-hidden="true"
                          />
                        ) : isCurrent ? (
                          <CircleDot
                            className="h-3.5 w-3.5 text-primary shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-[10px] leading-tight opacity-80">{meta.detailVi}</div>
                        <div className="text-[10px] leading-tight font-semibold">{statusLabel}</div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
