import { Sidebar } from "@/components/layout/Sidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { StudentAuthGate } from "@/components/layout/StudentAuthGate";
import { Suspense } from "react";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-slate-50">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      }
    >
      <StudentAuthGate>
        <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50/50">
          <Suspense
            fallback={<div className="hidden lg:flex w-64 border-r border-border bg-white" />}
          >
            <Sidebar />
          </Suspense>
          <div className="flex-1 overflow-x-hidden p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8">
            <Suspense
              fallback={
                <div
                  className="min-h-48 flex-1 py-12 text-center text-sm text-slate-500 animate-pulse"
                  role="status"
                >
                  Đang tải nội dung học tập...
                </div>
              }
            >
              <div className="mx-auto max-w-6xl">{children}</div>
            </Suspense>
          </div>
          <MobileBottomNav />
        </div>
      </StudentAuthGate>
    </Suspense>
  );
}
