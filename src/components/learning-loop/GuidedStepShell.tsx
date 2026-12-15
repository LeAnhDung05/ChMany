"use client";

import type { ReactNode } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, SkipForward } from "lucide-react";

interface GuidedStepShellProps {
  stepNumber: number;
  stepTitleVi: string;
  stepSubtitleVi: string;
  estimatedMinutes: number;
  children: ReactNode;
  primaryLabel: string;
  primaryDisabled?: boolean;
  isSaving?: boolean;
  onPrimary: () => void;
  onBack?: () => void;
  onSkip?: () => void;
}

export function GuidedStepShell({
  stepNumber,
  stepTitleVi,
  stepSubtitleVi,
  estimatedMinutes,
  children,
  primaryLabel,
  primaryDisabled = false,
  isSaving = false,
  onPrimary,
  onBack,
  onSkip,
}: GuidedStepShellProps) {
  return (
    <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
      <CardHeader className="p-5 sm:p-6 pb-4 border-b border-slate-100 bg-slate-50/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Bước {stepNumber}/5 · ~{estimatedMinutes} phút
            </span>
            <CardTitle className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
              {stepTitleVi}
            </CardTitle>
            <CardDescription className="text-xs text-slate-600 mt-1">
              {stepSubtitleVi}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6">{children}</CardContent>

      <CardFooter className="p-5 sm:p-6 pt-4 border-t border-slate-100 bg-slate-50/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {onBack && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={onBack}
              className="gap-1.5 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại</span>
            </Button>
          )}
          {onSkip && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={onSkip}
              className="gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Bỏ qua bước</span>
            </Button>
          )}
        </div>

        <Button
          type="button"
          disabled={primaryDisabled || isSaving}
          onClick={onPrimary}
          className="max-w-full whitespace-normal gap-1.5 text-xs sm:text-sm font-bold px-4 min-h-11 h-auto shadow-sm"
        >
          <span>{isSaving ? "Đang lưu tiến độ..." : primaryLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
