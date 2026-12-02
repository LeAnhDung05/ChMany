"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export default function AppErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AppErrorBoundary]", error?.message, error?.digest);
  }, [error]);

  return (
    <div className="container max-w-xl px-4 py-20 text-center space-y-6">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-slate-900">
          Đã xảy ra sự cố tạm thời trên {siteConfig.name}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Rất xin lỗi vì sự gián đoạn này. Dữ liệu học tập đã lưu của bạn vẫn an toàn. Bạn có thể
          tải lại phần này hoặc quay về trang chủ.
        </p>
        {error?.digest && (
          <p className="text-[11px] font-mono text-slate-400">Mã tra cứu: {error.digest}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset} className="gap-2 font-bold">
          <RefreshCw className="h-4 w-4" />
          <span>Thử tải lại</span>
        </Button>
        <Link href="/dashboard">
          <Button variant="outline" className="gap-2 font-semibold">
            <Home className="h-4 w-4" />
            <span>Về bàn học</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
