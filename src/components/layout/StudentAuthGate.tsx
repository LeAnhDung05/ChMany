"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Lock, LogIn, UserPlus } from "lucide-react";

export function StudentAuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isLoggingOut, checkAuth } = useAuthStore();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    checkAuth()
      .catch(() => {})
      .finally(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [checkAuth]);

  const queryString = searchParams.toString();
  const nextPath = queryString ? `${pathname}?${queryString}` : pathname;

  useEffect(() => {
    if (checked && !user && !isLoggingOut) {
      router.replace(
        `/login?reason=auth_required&next=${encodeURIComponent(nextPath || "/dashboard")}`
      );
    }
  }, [checked, user, isLoggingOut, nextPath, router]);

  if (isLoggingOut) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-slate-50">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Đang đăng xuất về trang chủ...</p>
        </div>
      </div>
    );
  }

  if (!checked && !user) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-slate-50">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">
            Đang kiểm tra tài khoản học tập...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full rounded-2xl border border-indigo-200 bg-white p-7 text-center space-y-4 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Đăng nhập để bắt đầu học tập
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Vui lòng đăng nhập hoặc đăng ký tài khoản miễn phí để truy cập bài học, từ vựng SRS,
            luyện 4 kỹ năng và lưu tiến độ học của bạn.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              href={`/login?reason=auth_required&next=${encodeURIComponent(nextPath || "/dashboard")}`}
              className="flex-1"
            >
              <Button className="w-full text-xs font-bold gap-1.5">
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập</span>
              </Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button variant="outline" className="w-full text-xs font-bold gap-1.5">
                <UserPlus className="h-3.5 w-3.5" />
                <span>Đăng ký miễn phí</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
