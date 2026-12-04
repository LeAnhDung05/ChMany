"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/UserAvatar";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Sparkles,
  FileText,
  Headphones,
  BookMarked,
  PenTool,
  Mic,
  Award,
  History,
  BarChart3,
  Flame,
  User,
  ShieldCheck,
  Zap,
  Volume2,
  ArrowRight,
  Compass,
  ListChecks,
  Wrench,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Sparkles,
  FileText,
  Headphones,
  BookMarked,
  PenTool,
  Mic,
  Award,
  History,
  BarChart3,
  Flame,
  User,
  Zap,
  Volume2,
  Compass,
  ListChecks,
  Wrench,
  Target,
  Trophy,
};

const STUDENT_NAV_GROUPS = [
  {
    label: "1. Bàn học & Giáo trình",
    hrefs: ["/dashboard", "/learning-loop", "/beginner", "/learn", "/courses"],
  },
  {
    label: "2. Ôn tập & Học liệu",
    hrefs: ["/vocabulary", "/practice", "/stories", "/grammar", "/tools"],
  },
  {
    label: "3. Luyện 4 Kỹ năng",
    hrefs: ["/listening", "/reading", "/writing", "/speaking", "/shadowing", "/speed-quiz"],
  },
  {
    label: "4. Khảo thí & Tiến độ",
    hrefs: ["/exams", "/study-plan", "/leaderboard", "/progress", "/analytics", "/profile"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();

  const navByHref = new Map(siteConfig.nav.student.map((item) => [item.href, item]));

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-white p-4 shrink-0 min-h-[calc(100vh-4rem)]">
      {/* Compact Learner Profile Chip with Vietnamese Initials Avatar */}
      {user && (
        <Link
          href="/profile"
          className="mb-3 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 hover:bg-slate-50 transition-colors"
        >
          <UserAvatar
            fullName={user.fullName}
            email={user.email}
            avatarUrl={user.avatarUrl}
            className="h-9 w-9 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900">
              {user.fullName || user.email}
            </p>
            <p className="truncate text-[10px] text-slate-500">Hồ sơ & Cài đặt</p>
          </div>
        </Link>
      )}

      {/* Language Indicator & Quick Switcher */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
          <span className="whitespace-nowrap font-medium">Ngôn ngữ học</span>
          <span className="font-bold text-[11px] text-primary whitespace-nowrap bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
            {activeLanguage === "de" ? "CEFR A1–C2" : "HSK / TOCFL"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveLanguage("de")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2 text-xs font-semibold whitespace-nowrap transition-all ${
              activeLanguage === "de"
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70"
            }`}
          >
            <span>🇩🇪</span>
            <span>Tiếng Đức</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveLanguage("zh")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2 text-xs font-semibold whitespace-nowrap transition-all ${
              activeLanguage === "zh"
                ? "bg-red-600 text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70"
            }`}
          >
            <span>🇨🇳</span>
            <span>Tiếng Trung</span>
          </button>
        </div>
      </div>

      {/* Grouped Navigation items */}
      <nav className="flex-1 space-y-4 overflow-y-auto pr-1">
        {STUDENT_NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {group.label}
            </div>
            {group.hrefs.map((href) => {
              const item = navByHref.get(href);
              if (!item) return null;
              const IconComponent = ICON_MAP[item.icon] || BookOpen;
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-white shadow-sm font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <IconComponent
                    className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-slate-500"}`}
                  />
                  <span className="truncate">{item.title}</span>
                </Link>
              );
            })}
          </div>
        ))}

        {/* Admin Shortcut for Privileged Users */}
        {(user?.roles.includes("admin") || user?.roles.includes("super_admin")) && (
          <div className="pt-3 mt-2 border-t border-slate-100">
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-purple-600">
              Quản trị hệ thống
            </div>
            <Link
              href="/admin/dashboard"
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-purple-700 text-white shadow-sm font-semibold"
                  : "text-purple-700 hover:bg-purple-50 font-semibold"
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Cổng Quản Trị CMS</span>
            </Link>
          </div>
        )}

        {/* Daily Guided Study Tip Card */}
        <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-br from-indigo-50 via-white to-amber-50/40 border border-indigo-200/80 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Mục Tiêu Học 20 Phút / Ngày</span>
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-snug">
            5 bước gọn mỗi ngày: Học → Nghe → Hiểu → Luyện → Nhớ lại (SRS) để ghi nhớ bền vững.
          </p>
          <Link href="/learning-loop" className="block mt-2.5">
            <Button
              size="sm"
              className="w-full h-7 bg-primary hover:bg-primary/90 text-white font-bold text-[11px] gap-1 shadow-sm"
            >
              <span>Bắt đầu phiên 20 phút</span>
              <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </nav>
    </aside>
  );
}
