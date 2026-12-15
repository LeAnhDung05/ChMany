"use client";

import Link from "next/link";
import type { LanguageCode } from "@/types";
import type { DashboardOverviewStats } from "@/lib/dashboard/dashboard-selectors";
import { buttonVariants } from "@/components/ui/button";
import { ReviewCenterSkeleton } from "./DashboardSkeleton";

interface ReviewCenterCardProps {
  activeLanguage: LanguageCode;
  stats: DashboardOverviewStats;
  isLoading: boolean;
}

export function ReviewCenterCard({
  activeLanguage,
  stats,
  isLoading,
}: ReviewCenterCardProps) {
  if (isLoading) {
    return <ReviewCenterSkeleton />;
  }

  const isGerman = activeLanguage === "de";
  const langLabel = isGerman ? "Tiếng Đức" : "Tiếng Trung";
  const reviewHref = `/vocabulary?lang=${activeLanguage}`;

  if (!stats.dueWords) return null;
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4 sm:p-5">
      <div>
        <h2 className="font-bold">Ôn từ đến hạn · {langLabel}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Thử nhớ nghĩa trước khi lật từng thẻ.</p>
      </div>
      <Link href={reviewHref} className={buttonVariants({variant:"outline", className:"min-h-11 text-primary"})}>
        Bắt đầu ôn tập ({stats.dueWords} từ)
      </Link>
    </section>
  );
}
