"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function LessonPlayerSkeleton() {
  return (
    <div
      className="space-y-6 pb-10"
      aria-busy="true"
      aria-label="Đang tải nội dung bài học"
    >
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-40" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,840px)_320px] gap-6 justify-center items-start">
        <div className="space-y-5 min-w-0">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 space-y-4">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-8 w-3/4" />
            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-3.5 w-44" />
                <Skeleton className="h-3.5 w-10" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>

          {Array.from({ length: 2 }).map((_, idx) => (
            <Card key={idx} className="border-slate-200/90 bg-white">
              <CardHeader className="p-5 pb-3">
                <Skeleton className="h-5 w-48" />
              </CardHeader>
              <CardContent className="p-5 pt-0 space-y-2.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>

        <aside className="hidden xl:block space-y-4">
          <Card className="border-slate-200/90 bg-white p-5 space-y-3">
            <Skeleton className="h-4 w-36" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full rounded-xl" />
            ))}
          </Card>
        </aside>
      </div>
    </div>
  );
}
