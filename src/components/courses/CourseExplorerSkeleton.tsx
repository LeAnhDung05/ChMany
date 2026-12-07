"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function CourseGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5"
      aria-busy="true"
      aria-label="Đang tải danh mục khóa học"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <Card
          key={idx}
          className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between"
        >
          <CardHeader className="p-5 pb-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-5 w-4/5" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <Skeleton className="h-12 rounded-xl" />
              <Skeleton className="h-12 rounded-xl" />
              <Skeleton className="h-12 rounded-xl" />
            </div>
          </CardHeader>
          <CardContent className="p-5 pt-3 border-t border-slate-100 flex items-center justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function CourseDetailSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Đang tải thông tin chi tiết khóa học"
    >
      <Skeleton className="h-4 w-44" />
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full max-w-2xl" />
        <div className="flex flex-wrap gap-4 pt-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_328px] gap-6 items-start">
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, unitIdx) => (
            <Card key={unitIdx} className="border-slate-200/90 bg-white">
              <CardHeader className="p-4 px-5 bg-slate-50/70 border-b border-slate-100">
                <Skeleton className="h-4 w-56" />
              </CardHeader>
              <CardContent className="p-0 divide-y divide-slate-100">
                {Array.from({ length: 3 }).map((__, lessonIdx) => (
                  <div
                    key={lessonIdx}
                    className="p-4 px-5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </div>
                    <Skeleton className="h-8 w-24 rounded-lg shrink-0" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          <Card className="border-slate-200/90 bg-white p-5 space-y-3">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-3.5 w-4/5" />
          </Card>
        </div>
      </div>
    </div>
  );
}
