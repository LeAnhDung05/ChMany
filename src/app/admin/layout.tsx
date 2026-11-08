"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  LayoutDashboard,
  BookOpen,
  Layers,
  FileText,
  HelpCircle,
  Award,
  Users,
  Image,
  ArrowLeft,
  Lock,
  Brain,
  Compass,
  Gamepad2,
  Flag,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loginAsDemo } = useAuthStore();

  const isAdmin = user?.roles.includes("admin") || user?.roles.includes("super_admin");

  if (!isAdmin) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 text-center space-y-4 shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Yêu Cầu Quyền Quản Trị Viên</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Bạn hiện đang đăng nhập với vai trò <strong>{user?.roles.join(", ") || "Khách"}</strong>. Cổng quản trị CMS chỉ dành riêng cho Quản trị viên (Admin) và Super Admin.
          </p>

          <div className="pt-2 flex flex-col gap-2">
            <Button
              onClick={() => loginAsDemo("admin")}
              className="w-full text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
            >
              Chuyển sang tài khoản Admin Demo
            </Button>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full text-xs">
                Quay lại Bàn học sinh
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const adminNav = [
    { title: "Bảng điều khiển", href: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Quản trị GameZone", href: "/admin/gamezone", icon: Gamepad2 },
    { title: "Hỗ trợ & Báo lỗi", href: "/admin/support", icon: Flag },
    { title: "Trí tuệ giáo trình (AI)", href: "/admin/curriculum-intelligence", icon: Brain },
    { title: "AI Nghiên cứu & Làm giàu", href: "/admin/ai-research", icon: Compass },
    { title: "Quản lý khóa học", href: "/admin/courses", icon: BookOpen },
    { title: "Kho từ vựng & CSV", href: "/admin/vocabulary", icon: Layers },
    { title: "Chuyên đề ngữ pháp", href: "/admin/grammar", icon: FileText },
    { title: "Ngân hàng câu hỏi", href: "/admin/exercises", icon: HelpCircle },
    { title: "Quản lý đề thi", href: "/admin/exams", icon: Award },
    { title: "Quản lý người dùng", href: "/admin/users", icon: Users },
    { title: "Kho tài nguyên Media", href: "/admin/media", icon: Image },
    { title: "Nhật ký hệ thống", href: "/admin/audit-logs", icon: ShieldCheck },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-100/60">
      {/* Admin Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-300 p-4 shrink-0">
        <div className="flex items-center gap-2 mb-6 px-2">
          <div className="h-8 w-8 rounded-lg bg-purple-600 flex items-center justify-center text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="font-extrabold text-sm text-white block">Hệ Thống CMS</span>
            <span className="text-[10px] text-purple-400">Admin Control Center</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-purple-600 text-white font-semibold shadow-xs"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-800">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white px-2 font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Về giao diện học viên</span>
          </Link>
        </div>
      </aside>

      {/* Admin Content Viewport */}
      <div className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>
    </div>
  );
}

