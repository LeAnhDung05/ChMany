import { Sidebar } from "@/components/layout/Sidebar";
import { Suspense } from "react";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50/50">
      <Suspense
        fallback={
          <div className="min-h-48 flex-1 py-12 text-center text-sm text-slate-500" role="status">
            Đang tải nội dung học tập...
          </div>
        }
      >
        <Sidebar />
        <div className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </Suspense>
    </div>
  );
}

