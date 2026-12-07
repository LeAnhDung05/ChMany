"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ContinueLearningSkeleton() {
  return (
    <Card
      className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden"
      aria-busy="true"
      aria-label="Đang tải bài học đang tiếp tục"
    >
      <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-3.5 px-5 sm:px-6 flex flex-row items-center justify-between">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </CardHeader>
      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2.5 flex-1">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-6 w-3/4" />
            <div className="flex gap-3 pt-1">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          </div>
          <Skeleton className="h-10 w-36 rounded-lg shrink-0" />
        </div>
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <div className="flex justify-between">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

export function LearningOverviewSkeleton() {
  return (
    <div
      className="grid grid-cols-2 xl:grid-cols-4 gap-3"
      aria-busy="true"
      aria-label="Đang tải tổng quan tiến độ học tập"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-7 w-7 rounded-lg" />
          </div>
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

export function ReviewCenterSkeleton() {
  return (
    <Card
      className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      aria-busy="true"
      aria-label="Đang tải trung tâm ôn tập SRS"
    >
      <CardHeader className="p-5 pb-3 border-b border-slate-100">
        <Skeleton className="h-4 w-36" />
      </CardHeader>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3.5 w-36" />
          </div>
          <Skeleton className="h-10 w-10 rounded-xl" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
        <Skeleton className="h-10 w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

export function WeeklyActivitySkeleton() {
  return (
    <Card
      className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      aria-busy="true"
      aria-label="Đang tải biểu đồ hoạt động tuần"
    >
      <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
        <Skeleton className="h-4 w-20" />
      </CardHeader>
      <CardContent className="p-5 space-y-4">
        <div className="grid grid-cols-7 gap-2 items-end h-28 pt-4">
          {[40, 72, 28, 86, 56, 48, 64].map((h, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
              <Skeleton className="w-full max-w-[34px] rounded-t-md" style={{ height: `${h}%` }} />
              <Skeleton className="h-3 w-8" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function DailyChallengesSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Đang tải nhiệm vụ hôm nay">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-6 w-14 rounded-md" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function DailyVocabSkeleton() {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      aria-busy="true"
      aria-label="Đang tải từ vựng hôm nay"
    >
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="flex gap-1">
              <Skeleton className="h-7 w-7 rounded-lg" />
              <Skeleton className="h-7 w-7 rounded-lg" />
            </div>
          </div>
          <Skeleton className="h-3.5 w-40" />
        </div>
      ))}
    </div>
  );
}
