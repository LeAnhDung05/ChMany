"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { isPublicGuestLearningPath } from "@/lib/auth/public-learning-routes";
import { buttonVariants } from "@/components/ui/button";
import { Lock, LogIn, Sparkles, UserPlus } from "lucide-react";

export function StudentAuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isLoggingOut, authChecked, checkAuth } = useAuthStore();
  const [checked, setChecked] = useState(authChecked);

  useEffect(() => {
    if (authChecked) {
      setChecked(true);
      return;
    }
    let active = true;
    checkAuth()
      .catch(() => {})
      .finally(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [authChecked, checkAuth]);

  const queryString = searchParams.toString();
  const nextPath = queryString ? `${pathname}?${queryString}` : pathname;
  const isGuestAllowed = isPublicGuestLearningPath(pathname || "/");

  useEffect(() => {
    if (checked && !user && !isLoggingOut && !isGuestAllowed) {
      router.replace(
        `/login?reason=auth_required&next=${encodeURIComponent(nextPath || "/dashboard")}`
      );
    }
  }, [checked, user, isLoggingOut, isGuestAllowed, nextPath, router]);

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

  if (!checked && !user && !isGuestAllowed) {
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

  if (isGuestAllowed) {
    return (
      <>
        {checked && !user && (
          <div className="border-b border-indigo-100 bg-indigo-50/80 px-4 py-2 text-xs text-indigo-950">
            <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>
                  Bạn đang xem chế độ <strong>Học thử &amp; Khám phá</strong> — đăng ký miễn phí để lưu tiến độ, ôn tập từ vựng SRS và làm đề thi thử.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/login?next=${encodeURIComponent(nextPath || "/")}`}
                  className="font-bold text-primary hover:underline"
                >
                  Đăng nhập
                </Link>
                <span className="text-indigo-300">·</span>
                <Link
                  href="/register"
                  className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-bold text-white hover:bg-primary/90"
                >
                  Đăng ký miễn phí
                </Link>
              </div>
            </div>
          </div>
        )}
        {children}
      </>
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
              className={buttonVariants({ className: "flex-1 w-full text-xs font-bold gap-1.5" })}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Đăng nhập</span>
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ variant: "outline", className: "flex-1 w-full text-xs font-bold gap-1.5" })}
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Đăng ký miễn phí</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
