import { StudentAuthGate } from "@/components/layout/StudentAuthGate";
import { StudentAppShell } from "@/components/layout/StudentAppShell";
import { Suspense } from "react";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" role="status" aria-label="Đang tải không gian học tập" />
      </div>
    }>
      <StudentAuthGate>
        <StudentAppShell>{children}</StudentAppShell>
      </StudentAuthGate>
    </Suspense>
  );
}