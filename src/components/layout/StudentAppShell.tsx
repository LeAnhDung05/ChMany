"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bell, ChevronDown, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import { StudentSidebarNav } from "@/components/layout/StudentSidebarNav";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { cn } from "@/lib/utils";

export function StudentAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const pageTitle = pathname === "/dashboard" ? "Bàn học của bạn"
    : pathname.startsWith("/learning-loop") ? "Học hôm nay"
    : pathname.startsWith("/courses") ? "Khóa học"
    : pathname.startsWith("/vocabulary") ? "Từ vựng & Ôn tập"
    : pathname.startsWith("/exams") ? "Trung tâm thi thử" : "Không gian học tập";
  return <div className="min-h-screen bg-[#F6F8FC]">
    <header className="sticky top-0 z-40 flex h-16 items-center border-b border-slate-200/80 bg-white/95 px-5 backdrop-blur">
      <Link href="/dashboard" className="flex w-[220px] shrink-0 items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#233B73] text-sm font-black text-white shadow-sm">CM</span>
        <span className="text-lg font-extrabold tracking-tight text-slate-900">ChMany</span>
      </Link>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <button type="button" onClick={() => setCollapsed((v) => !v)} aria-label={collapsed ? "Mở thanh điều hướng" : "Thu gọn thanh điều hướng"} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <h1 className="truncate text-sm font-semibold text-slate-800">{pageTitle}</h1>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-400"><Search className="mr-2 h-3.5 w-3.5" />Tìm bài học, từ vựng...</div>
          <label className="sr-only" htmlFor="student-language">Ngôn ngữ đang học</label>
          <select id="student-language" value={activeLanguage} onChange={(e) => setActiveLanguage(e.target.value as "de" | "zh")} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-primary/30">
            <option value="de">🇩🇪 Deutsch</option><option value="zh">🇨🇳 中文</option>
          </select>
          <button type="button" className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100" aria-label="Thông báo"><Bell className="h-4 w-4" /></button>
          <Link href="/profile" className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-slate-50">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E9EEF9] text-xs font-bold text-[#233B73]">{(user?.fullName || user?.email || "C").slice(0, 1).toUpperCase()}</span>
            <span className="hidden max-w-28 truncate text-xs font-semibold text-slate-700 xl:block">{user?.fullName || "Học viên"}</span><ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </div>
    </header>
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1680px]">
      <aside className={cn("hidden shrink-0 border-r border-slate-200/80 bg-white transition-[width] duration-200 lg:block", collapsed ? "w-[76px] p-3" : "w-[248px] p-4")}>
        {collapsed ? <div className="flex justify-center pt-2 text-xs font-bold text-[#233B73]">CM</div> : <StudentSidebarNav /> }
      </aside>
      <main className="min-w-0 flex-1 px-5 py-7 sm:px-7 lg:px-9"><div className="mx-auto w-full max-w-[1440px]">{children}</div></main>
    </div>
  </div>;
}