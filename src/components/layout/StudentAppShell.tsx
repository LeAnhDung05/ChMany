"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PanelLeftClose, PanelLeftOpen, BookMarked, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { StudentSidebarNav } from "@/components/layout/StudentSidebarNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { cn } from "@/lib/utils";

export function StudentAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/dashboard";
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const canAccessCms = Boolean(user?.roles.some((role) => ["admin", "super_admin", "content_editor", "teacher"].includes(role)));
  const pageTitle = pathname === "/dashboard" ? "Bàn học của bạn"
    : pathname.startsWith("/learning-loop") ? "Học hôm nay"
    : pathname.startsWith("/courses") || pathname.startsWith("/lessons") ? "Khóa học"
    : pathname.startsWith("/vocabulary") ? "Từ vựng & Ôn tập"
    : pathname.startsWith("/exams") || pathname.startsWith("/exam-history") ? "Trung tâm thi thử"
    : pathname.startsWith("/analytics") ? "Phân tích học tập" : "Không gian học tập";

  return (
    <div className="min-h-screen bg-[#F6F8FC]">
      <header className="sticky top-0 z-40 flex h-16 items-center border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-5">
        <Link href="/dashboard" className="flex w-[196px] shrink-0 items-center gap-2.5 lg:w-[232px]" aria-label="ChMany – Bàn học">
          <Image src={siteConfig.logoIcon} alt="" width={36} height={36} priority className="h-9 w-9 rounded-xl object-contain" />
          <span className="text-lg font-extrabold tracking-tight text-slate-900">{siteConfig.name}</span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button type="button" onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Mở thanh điều hướng" : "Thu gọn thanh điều hướng"}
            aria-pressed={collapsed}
            className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:inline-flex">
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
          <h1 className="truncate text-sm font-semibold text-slate-800">{pageTitle}</h1>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link href="/tools" className="hidden items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 sm:inline-flex">
              <BookMarked className="h-4 w-4" />
              Công cụ học tập
            </Link>
            <label className="sr-only" htmlFor="student-language">Ngôn ngữ đang học</label>
            <select id="student-language" value={activeLanguage}
              onChange={(event) => setActiveLanguage(event.target.value as "de" | "zh")}
              className="h-9 max-w-[132px] rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-primary/30 sm:max-w-none sm:px-3">
              <option value="de">🇩🇪 Deutsch</option>
              <option value="zh">🇨🇳 中文</option>
            </select>
            {canAccessCms && (
              <Link href="/admin/dashboard" title="Cổng Quản trị CMS" aria-label="Cổng Quản trị CMS"
                className="hidden rounded-xl p-2 text-purple-700 hover:bg-purple-50 sm:inline-flex">
                <ShieldCheck className="h-4 w-4" />
              </Link>
            )}
            <Link href="/profile" className="flex items-center gap-2 rounded-xl px-1.5 py-1.5 hover:bg-slate-50" aria-label="Mở hồ sơ và cài đặt">
              <UserAvatar fullName={user?.fullName} email={user?.email} avatarUrl={user?.avatarUrl} className="h-8 w-8" />
              <span className="hidden max-w-32 truncate text-xs font-semibold text-slate-700 xl:block">{user?.fullName || "Học viên"}</span>
            </Link>
          </div>
        </div>
      </header>
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1680px]">
        <aside className={cn(
          "sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 self-start overflow-y-auto border-r border-slate-200/80 bg-white transition-[width] duration-200 lg:block",
          collapsed ? "w-[76px] p-3" : "w-[248px] p-4"
        )}>
          <StudentSidebarNav collapsed={collapsed} />
          {!collapsed && (
            <div className="mt-5 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-amber-50/60 p-3">
              <p className="text-xs font-bold text-indigo-950">Mục tiêu 20 phút mỗi ngày</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">Học · Nghe · Hiểu · Luyện · Nhớ lại.</p>
              <Link href={`/learning-loop?lang=${activeLanguage}`} className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary px-3 py-2 text-[11px] font-bold text-white transition-colors hover:bg-primary/90">
                Bắt đầu phiên học
              </Link>
            </div>
          )}
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}