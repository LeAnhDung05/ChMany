"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  Award,
  PenTool,
  Crown,
  Zap,
  Volume2,
  Bot,
  Gamepad2,
  Library,
} from "lucide-react";
import { useState, useEffect } from "react";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { AIPersonalTutorDrawer } from "@/components/ai/AIPersonalTutorDrawer";
import { isUserPro } from "@/lib/subscription";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user: rawUser, logout } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showAITutor, setShowAITutor] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const user = mounted ? rawUser : null;

  const isExamRunning = pathname.includes("/exams/") && pathname.split("/").length > 2;

  // Don't clutter the screen during an actual exam run
  if (isExamRunning) {
    return null;
  }

  // Determine primary role
  const isSuperAdmin = user?.roles.includes("super_admin") || user?.roles.includes("admin");
  const isTeacher = user?.roles.includes("teacher");
  const isStudent = !isSuperAdmin && !isTeacher;
  const isProUser = isUserPro(user);

  // Grouped active check for practice tools
  const isPracticeActive =
    pathname.startsWith("/vocabulary") ||
    pathname.startsWith("/grammar") ||
    pathname.startsWith("/speed-quiz") ||
    pathname.startsWith("/shadowing") ||
    pathname.startsWith("/learning-resources");

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 select-none">
      <div className="max-w-7xl mx-auto w-full flex h-16 items-center justify-between px-4 sm:px-6 flex-nowrap">
        {/* LEFT: BRAND LOGO */}
        <div className="flex items-center shrink-0">
          <Link
            href="/"
            className="flex items-center shrink-0 transition-opacity hover:opacity-90 py-1"
            title={siteConfig.name}
          >
            <img
              src={siteConfig.logo || "/images/logo.png"}
              alt={siteConfig.name}
              className="h-8 sm:h-9 w-auto object-contain"
              loading="eager"
            />
          </Link>
        </div>

        {/* CENTER: STREAMLINED DESKTOP NAVIGATION */}
        <nav className="hidden lg:flex items-center gap-3 xl:gap-5 text-xs xl:text-[13px] font-semibold whitespace-nowrap">
          <Link
            href="/learn"
            className={`transition-colors hover:text-primary ${
              pathname.startsWith("/learn") ? "text-primary font-bold" : "text-slate-600"
            }`}
          >
            Lộ trình học
          </Link>
          <Link
            href="/courses"
            className={`transition-colors hover:text-primary ${
              pathname.startsWith("/courses") ? "text-primary font-bold" : "text-slate-600"
            }`}
          >
            Khóa học
          </Link>

          {/* Dropdown: Luyện tập (SRS, Ngữ pháp, Phản xạ 60s, Shadowing, Kho học liệu) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={`flex items-center gap-1 transition-colors hover:text-primary outline-none focus:outline-none cursor-pointer ${
                  isPracticeActive ? "text-primary font-bold" : "text-slate-600"
                }`}
              >
                <span>Luyện tập</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-80 bg-white p-2 shadow-xl rounded-xl border border-slate-200">
              <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Công cụ rèn luyện kỹ năng
              </div>
              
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
                  href="/grammar"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 shrink-0 mt-0.5">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Ngữ pháp chuyên sâu</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Quy tắc trọng điểm & ví dụ thực tế</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/speed-quiz"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-amber-50/60 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 shrink-0 mt-0.5">
                    <Zap className="h-4 w-4 fill-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-900">Thử thách Phản xạ 60s</span>
                      <span className="px-1.5 py-0.2 text-[9px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 rounded">
                        HOT
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Đấu trí tốc độ & tích lũy combo</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/shadowing"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-purple-50/60 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 shrink-0 mt-0.5">
                    <Volume2 className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-slate-900">Phòng luyện Shadowing</span>
                      <span className="px-1.5 py-0.2 text-[9px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 rounded">
                        MỚI
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Nhại âm chuẩn bản xứ & đối chiếu</div>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/learning-resources"
                  className="flex items-start gap-3 p-2 rounded-lg cursor-pointer hover:bg-blue-50/60 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shrink-0 mt-0.5">
                    <Library className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900">Kho tài liệu & PDF</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">Giáo trình, audio mẫu & cẩm nang thi</div>
                  </div>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* GAMEZONE LINK */}
          <Link
            href="/gamezone"
            className={`flex items-center gap-1.5 transition-colors hover:text-primary ${
              pathname.startsWith("/gamezone") ? "text-primary font-black" : "text-slate-600 font-semibold"
            }`}
          >
            <Gamepad2 className="h-4 w-4 text-indigo-600" />
            <span>GameZone</span>
            <span className="px-1.5 py-0.2 text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-2xs">
              MỚI
            </span>
          </Link>

          <Link
            href="/exams"
            className={`transition-colors hover:text-primary ${
              pathname.startsWith("/exams") ? "text-primary font-bold" : "text-slate-600"
            }`}
          >
            Đề thi thử
          </Link>

          <Link
            href="/pricing"
            className={`transition-colors hover:text-primary ${
              pathname === "/pricing" ? "text-primary font-bold" : "text-slate-600"
            }`}
          >
            Bảng giá
          </Link>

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

        {/* RIGHT: VIP PRO & ROLE-AWARE USER MENU (PHƯƠNG ÁN 3) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap">
          {/* PERSISTENT DESKTOP LANGUAGE SWITCHER */}
          <div className="hidden md:flex items-center rounded-full border border-slate-200 bg-slate-100/90 p-0.5 text-xs shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveLanguage("de")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                activeLanguage === "de"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Chuyển sang Tiếng Đức (CEFR A1-C2)"
            >
              <span>🇩🇪</span>
              <span className="hidden xl:inline">Đức</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveLanguage("zh")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                activeLanguage === "zh"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Chuyển sang Tiếng Trung (HSK / TOCFL)"
            >
              <span>🇨🇳</span>
              <span className="hidden xl:inline">Trung</span>
            </button>
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              {/* AI PERSONAL TUTOR LAUNCHER */}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAITutor(true)}
                className="h-8 border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-2.5 rounded-full shadow-2xs gap-1.5 shrink-0"
                title="Mở Gia Sư AI ChMany"
              >
                <Bot className="h-3.5 w-3.5 text-indigo-600" />
                <span className="hidden xl:inline">Gia Sư AI</span>
              </Button>

              {/* VIP PRO BADGE OR UPGRADE BUTTON */}
              {isProUser ? (
                <Badge className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white font-extrabold text-[10px] px-2.5 py-0.5 gap-1 shadow-xs border border-amber-300 shrink-0">
                  <Crown className="h-3 w-3 fill-amber-200 text-amber-100" />
                  <span>PRO VIP</span>
                </Badge>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setShowUpgradeModal(true)}
                  className="h-8 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white text-xs font-bold px-3 py-1 rounded-full shadow-xs gap-1.5 shrink-0 transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Zap className="h-3.5 w-3.5 fill-amber-200" />
                  <span className="hidden sm:inline">Nâng cấp Pro</span>
                </Button>
              )}

              {/* User Avatar & Compact Role Trigger */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className={`flex items-center gap-2 rounded-full p-1 pl-1.5 pr-2.5 border transition-all duration-200 focus:outline-none hover:shadow-xs cursor-pointer ${
                      isSuperAdmin
                        ? "border-purple-200 bg-purple-50/70 hover:bg-purple-100/70"
                        : isTeacher
                        ? "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70"
                        : "border-slate-200/90 bg-slate-50/90 hover:bg-slate-100"
                    }`}
                  >
                    <Avatar
                      className={`h-7 w-7 text-xs ${
                        isSuperAdmin
                          ? "ring-2 ring-purple-500/40"
                          : isTeacher
                          ? "ring-2 ring-emerald-500/40"
                          : "ring-2 ring-indigo-500/40"
                      }`}
                    >
                      <AvatarFallback
                        className={`font-bold text-xs ${
                          isSuperAdmin
                            ? "bg-purple-700 text-white"
                            : isTeacher
                            ? "bg-emerald-600 text-white"
                            : "bg-primary text-white"
                        }`}
                      >
                        {user.fullName.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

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
                      <Avatar className="h-10 w-10 text-sm shadow-xs">
                        <AvatarFallback
                          className={`font-bold text-sm ${
                            isSuperAdmin
                              ? "bg-purple-700 text-white"
                              : isTeacher
                              ? "bg-emerald-600 text-white"
                              : "bg-primary text-white"
                          }`}
                        >
                          {user.fullName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-bold text-xs text-slate-900 truncate">
                            {user.fullName}
                          </p>
                          {isProUser ? (
                            <Badge className="bg-amber-500 text-white font-black text-[9px] px-1.5 py-0 shrink-0">
                              PRO VIP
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

                    <DropdownMenuItem
                      onClick={() => setShowUpgradeModal(true)}
                      className="flex items-center justify-between px-3 py-2 text-xs text-amber-900 font-bold cursor-pointer bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 rounded-lg my-1 border border-amber-200/60"
                    >
                      <span className="flex items-center gap-2">
                        <Crown className="h-4 w-4 text-amber-600 fill-amber-400" />
                        <span>{isProUser ? "Gói VIP Đang Kích Hoạt" : "Nâng Cấp Gói Pro VIP"}</span>
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 bg-amber-200 text-amber-900 rounded font-black">
                        {isProUser ? "PRO" : "HOT"}
                      </span>
                    </DropdownMenuItem>
                  </div>

                  <DropdownMenuSeparator className="my-1.5" />

                  <DropdownMenuItem
                    onClick={logout}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-semibold cursor-pointer rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Đăng xuất tài khoản</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs font-semibold h-8 px-3 text-slate-700 hover:text-primary"
                >
                  Đăng nhập
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="sm"
                  className="text-xs font-bold h-8 px-3.5 shadow-xs bg-primary hover:bg-primary/90 text-white rounded-lg"
                >
                  Đăng ký
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE COLLAPSIBLE DRAWER */}
      {mobileMenuOpen && (
        <div className="border-b border-border bg-white px-4 py-4 lg:hidden shadow-lg animate-in slide-in-from-top-2 max-h-[85vh] overflow-y-auto">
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
                  pathname.startsWith("/learn") ? "bg-primary/10 text-primary font-bold" : "text-slate-700 hover:bg-slate-50"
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
                  <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
                  <span>Thử thách Phản xạ 60s</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-amber-100 text-amber-800 rounded">
                  HOT
                </span>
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
                  <span>Phòng luyện Shadowing</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-purple-100 text-purple-800 rounded">
                  MỚI
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowAITutor(true);
                }}
                className="flex items-center justify-between py-2 px-3 rounded-lg font-bold text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100 transition-colors w-full text-left"
              >
                <span className="flex items-center gap-2">
                  <Bot className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Gia Sư Cá Nhân AI</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase bg-indigo-200 text-indigo-900 rounded">
                  AI PRO
                </span>
              </button>
              <Link
                href="/gamezone"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between py-2 px-3 rounded-lg font-bold transition-colors ${
                  pathname.startsWith("/gamezone")
                    ? "bg-indigo-100 text-indigo-900"
                    : "text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4 text-indigo-600" />
                  <span>ChMany GameZone</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-black uppercase bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full">
                  MỚI
                </span>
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
              {user?.roles.includes("admin") && (
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 px-3 rounded-lg font-bold text-purple-700 bg-purple-50"
                >
                  Hệ thống Quản trị (CMS)
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <UpgradeModal
        open={showUpgradeModal}
        onOpenChange={setShowUpgradeModal}
        reasonMessage="Chưa có gói trả phí hoặc quyền lợi Pro/VIP nào đang được bán hay kích hoạt."
      />

      <AIPersonalTutorDrawer
        isOpen={showAITutor}
        onClose={() => setShowAITutor(false)}
      />
    </header>
  );
}
