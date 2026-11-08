"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { isUserPro } from "@/lib/subscription";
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
} from "lucide-react";

const ICON_MAP: Record<string, any> = {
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
};

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const isProUser = isUserPro(user);

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-white p-4 shrink-0 min-h-[calc(100vh-4rem)]">
      {/* Language Indicator & Quick Switcher */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <span>Ngôn ngữ đang học</span>
          <span className="font-semibold text-primary uppercase">
            {activeLanguage === "de" ? "DE (A1-C2)" : "ZH (HSK/TOCFL)"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => setActiveLanguage("de")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              activeLanguage === "de"
                ? "bg-amber-500 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>🇩🇪</span>
            <span>Tiếng Đức</span>
          </button>
          <button
            onClick={() => setActiveLanguage("zh")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              activeLanguage === "zh"
                ? "bg-red-600 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span>🇨🇳</span>
            <span>Tiếng Trung</span>
          </button>
        </div>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Chương trình học tập
        </div>
        {siteConfig.nav.student.map((item) => {
          const IconComponent = ICON_MAP[item.icon] || BookOpen;
          const isActive = pathname === item.href;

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
              <IconComponent className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-500"}`} />
              <span>{item.title}</span>
            </Link>
          );
        })}

        {/* Admin Shortcut for Privileged Users */}
        {user?.roles.includes("admin") && (
          <div className="pt-4 mt-2 border-t border-slate-100">
            <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-600">
              Quản trị viên
            </div>
            <Link
              href="/admin/dashboard"
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-purple-700 text-white shadow-sm font-semibold"
                  : "text-purple-700 hover:bg-purple-50 font-semibold"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Cổng Quản Trị CMS</span>
            </Link>
          </div>
        )}

        {/* PRO UPGRADE CARD IN SIDEBAR FOR FREE STUDENTS */}
        {!isProUser && (
          <div className="mt-4 p-3 rounded-xl bg-gradient-to-br from-indigo-50 via-purple-50 to-amber-50/50 border border-indigo-200/80 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
              <Sparkles className="h-4 w-4 text-amber-500 fill-amber-400" />
              <span>Gói Chuyên Sâu Pro</span>
            </div>
            <p className="text-[11px] text-slate-600 mt-1 leading-snug">
              Chưa mở bán gói trả phí. Các quyền lợi trả phí chưa khả dụng.
            </p>
            <Button
              size="sm"
              onClick={() => setShowUpgradeModal(true)}
              className="mt-2.5 w-full h-7 bg-primary hover:bg-primary/90 text-white font-bold text-[11px] shadow-xs"
            >
              Xem trạng thái
            </Button>
          </div>
        )}
      </nav>

      <UpgradeModal
        open={showUpgradeModal}
        onOpenChange={setShowUpgradeModal}
        reasonMessage="Chưa có gói trả phí hoặc quyền lợi Pro/VIP nào đang được bán hay kích hoạt."
      />
    </aside>
  );
}

