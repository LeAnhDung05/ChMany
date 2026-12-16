"use client";

import Link from "next/link";
import { Layers, RotateCw } from "lucide-react";
import type { LanguageCode } from "@/types";
import { ReviewCenterSkeleton } from "./DashboardSkeleton";

interface SmartReviewCardProps {
  activeLanguage: LanguageCode;
  dueWords: number;
  isLoading: boolean;
}

export function SmartReviewCard({
  activeLanguage,
  dueWords,
  isLoading,
}: SmartReviewCardProps) {
  if (isLoading) {
    return <ReviewCenterSkeleton />;
  }

  if (dueWords <= 0) {
    return null;
  }

  const reviewHref = `/vocabulary?lang=${activeLanguage}`;

  return (
    <section
      aria-labelledby="dashboard-smart-review-heading"
      data-testid="dashboard-zone-review"
      className="rounded-[22px] border border-border/90 bg-card p-5 chmany-soft-shadow space-y-3.5"
    >
      <div className="flex items-center gap-2">
        <Layers className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
        <h2
          id="dashboard-smart-review-heading"
          className="text-sm font-extrabold text-foreground"
        >
          Ôn tập thông minh
        </h2>
      </div>

      <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
        Đã đến lúc ôn{" "}
        <strong className="font-extrabold text-foreground tabular-nums">
          {dueWords} thẻ nhớ
        </strong>{" "}
        theo lịch lặp lại ngắt quãng SM-2.
      </p>

      <Link
        href={reviewHref}
        className="chmany-violet-gradient chmany-cta-shadow flex h-11 w-full items-center justify-center gap-2 rounded-2xl px-4 text-xs sm:text-[13px] font-bold text-white transition-all hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Bắt đầu ôn tập ({dueWords} từ)</span>
      </Link>
    </section>
  );
}
