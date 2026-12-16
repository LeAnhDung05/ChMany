"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/shared/UserAvatar";
import {
  GraduationCap,
  ShieldCheck,
  User,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  BookOpen,
  Crown,
  Zap,
  Volume2,
  Bot,
  Gamepad2,
  Library,
} from "lucide-react";
import { useState, useEffect } from "react";
import { AIPersonalTutorDrawer } from "@/components/ai/AIPersonalTutorDrawer";
import { isUserLifetimePro, isUserPro } from "@/lib/subscription";

export function Navbar() {
  const pathname = usePathname();
  const { user: rawUser, authChecked, checkAuth, logout } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAITutor, setShowAITutor] = useState(false);

  useEffect(() => {
    setMounted(true);
    void checkAuth();
  }, [checkAuth]);

  const user = mounted ? rawUser : null;

  const isExamRunning = pathname.includes("/exams/") && pathname.split("/").length > 2;

  // Don't clutter the screen during an actual exam run
  if (isExamRunning) {
    return null;
  }

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    if (typeof window !== "undefined") {
      window.location.assign("/");
    }
  };

  // Determine primary role
  const isSuperAdmin = user?.roles.includes("super_admin") || user?.roles.includes("admin");
  const isTeacher = user?.roles.includes("teacher");
  const isStudent = !isSuperAdmin && !isTeacher;
  const isProUser = isUserPro(user);
  const isLifetimeProUser = isUserLifetimePro(user);

  // Grouped active check for practice tools
  const isPracticeActive =
    pathname.startsWith("/vocabulary") ||
    pathname.startsWith("/grammar") ||
    pathname.startsWith("/speed-quiz") ||
    pathname.startsWith("/shadowing") ||
    pathname.startsWith("/learning-resources");

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-card/90 backdrop-blur-md supports-[backdrop-filter]:bg-card/80 select-none">
      <div className="max-w-7xl mx-auto w-full flex h-16 items-center justify-between gap-3 px-4 sm:px-6 flex-nowrap">
        {/* LEFT: BRAND LOGO */}
        <div className="flex items-center shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 transition-opacity hover:opacity-90 py-1"
            title={siteConfig.name}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.logo || "/images/logo.png"}
              alt={siteConfig.name}
              className="h-8 sm:h-9 w-auto object-contain dark:hidden"
            />
            <span className="hidden dark:inline-flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteConfig.logoIcon || "/images/logo-icon.png"}
                alt=""
                aria-hidden="true"
                className="h-8 w-8 rounded-lg object-contain"
              />
              <span className="text-lg font-extrabold tracking-tight text-foreground">
                {siteConfig.name}
              </span>
            </span>
          </Link>
        </div>

        {/* CENTER: STREAMLINED DESKTOP NAVIGATION */}
        <nav className="hidden lg:flex items-center gap-3 xl:gap-5 text-xs xl:text-[13px] font-semibold whitespace-nowrap">
          <Link
            href="/beginner"
            className={`transition-colors hover:text-primary ${
              pathname.startsWith("/beginner") ? "text-primary font-bold" : "text-slate-600"
            }`}
          >
            Từ số 0
          </Link>
          <Link
            href="/courses"
            className={`transition-colors hover:text-primary ${
              pathname.startsWith("/courses") ||
              pathname === "/learn" ||
              pathname.startsWith("/learn/")
                ? "text-primary font-bold"
                : "text-slate-600"
            }`}
          >
            Giáo trình
          </Link>

          {/* Dropdown: Luyện tập (Practice, SRS, Ngữ pháp, Truyện, Công cụ, Shadowing) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={`flex items-center gap-1 transition-colors hover:text-primary outline-none focus:outline-none cursor-pointer ${
                  isPracticeActive ||
                  pathname.startsWith("/practice") ||
                  pathname.startsWith("/stories") ||
                  pathname.startsWith("/tools")
                    ? "text-primary font-bold"
                    : "text-slate-600"
                }`}
              >
                <span>Luyện tập</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-80 bg-white p-2 shadow-xl rounded-xl border border-slate-200">
              <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Công cụ rèn luyện & Tra cứu
              </div>

              <DropdownMenuItem asChild>
                <Link
                  href="/practice"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Trung tâm Luyện tập (10 dạng bài)</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Sắp xếp câu, điền từ, nghe chép & dịch câu</div>
                  </div>
                </Link>
              </DropdownMenuItem>
              
              <DropdownMenuItem asChild>
                <Link
                  href="/vocabulary"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 shrink-0 mt-0.5">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Từ vựng thông minh (SRS)</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Thuật toán lặp lại ngắt quãng SM-2</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/stories"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 shrink-0 mt-0.5">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Truyện song ngữ tương tác</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Đọc truyện Đức/Trung kèm audio & lưu từ mới</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/grammar"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 shrink-0 mt-0.5">
                    <Library className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Ngữ pháp chuyên sâu</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Quy tắc trọng điểm & ví dụ thực tế</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/tools"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Công cụ học (Từ điển · Pinyin · der/die/das)</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Chia động từ Đức, chuyển Giản/Phồn & thanh điệu</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/shadowing"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 shrink-0 mt-0.5">
                    <Volume2 className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Phòng luyện phát âm Shadowing</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Nghe mẫu bản xứ & đối chiếu ngữ điệu</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault();
                  setShowAITutor(true);
                }}
                className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-indigo-50/70 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 shrink-0 mt-0.5">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs text-indigo-900">Gia Sư AI {siteConfig.name}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">Hỏi đáp ngữ pháp & sửa câu tức thì</div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/gamezone">Trò chơi</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/leaderboard">Xếp hạng</Link></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/exams" className="text-muted-foreground hover:text-primary">Thi thử</Link>

          {user && (
            <Link
              href="/dashboard"
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                pathname.startsWith("/dashboard")
                  ? "bg-primary/10 text-primary font-bold"
                  : "text-primary hover:bg-primary/5 font-semibold"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Bàn học</span>
            </Link>
          )}
        </nav>

        {/* RIGHT: VIP PRO & ROLE-AWARE USER MENU */}
        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          {user ? (
            <div className="flex items-center gap-2">
              {/* AI PERSONAL TUTOR LAUNCHER */}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAITutor(true)}
                className="h-8 border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-2.5 rounded-full shadow-sm gap-1.5 shrink-0"
                title={`Mở Gia Sư AI ${siteConfig.name}`}
              >
                <Bot className="h-3.5 w-3.5 text-indigo-600" />
                <span className="hidden xl:inline">Gia Sư AI</span>
              </Button>

              {/* VIP PRO BADGE OR LIFETIME UPGRADE CTA */}
              {isProUser ? (
                <Badge className="bg-amber-50 text-amber-800 font-bold text-[10px] px-2.5 py-0.5 gap-1 border border-amber-200 shrink-0">
                  <Crown className="h-3 w-3 text-amber-600" />
                  <span>{isLifetimeProUser ? "Pro Vĩnh Viễn" : "Toàn quyền"}</span>
                </Badge>
              ) : (
                <Link
                  href="/pricing"
                  className={buttonVariants({
                    size: "sm",
                    variant: "outline",
                    className:
                      "hidden sm:inline-flex h-8 border-amber-300 bg-amber-50/90 hover:bg-amber-100 text-amber-900 font-extrabold text-xs px-2.5 rounded-full gap-1 shadow-sm shrink-0",
                  })}
                >
                  <Crown className="h-3.5 w-3.5 text-amber-600" />
                  <span>Nâng cấp 259k</span>
                </Link>
              )}

              {/* User Avatar & Compact Role Trigger */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className={`flex items-center gap-2 rounded-full p-1 pl-1.5 pr-2.5 border transition-all duration-200 focus:outline-none hover:shadow-sm cursor-pointer ${
                      isSuperAdmin
                        ? "border-purple-200 bg-purple-50/70 hover:bg-purple-100/70"
                        : isTeacher
                        ? "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70"
                        : "border-slate-200/90 bg-slate-50/90 hover:bg-slate-100"
                    }`}
                  >
                    <UserAvatar
                      fullName={user.fullName}
                      email={user.email}
                      avatarUrl={user.avatarUrl}
                      useRoleAccent={isSuperAdmin ? "admin" : isTeacher ? "teacher" : "student"}
                      className={`h-7 w-7 ${
                        isSuperAdmin
                          ? "ring-2 ring-purple-500/40"
                          : isTeacher
                          ? "ring-2 ring-emerald-500/40"
                          : "ring-2 ring-indigo-500/40"
                      }`}
                    />

                    {/* User Name & Role Pill */}
                    <div className="hidden xl:flex flex-col text-left leading-tight">
                      <span className="text-xs font-bold text-slate-900 max-w-[105px] truncate">
                        {user.fullName}
                      </span>
                      <span
                        className={`text-[9px] font-semibold flex items-center gap-0.5 ${
                          isSuperAdmin
                            ? "text-purple-700"
                            : isTeacher
                            ? "text-emerald-700"
                            : "text-indigo-600"
                        }`}
                      >
                        {isSuperAdmin && <ShieldCheck className="h-2.5 w-2.5 shrink-0" />}
                        {isTeacher && <GraduationCap className="h-2.5 w-2.5 shrink-0" />}
                        {isStudent && <User className="h-2.5 w-2.5 shrink-0" />}
                        <span>
                          {isSuperAdmin ? "Admin" : isTeacher ? "Giáo viên" : "Học viên"}
                        </span>
                      </span>
                    </div>

                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 ml-0.5" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-80 bg-white p-3 shadow-2xl rounded-2xl border border-slate-200/90 animate-in fade-in zoom-in-95"
                >
                  {/* Role-Themed Profile Card */}
                  <div
                    className={`p-3 rounded-xl border mb-2 ${
                      isSuperAdmin
                        ? "bg-purple-50/80 border-purple-200/80"
                        : isTeacher
                        ? "bg-emerald-50/80 border-emerald-200/80"
                        : "bg-indigo-50/80 border-indigo-200/80"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        fullName={user.fullName}
                        email={user.email}
                        avatarUrl={user.avatarUrl}
                        useRoleAccent={isSuperAdmin ? "admin" : isTeacher ? "teacher" : "student"}
                        className="h-10 w-10 shadow-sm"
                        fallbackClassName="text-xs"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-bold text-xs text-slate-900 truncate">
                            {user.fullName}
                          </p>
                          {isProUser ? (
                            <Badge className="bg-amber-500 text-white font-black text-[9px] px-1.5 py-0 shrink-0">
                              {isLifetimeProUser ? "Pro Vĩnh Viễn" : "Quyền mở rộng"}
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="text-[9px] px-1.5 py-0 text-slate-500 bg-white/80 shrink-0"
                            >
                              Gói Free
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isSuperAdmin
                                ? "bg-purple-200/80 text-purple-900"
                                : isTeacher
                                ? "bg-emerald-200/80 text-emerald-900"
                                : "bg-indigo-200/80 text-indigo-900"
                            }`}
                          >
                            {isSuperAdmin && <ShieldCheck className="h-3 w-3 text-purple-700" />}
                            {isTeacher && <GraduationCap className="h-3 w-3 text-emerald-700" />}
                            {isStudent && <User className="h-3 w-3 text-indigo-700" />}
                            <span>
                              {isSuperAdmin
                                ? "Quản Trị Viên (Admin)"
                                : isTeacher
                                ? "Giáo Viên (Teacher)"
                                : "Học Viên (Student)"}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Direct Workspace Links */}
                  <div className="space-y-0.5 text-xs py-1">
                    <DropdownMenuItem asChild>
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer hover:bg-slate-50 font-medium"
                      >
                        <LayoutDashboard className="h-4 w-4 text-slate-500" />
                        <span className="flex-1">Bàn học sinh (Dashboard)</span>
                      </Link>
                    </DropdownMenuItem>

                    {isSuperAdmin && (
                      <DropdownMenuItem asChild>
                        <Link
                          href="/admin/dashboard"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer bg-purple-50/60 hover:bg-purple-100/70 text-purple-900 font-bold"
                        >
                          <ShieldCheck className="h-4 w-4 text-purple-700" />
                          <span className="flex-1">Hệ thống Quản trị (CMS)</span>
                          <span className="text-[9px] font-black uppercase bg-purple-200 text-purple-800 px-1.5 py-0.5 rounded">
                            QTV
                          </span>
                        </Link>
                      </DropdownMenuItem>
                    )}

                    {isTeacher && (
                      <DropdownMenuItem asChild>
                        <Link
                          href="/admin/exercises"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer bg-emerald-50/60 hover:bg-emerald-100/70 text-emerald-900 font-bold"
                        >
                          <GraduationCap className="h-4 w-4 text-emerald-700" />
                          <span className="flex-1">Góc Chấm Bài & Soạn Đề</span>
                          <span className="text-[9px] font-black uppercase bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded">
                            GIÁO VIÊN
                          </span>
                        </Link>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem asChild>
                      <Link
                        href="/profile"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer hover:bg-slate-50 font-medium text-slate-700"
                      >
                        <User className="h-4 w-4 text-slate-500" />
                        <span>Hồ sơ & Tuỳ chọn học tập</span>
                      </Link>
                    </DropdownMenuItem>
                  </div>

                  <DropdownMenuSeparator className="my-1.5" />

                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-semibold cursor-pointer rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Đăng xuất tài khoản</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : mounted && !authChecked ? (
            <div className="flex items-center gap-2" aria-hidden="true">
              <div className="h-8 w-20 rounded-lg bg-slate-100 animate-pulse" />
              <div className="hidden sm:block h-8 w-20 rounded-lg bg-slate-100 animate-pulse" />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "text-xs font-semibold h-8 px-3 text-slate-700 hover:text-primary",
                })}
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className={buttonVariants({
                  size: "sm",
                  className: "hidden sm:inline-flex text-xs font-bold h-8 px-3.5 shadow-sm bg-primary hover:bg-primary/90 text-white rounded-lg",
                })}
              >
                Đăng ký
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-expanded={mobileMenuOpen} aria-label="Mở hoặc đóng menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE COLLAPSIBLE DRAWER */}
      {mobileMenuOpen && (
        <div className="border-b border-border bg-white px-4 py-4 lg:hidden shadow-lg animate-in slide-in-from-top-2 max-h-[85vh] overflow-y-auto">
          {!user && <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="mb-3 block rounded-xl bg-primary p-3 text-center text-sm font-bold text-primary-foreground">Đăng ký</Link>}
          {/* Mobile Language Switcher */}
          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Chọn ngôn ngữ học tập:
            </span>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={activeLanguage === "de" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs font-semibold gap-1.5 justify-center"
                onClick={() => {
                  setActiveLanguage("de");
                  setMobileMenuOpen(false);
                }}
              >
                <span>🇩🇪</span>
                <span>Tiếng Đức</span>
              </Button>
              <Button
                variant={activeLanguage === "zh" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs font-semibold gap-1.5 justify-center"
                onClick={() => {
                  setActiveLanguage("zh");
                  setMobileMenuOpen(false);
                }}
              >
                <span>🇨🇳</span>
                <span>Tiếng Trung</span>
              </Button>
            </div>
          </div>

          {/* Section 1: Khóa học & Lộ trình */}
          <div className="mb-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Khóa học & Lộ trình
            </div>
            <div className="flex flex-col space-y-1 text-xs">
              <Link
                href="/learn"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname === "/learn" || pathname.startsWith("/learn/") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                Lộ trình học tổng quan
              </Link>
              <Link
                href="/courses"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/courses") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                Danh sách khóa học
              </Link>
              {user && (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 px-3 rounded-lg font-bold text-primary bg-primary/10"
                >
                  Bàn học sinh (Dashboard)
                </Link>
              )}
            </div>
          </div>

          {/* Section 2: Công cụ luyện tập */}
          <div className="mb-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Công cụ luyện tập kỹ năng
            </div>
            <div className="flex flex-col space-y-1 text-xs">
              <Link
                href="/vocabulary"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/vocabulary") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Từ vựng thông minh (SRS)</span>
                </span>
                <span className="text-[10px] text-slate-400">SM-2</span>
              </Link>
              <Link
                href="/grammar"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/grammar") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Ngữ pháp chuyên sâu</span>
                </span>
                <span className="text-[10px] text-slate-400">Trọng điểm</span>
              </Link>
              <Link
                href="/speed-quiz"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/speed-quiz") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  <span>Phản xạ từ vựng 60s</span>
                </span>
                <span className="text-[10px] text-slate-400">Tốc độ</span>
              </Link>
              <Link
                href="/shadowing"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/shadowing") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Volume2 className="h-3.5 w-3.5 text-purple-500" />
                  <span>Phòng luyện phát âm Shadowing</span>
                </span>
                <span className="text-[10px] text-slate-400">Ngữ điệu</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowAITutor(true);
                }}
                className="flex items-center justify-between py-2 px-3 rounded-lg font-semibold text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 transition-colors w-full text-left"
              >
                <span className="flex items-center gap-2">
                  <Bot className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Trợ lý Học thuật AI</span>
                </span>
                <span className="text-[10px] text-indigo-600 font-medium">Hỏi đáp</span>
              </button>
              <Link
                href="/gamezone"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/gamezone")
                    ? "bg-primary/10 text-primary font-bold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4 text-indigo-600" />
                  <span>Trò chơi học tập (GameZone)</span>
                </span>
                <span className="text-[10px] text-slate-400">Tương tác</span>
              </Link>
            </div>
          </div>

          {/* Section 3: Khảo thí & Nâng cấp */}
          <div className="mb-3 border-b border-slate-100 pb-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Khảo thí & Bảng giá
            </div>
            <div className="flex flex-col space-y-1 text-xs">
              <Link
                href="/exams"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/exams") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                Kho đề thi thử (Mock Exams)
              </Link>
              <Link
                href="/learning-resources"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname.startsWith("/learning-resources") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                Kho học liệu tham khảo
              </Link>
              <Link
                href="/pricing"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg font-semibold transition-colors ${
                  pathname === "/pricing" ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                Giá và trạng thái dịch vụ
              </Link>
              {user?.roles.some((r) =>
                ["admin", "super_admin", "teacher", "content_editor"].includes(r)
              ) && (
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 px-3 rounded-lg font-bold text-purple-700 bg-purple-50"
                >
                  Hệ thống Quản trị (CMS)
                </Link>
              )}
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 py-2 px-3 rounded-lg font-semibold text-rose-600 hover:bg-rose-50 transition-colors w-full text-left"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Đăng xuất về trang chủ</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <AIPersonalTutorDrawer
        isOpen={showAITutor}
        onClose={() => setShowAITutor(false)}
      />
    </header>
  );
}
