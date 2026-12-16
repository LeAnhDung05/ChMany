"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronDown, Sparkles } from "lucide-react";
import type { LanguageCode, TodayLearningPlanResponse } from "@/types";
import {
  computeGuidedMissionSummary,
  type ContinueLearningTarget,
  type StudyPlanState,
} from "@/lib/dashboard/dashboard-selectors";
import { sceneFor } from "@/lib/learning/scenes";
import { DailyLanguagePicker } from "@/components/learning-loop/DailyLanguagePicker";
import {
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardHeroBannerProps {
  userName: string;
  activeLanguage: LanguageCode;
  plan: TodayLearningPlanResponse | null;
  explicitLanguage: LanguageCode | null;
  loading: boolean;
  persistenceStatus: PersistenceStatusInfo;
  studyPlan: StudyPlanState;
  continueTarget: ContinueLearningTarget | null;
  fallbackTitle?: string | null;
  fallbackFreeHref?: string | null;
  onSelectLanguage: (lang: LanguageCode) => void;
  onRetry: () => void;
}

export function DashboardHeroBanner({
  userName,
  activeLanguage,
  plan,
  explicitLanguage,
  loading,
  persistenceStatus,
  studyPlan,
  continueTarget,
  fallbackTitle,
  onSelectLanguage,
  onRetry,
}: DashboardHeroBannerProps) {
  const selectedLanguage = plan?.selectedLanguage ?? activeLanguage;
  const isGerman = selectedLanguage === "de";
  const targetMinutes = plan?.targetMinutes ?? studyPlan.dailyMinutes;
  const languageLocked = Boolean(plan?.languageLockedForToday);

  const mission = computeGuidedMissionSummary(plan);
  const isCompleted = mission.sessionState === "completed";
  const isResumable = mission.sessionState === "in_progress";

  const ctaLabel = isCompleted
    ? "Xem lại phiên hôm nay"
    : isResumable
      ? `Tiếp tục phiên học (${mission.resolvedCount}/5 bước)`
      : `Bắt đầu phiên học ${targetMinutes} phút`;

  const guidedSessionHref =
    !languageLocked && explicitLanguage
      ? `/learning-loop?lang=${explicitLanguage}`
      : "/learning-loop";

  const contentTitle =
    plan?.content.titleVi ??
    fallbackTitle ??
    (isGerman
      ? "Phiên học có hướng dẫn Tiếng Đức"
      : "Phiên học có hướng dẫn Tiếng Trung");

  const scene = sceneFor(selectedLanguage, plan?.content.contentRef ?? "");
  const cleanName = userName.trim() || "bạn";

  const activeLevelLabel =
    continueTarget && continueTarget.kind !== "empty"
      ? continueTarget.levelLabel
      : studyPlan.currentLevel;

  const coursePercent =
    continueTarget && continueTarget.kind !== "empty" ? continueTarget.coursePercent : 0;

  const remainingLessons =
    continueTarget && continueTarget.kind !== "empty"
      ? Math.max(0, continueTarget.totalInCourse - continueTarget.completedInCourse)
      : null;

  if (loading && !plan) {
    return (
      <Skeleton
        className="h-52 w-full rounded-[26px]"
        aria-label="Đang tải nhiệm vụ học hôm nay"
      />
    );
  }

  return (
    <section aria-labelledby="dashboard-mission-heading" className="space-y-3">
      {persistenceStatus.state !== "idle" && persistenceStatus.state !== "syncing" && (
        <PersistenceStatusBanner status={persistenceStatus} onRetry={onRetry} compact />
      )}

      {plan?.schemaWarningVi && (
        <div
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900"
        >
          {plan.schemaWarningVi}
        </div>
      )}

      {/* UNIFIED RESPONSIVE HERO BANNER (Mobile Mascot Violet Card -> Desktop Scenic Watercolor Card) */}
      <div className="relative overflow-hidden rounded-[24px] sm:rounded-[26px] border border-primary/20 bg-gradient-to-br from-[#7848FB] via-[#8A61FF] to-[#A484FF] text-white sm:bg-gradient-to-r sm:from-[#EEE8FF] sm:via-[#F2EEFF] sm:to-[#E6E0FC] sm:text-foreground dark:sm:from-[#231D42] dark:sm:via-[#1D1A36] dark:sm:to-[#18162C] chmany-soft-shadow">
        {/* Desktop Watercolor Pavilion / Berlin Illustration */}
        <div className="hidden sm:block" aria-hidden="true">
          <Image
            src={isGerman ? "/images/ui/hero-de-berlin.jpg" : "/images/ui/hero-zh-pavilion.jpg"}
            alt=""
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 860px"
            className="object-cover object-right opacity-95 dark:opacity-45 select-none pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#EFEAFF]/95 via-[#F1ECFF]/82 to-transparent dark:from-[#1D1936]/95 dark:via-[#1D1936]/80 dark:to-transparent" />
        </div>

        <div className="relative z-10 p-4 sm:p-6 lg:p-7 space-y-4">
          {/* Top Row: Greeting & Subtitle + Mobile Panda Mascot */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 max-w-lg space-y-1.5">
              <span className="sm:hidden inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                {isGerman ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} · {mission.resolvedCount}/5 bước
              </span>
              <h1
                id="dashboard-mission-heading"
                className="text-xl sm:text-2xl lg:text-[28px] font-extrabold tracking-tight leading-tight text-white sm:text-foreground"
              >
                Chào {cleanName}! <span aria-hidden="true">👋</span>
              </h1>
              <p className="text-xs sm:text-sm font-medium leading-relaxed text-white/90 sm:text-muted-foreground">
                {scene
                  ? `${scene.title} · Tiếp tục hành trình chinh phục ${isGerman ? "tiếng Đức" : "tiếng Trung"} nhé!`
                  : `Tiếp tục hành trình chinh phục ${isGerman ? "tiếng Đức" : "tiếng Trung"} nhé!`}
              </p>
            </div>

            {/* Mobile Cute Study Mascot Thumbnail */}
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white/15 ring-2 ring-white/25 sm:hidden">
              <Image
                src="/images/ui/mobile-mascot-study.jpg"
                alt="Linh vật học tập"
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Floating Frosted-White Level Progress Pill (Desktop & Tablet) */}
          <div className="hidden sm:block glassmorphism max-w-xl rounded-[18px] border border-white/80 dark:border-border/90 p-3 shadow-[0_6px_22px_-8px_rgba(108,71,255,0.16)]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="chmany-violet-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <Link
                    href={`/courses?lang=${selectedLanguage}`}
                    className="inline-flex items-center gap-1 font-extrabold text-foreground hover:text-primary transition-colors"
                  >
                    <span>{activeLevelLabel}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  </Link>
                  <span className="font-semibold text-muted-foreground tabular-nums">
                    Tiến độ:{" "}
                    <strong className="text-foreground font-extrabold">{coursePercent}%</strong>
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={coursePercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Tiến độ lộ trình ${activeLevelLabel}: ${coursePercent}%`}
                  className="h-2 w-full overflow-hidden rounded-full bg-secondary"
                >
                  <div
                    className="chmany-progress-gradient h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(coursePercent > 0 ? 6 : 0, coursePercent)}%` }}
                  />
                </div>
              </div>

              <Link
                href={`/courses?lang=${selectedLanguage}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-accent/85 px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-accent"
              >
                <span>
                  {remainingLessons !== null && remainingLessons > 0
                    ? `Còn ${remainingLessons} bài`
                    : "Xem lộ trình"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Primary Single Guided Learning Loop CTA Row */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-0.5">
            <Link
              href={guidedSessionHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#6532F0] shadow-sm transition-all hover:opacity-95 sm:chmany-violet-gradient sm:chmany-cta-shadow sm:px-5 sm:text-sm sm:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>

            <span className="hidden sm:inline-flex items-center rounded-full glassmorphism border border-white/80 dark:border-border/90 px-3.5 py-1.5 text-xs font-semibold text-foreground/85 truncate max-w-sm shadow-2xs">
              {contentTitle}
            </span>
          </div>
        </div>
      </div>

      {/* Bilingual Daily Language Picker when user studies both DE and ZH */}
      {plan && plan.enrolledLanguages.length > 1 && (
        <DailyLanguagePicker
          selectedLanguage={selectedLanguage}
          rotation={plan.rotation}
          locked={languageLocked}
          lockedReasonVi={plan.lockedLanguageReasonVi}
          disabled={loading}
          onSelectLanguage={onSelectLanguage}
        />
      )}
    </section>
  );
}
