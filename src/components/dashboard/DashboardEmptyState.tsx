"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { RefreshCw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

interface DashboardEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  onRetry?: () => void;
  retryLabel?: string;
  tone?: "neutral" | "error" | "success";
  compact?: boolean;
}

export function DashboardEmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
  onRetry,
  retryLabel = "Thử lại",
  tone = "neutral",
  compact = false,
}: DashboardEmptyStateProps) {
  const containerClass =
    tone === "error"
      ? "border-rose-200/80 bg-rose-50/50"
      : tone === "success"
        ? "border-emerald-200/80 bg-emerald-50/50"
        : "border-slate-200/80 bg-slate-50/60";

  const iconClass =
    tone === "error"
      ? "bg-rose-100 text-rose-700"
      : tone === "success"
        ? "bg-emerald-100 text-emerald-700"
        : "bg-white text-slate-500 border border-slate-200/80";

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border text-center flex flex-col items-center justify-center ${containerClass} ${
        compact ? "px-4 py-5 gap-2" : "px-5 py-7 gap-2.5"
      }`}
    >
      <div
        className={`flex items-center justify-center rounded-xl ${iconClass} ${
          compact ? "h-9 w-9" : "h-11 w-11"
        }`}
        aria-hidden="true"
      >
        <Icon className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </div>
      <div className="space-y-1 max-w-md">
        <p className="text-xs sm:text-sm font-bold text-slate-900">{title}</p>
        <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
      </div>
      {(ctaHref && ctaLabel) || onRetry ? (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {ctaHref && ctaLabel && (
            <Link
              href={ctaHref}
              className={buttonVariants({
                size: "sm",
                variant: tone === "error" ? "outline" : "default",
                className: "h-9 px-4 text-xs font-semibold",
              })}
            >
              {ctaLabel}
            </Link>
          )}
          {onRetry && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onRetry}
              className="h-9 px-3.5 text-xs font-semibold gap-1.5 bg-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{retryLabel}</span>
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
