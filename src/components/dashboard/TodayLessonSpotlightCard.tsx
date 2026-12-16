"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
  Target,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import type { ContinueLearningTarget } from "@/lib/dashboard/dashboard-selectors";
import { LessonSceneIllustration } from "./LessonSceneIllustration";
import { ContinueLearningSkeleton } from "./DashboardSkeleton";
import { DashboardEmptyState } from "./DashboardEmptyState";

interface TodayLessonSpotlightCardProps {
  activeLanguage: LanguageCode;
  target: ContinueLearningTarget | null;
  secondaryTarget?: ContinueLearningTarget | null;
  secondaryLanguage?: LanguageCode;
  showSecondary?: boolean;
  coursesCount: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export function TodayLessonSpotlightCard({
  activeLanguage,
  target,
  secondaryTarget,
  secondaryLanguage,
  showSecondary = false,
  coursesCount,
  isLoading,
  errorMessage,
  onRetry,
}: TodayLessonSpotlightCardProps) {
  const isGerman = activeLanguage === "de";
  const langLabel = isGerman ? "Tiếng Đức" : "Tiếng Trung";

  const activeLesson =
    target && target.kind !== "empty"
      ? {
          href: target.href,
          title: target.title,
          subtitle: target.courseTitle,
          levelLabel: target.levelLabel,
          estimatedMinutes: target.estimatedMinutes,
          vocabCount: target.vocabCount,
          grammarCount: target.grammarCount,
          percent: target.lessonPercent ?? target.coursePercent,
          ctaText: target.kind === "course_completed" ? "Ôn lại bài cuối" : "Tiếp tục học",
          badgePrefix:
            target.kind === "resume"
              ? `${target.levelLabel} · Đang học`
              : target.kind === "course_completed"
                ? `${target.levelLabel} · Hoàn thành`
                : `${target.levelLabel} · Bài tiếp theo`,
        }
      : target?.kind === "empty" && target.recommendedStarter
        ? {
            href: target.recommendedStarter.href,
            title: target.recommendedStarter.title,
            subtitle: target.recommendedStarter.courseTitle,
            levelLabel: target.recommendedStarter.levelLabel,
            estimatedMinutes: target.recommendedStarter.estimatedMinutes,
            vocabCount: 0,
            grammarCount: 0,
            percent: 0,
            ctaText: "Bắt đầu học",
            badgePrefix: `${target.recommendedStarter.levelLabel} · Khởi đầu`,
          }
        : null;

  return (
    <section
      aria-labelledby="dashboard-today-lesson-heading"
      data-testid="dashboard-zone-continue"
      className="space-y-3"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h2
          id="dashboard-today-lesson-heading"
          className="flex items-center gap-2 text-base font-extrabold tracking-tight text-foreground"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent text-primary">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>Bài học hôm nay</span>
        </h2>

        <Link
          href={`/courses?lang=${activeLanguage}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
        >
          <span>Xem lộ trình</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {isLoading ? (
        <ContinueLearningSkeleton />
      ) : errorMessage && !activeLesson ? (
        <DashboardEmptyState
          icon={AlertTriangle}
          tone="error"
          title="Chưa tải được bài học hôm nay"
          description={errorMessage}
          onRetry={onRetry}
          ctaLabel="Mở danh mục khóa học"
          ctaHref={`/courses?lang=${activeLanguage}`}
        />
      ) : !activeLesson ? (
        <div className="rounded-[22px] border border-border/90 bg-card p-5 chmany-soft-shadow">
          <DashboardEmptyState
            icon={BookOpen}
            compact
            title={`Bạn chưa bắt đầu khóa học ${langLabel} nào`}
            description="Chọn bài học đầu tiên trong lộ trình để hệ thống tự động theo dõi tiến độ và gợi ý mỗi ngày."
            ctaLabel={
              coursesCount > 0
                ? `Khám phá ${coursesCount} khóa học ${langLabel}`
                : `Khám phá khóa học ${langLabel}`
            }
            ctaHref={`/courses?lang=${activeLanguage}`}
          />
        </div>
      ) : (
        <div className="group rounded-[24px] border border-border/90 bg-card p-4 sm:p-5 chmany-soft-shadow transition-all hover:border-primary/30">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-stretch">
            {/* Illustrated Café Dialogue Thumbnail */}
            <Link
              href={activeLesson.href}
              aria-label={`Mở bài học ${activeLesson.title}`}
              className="block w-full sm:w-[228px] shrink-0"
            >
              <LessonSceneIllustration
                language={activeLanguage}
                className="aspect-[16/10] sm:h-full sm:min-h-[152px] w-full"
              />
            </Link>

            {/* Right Lesson Details + Metadata Chips + Violet CTA */}
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3.5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-[11px] font-bold text-primary">
                    {activeLesson.badgePrefix}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground tabular-nums">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>≈ {activeLesson.estimatedMinutes} phút</span>
                  </span>
                </div>

                <h3 className="text-lg sm:text-[19px] font-extrabold leading-snug tracking-tight text-foreground">
                  <Link href={activeLesson.href} className="hover:text-primary transition-colors">
                    {activeLesson.title}
                  </Link>
                </h3>

                <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed line-clamp-2">
                  {activeLesson.subtitle} · Rèn phản xạ nghe, nói và đặt câu thực tế cho {langLabel}.
                </p>
              </div>

              {/* Metadata Pills Row + Primary CTA Button */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/55 px-2 py-1 text-[11px] font-semibold text-foreground">
                    <BookOpen className="h-3 w-3 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      Từ vựng{activeLesson.vocabCount > 0 ? ` (${activeLesson.vocabCount})` : ""}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/55 px-2 py-1 text-[11px] font-semibold text-foreground">
                    <FileText className="h-3 w-3 text-violet-500 shrink-0" aria-hidden="true" />
                    <span>
                      Ngữ pháp{activeLesson.grammarCount > 0 ? ` (${activeLesson.grammarCount})` : ""}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/55 px-2 py-1 text-[11px] font-semibold text-foreground">
                    <MessageSquare className="h-3 w-3 text-blue-500 shrink-0" aria-hidden="true" />
                    <span>Hội thoại</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/55 px-2 py-1 text-[11px] font-semibold text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" aria-hidden="true" />
                    <span>Thực hành</span>
                  </span>
                </div>

                <Link
                  href={activeLesson.href}
                  className="chmany-violet-gradient chmany-cta-shadow inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white transition-all hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span>{activeLesson.ctaText}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact secondary language continuation strip for bilingual learners */}
      {showSecondary && secondaryTarget && secondaryTarget.kind !== "empty" && secondaryLanguage && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/85 px-4 py-3 text-xs chmany-soft-shadow">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="rounded-full bg-muted px-2.5 py-1 font-bold text-foreground shrink-0">
              {secondaryLanguage === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"} · {secondaryTarget.levelLabel}
            </span>
            <span className="truncate font-semibold text-foreground">{secondaryTarget.title}</span>
          </div>
          <Link
            href={secondaryTarget.href}
            className="inline-flex items-center gap-1 font-bold text-primary hover:underline shrink-0"
          >
            <span>Tiếp tục bài này</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}
