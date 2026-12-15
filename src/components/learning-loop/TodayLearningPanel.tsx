"use client";

import Link from "next/link";
import type { LanguageCode, TodayLearningPlanResponse } from "@/types";
import { computeGuidedMissionSummary } from "@/lib/dashboard/dashboard-selectors";
import { sceneFor } from "@/lib/learning/scenes";
import { DailyLanguagePicker } from "./DailyLanguagePicker";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";

interface TodayLearningPanelProps {
  plan: TodayLearningPlanResponse | null;
  explicitLanguage: LanguageCode | null;
  loading: boolean;
  fallbackLanguage: LanguageCode;
  fallbackTitle?: string | null;
  fallbackFreeHref?: string | null;
  fallbackMinutes: number;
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
  onSelectLanguage,
}: TodayLearningPanelProps) {
  const selectedLanguage = plan?.selectedLanguage ?? fallbackLanguage;
  const targetMinutes = plan?.targetMinutes ?? fallbackMinutes;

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

  if (showInitialSkeleton) return <Skeleton className="h-56 w-full" aria-label="Đang tải nhiệm vụ học hôm nay" />;
  const scene = sceneFor(selectedLanguage, plan?.content.contentRef ?? "");
  return (
    <div className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-primary">
        <span>Hôm nay học {targetMinutes} phút</span>
        <span>{selectedLanguage === "de" ? "Tiếng Đức" : "Tiếng Trung"} · {mission.resolvedCount}/5 bước</span>
      </div>
      <h2 className="text-balance font-serif text-3xl font-semibold sm:text-4xl">{scene?.title ?? contentTitle}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">{scene ? contentTitle : contentSubtitle}</p>
      <Link href={guidedSessionHref} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground hover:bg-primary/90 sm:w-fit">
        {ctaLabel} <ArrowRight className="h-4 w-4 shrink-0" />
      </Link>
      {plan && plan.enrolledLanguages.length > 1 && (
        <DailyLanguagePicker selectedLanguage={selectedLanguage} rotation={plan.rotation}
          locked={languageLocked} lockedReasonVi={plan.lockedLanguageReasonVi}
          disabled={loading} onSelectLanguage={onSelectLanguage} />
      )}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-primary">
        <Link className="underline-offset-4 hover:underline" href={freeLearningHref}>Mở bài tự học</Link>
      </div>
    </div>
  );
}
