"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import type { UserRole } from "@/types";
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
  Image as ImageIcon,
  ArrowLeft,
  Lock,
  Brain,
  Compass,
  Gamepad2,
  Flag,
  LogIn,
  Settings,
  type LucideIcon,
} from "lucide-react";

interface AdminNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  allowedRoles: UserRole[];
}

interface AdminNavGroup {
  groupTitle: string;
  items: AdminNavItem[];
}

const PORTAL_ROLES: UserRole[] = ["admin", "super_admin", "content_editor", "teacher"];
const ADMIN_ONLY: UserRole[] = ["admin", "super_admin"];
const EDITORIAL_ROLES: UserRole[] = ["admin", "super_admin", "content_editor"];

const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    groupTitle: "Tổng quan & Vận hành",
    items: [
      {
        title: "Bảng điều khiển",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
        allowedRoles: PORTAL_ROLES,
      },
      {
        title: "Người dùng & Phân quyền",
        href: "/admin/users",
        icon: Users,
        allowedRoles: ADMIN_ONLY,
      },
      {
        title: "Cài đặt Thanh toán & AI",
        href: "/admin/settings",
        icon: Settings,
        allowedRoles: ADMIN_ONLY,
      },
      {
        title: "Hỗ trợ & Báo lỗi",
        href: "/admin/support",
        icon: Flag,
        allowedRoles: PORTAL_ROLES,
      },
      {
        title: "Nhật ký hệ thống",
        href: "/admin/audit-logs",
        icon: ShieldCheck,
        allowedRoles: ADMIN_ONLY,
      },
    ],
  },
  {
    groupTitle: "Giáo trình & Học liệu",
    items: [
      {
        title: "Quản lý khóa học",
        href: "/admin/courses",
        icon: BookOpen,
        allowedRoles: PORTAL_ROLES,
      },
      {
        title: "Kho từ vựng & CSV",
        href: "/admin/vocabulary",
        icon: Layers,
        allowedRoles: PORTAL_ROLES,
      },
      {
        title: "Chuyên đề ngữ pháp",
        href: "/admin/grammar",
        icon: FileText,
        allowedRoles: PORTAL_ROLES,
      },
      {
        title: "Kho tài nguyên Media",
        href: "/admin/media",
        icon: ImageIcon,
        allowedRoles: EDITORIAL_ROLES,
      },
      {
        title: "Quản trị Phiên bản & CMS",
        href: "/admin/content-governance",
        icon: ShieldCheck,
        allowedRoles: PORTAL_ROLES,
      },
    ],
  },
  {
    groupTitle: "Khảo thí & Tương tác",
    items: [
      {
        title: "Ngân hàng câu hỏi",
        href: "/admin/exercises",
        icon: HelpCircle,
        allowedRoles: PORTAL_ROLES,
      },
      {
        title: "Quản lý đề thi",
        href: "/admin/exams",
        icon: Award,
        allowedRoles: PORTAL_ROLES,
      },
      {
        title: "Quản trị GameZone",
        href: "/admin/gamezone",
        icon: Gamepad2,
        allowedRoles: EDITORIAL_ROLES,
      },
    ],
  },
  {
    groupTitle: "Phòng thử nghiệm (Bộ nhớ tạm — Chưa lưu DB)",
    items: [
      {
        title: "Trí tuệ giáo trình (Beta)",
        href: "/admin/curriculum-intelligence",
        icon: Brain,
        allowedRoles: EDITORIAL_ROLES,
      },
      {
        title: "AI Nghiên cứu (Beta)",
        href: "/admin/ai-research",
        icon: Compass,
        allowedRoles: EDITORIAL_ROLES,
      },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, checkAuth } = useAuthStore();
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    checkAuth()
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [checkAuth]);

  const userRoles = useMemo(() => user?.roles ?? [], [user]);
  const hasPortalAccess = userRoles.some((r) => PORTAL_ROLES.includes(r));

  const visibleNavGroups = useMemo(() => {
    return ADMIN_NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.allowedRoles.some((role) => userRoles.includes(role))
      ),
    })).filter((group) => group.items.length > 0);
  }, [userRoles]);

  if (checkingSession && !user) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-slate-50">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">
            Đang xác minh phiên đăng nhập Cổng Quản trị...
          </p>
        </div>
      </div>
    );
  }

  if (!hasPortalAccess) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full rounded-2xl border border-purple-200 bg-white p-8 text-center space-y-4 shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
            <Lock className="h-7 w-7" />
          </div>
          <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-[10px]">
            Khu Vực Quản Trị &amp; Biên Tập
          </Badge>
          <h2 className="text-xl font-extrabold text-slate-900">
            Yêu Cầu Tài Khoản Quản Trị / Giảng Viên / Biên Tập
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Bạn hiện đang truy cập với vai trò{" "}
            <strong>{user?.roles.join(", ") || "Khách (Chưa đăng nhập)"}</strong>. Cổng Quản trị CMS
            chỉ dành cho tài khoản <strong>Admin, Super Admin, Content Editor hoặc Teacher</strong>.
          </p>

          <div className="pt-2 flex flex-col gap-2.5">
            <Link href="/login?role=admin">
              <Button className="w-full text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white gap-1.5">
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập bằng Tài khoản Quản trị</span>
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full text-xs">
                Quay lại Bàn học Học viên
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allVisibleNavItems = visibleNavGroups.flatMap((g) => g.items);
  const activeTitle = pathname.startsWith("/admin/lessons/")
    ? "Biên tập bài học"
    : pathname.startsWith("/admin/curriculum-research")
      ? "Nghiên cứu giáo trình (AI)"
      : (allVisibleNavItems.find(
          (item) =>
            pathname === item.href ||
            (item.href !== "/admin/dashboard" && pathname.startsWith(item.href))
        )?.title ?? "Bảng điều khiển");

  const roleBadgeLabel = userRoles.includes("super_admin")
    ? "Super Admin"
    : userRoles.includes("admin")
      ? "Quản trị viên (Admin)"
      : userRoles.includes("content_editor")
        ? "Biên tập viên (Editor)"
        : "Giảng viên (Teacher)";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-100/70">
      {/* Desktop Admin Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-slate-800 bg-slate-900 text-slate-300 p-4 shrink-0">
        <div className="flex items-center gap-2.5 mb-5 px-2 pb-4 border-b border-slate-800">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-sm text-white block truncate">
              Admin Control CMS
            </span>
            <span className="text-[10px] text-purple-400 font-semibold block truncate">
              {roleBadgeLabel}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto pr-1" aria-label="Điều hướng quản trị">
          {visibleNavGroups.map((group) => (
            <div key={group.groupTitle} className="space-y-1">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {group.groupTitle}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? "bg-purple-600 text-white font-semibold shadow-sm"
                        : "text-slate-400 hover:bg-slate-800/90 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="pt-4 mt-4 border-t border-slate-800 space-y-2">
          <div className="rounded-xl bg-slate-800/80 px-3 py-2 text-[11px]">
            <div className="font-bold text-white truncate">{user?.fullName}</div>
            <div className="text-slate-400 truncate font-mono text-[10px]">{user?.email}</div>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white px-2 py-1 font-medium transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Chuyển sang góc nhìn Học viên</span>
          </Link>
        </div>
      </aside>

      {/* Admin Content Viewport */}
      <div className="flex-1 overflow-x-hidden flex flex-col">
        {/* Top Admin Context Bar */}
        <div className="border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs">
              <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-[10px] font-bold">
                ADMIN CMS
              </Badge>
              <span className="text-slate-400">/</span>
              <span className="font-bold text-slate-900">{activeTitle}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-[11px] text-slate-500">
                Đang đăng nhập: <strong className="text-slate-800">{user?.email}</strong>
              </span>
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="h-7 text-[11px] gap-1">
                  <ArrowLeft className="h-3 w-3" />
                  <span>Bàn học viên</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* Mobile Horizontal Admin Navigation */}
          <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1">
            {allVisibleNavItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold shrink-0 transition-colors ${
                    isActive
                      ? "bg-purple-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {item.title}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </div>
    </div>
  );
}
