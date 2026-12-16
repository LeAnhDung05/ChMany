"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  Flame,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { PUBLIC_TRIAL_LESSON_IDS } from "@/lib/auth/public-learning-routes";
import { siteConfig } from "@/config/site";
import { StudentSidebarNav } from "@/components/layout/StudentSidebarNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { GlobalSearchModal } from "@/components/layout/GlobalSearchModal";
import { UserAvatar } from "@/components/shared/UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/stores/auth-store";
import { useThemeStore } from "@/stores/theme-store";
import {
  computeCurrentWeekActiveDays,
  computeLearnerXpLevel,
  useLearnerShellStore,
} from "@/stores/learner-shell-store";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

export function StudentAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/dashboard";
  const router = useRouter();
  const { user, logout, isLoggingOut } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const { mode, toggleMode, hydrateFromStorage } = useThemeStore();
  const shellStats = useLearnerShellStore();
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    await logout();
    router.push("/login");
    router.refresh();
  };

  const isGerman = activeLanguage === "de";
  const canAccessCms = Boolean(
    user?.roles.some((role) =>
      ["admin", "super_admin", "content_editor", "teacher"].includes(role)
    )
  );

  // Hydrate persisted Day / Night theme preference
  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lightweight single-shot hydration of real learner XP, streak & weekly checkmarks
  useEffect(() => {
    if (!user?.id) {
      if (shellStats.loaded) {
        useLearnerShellStore.getState().reset();
      }
      return;
    }

    if (shellStats.loaded && shellStats.userId === user.id) {
      return;
    }

    // Dashboard & Analytics hydrate the shell store themselves from /api/progress/summary
    if (pathname === "/dashboard" || pathname === "/analytics") {
      return;
    }

    let active = true;
    browserLearningClient
      .getLearningSummary()
      .then((summary) => {
        if (!active) return;
        const completedCount = (summary.lessonProgressDetails ?? []).filter(
          (d) => d.isCompleted
        ).length;
        const weeklyActiveDays = computeCurrentWeekActiveDays({
          recentXpTransactions: summary.recentXpTransactions,
          srsHistory: summary.srsHistory,
          currentStreak: summary.streak?.currentStreak ?? 0,
          lastActiveDate: summary.streak?.lastActiveDate ?? null,
        });
        useLearnerShellStore.getState().hydrateStats({
          userId: user.id,
          totalXp: summary.totalXp ?? 0,
          currentStreak: summary.streak?.currentStreak ?? 0,
          completedLessonsCount: completedCount,
          weeklyActiveDays,
          loaded: true,
        });
      })
      .catch(() => {
        // Non-blocking enrichment
      });

    return () => {
      active = false;
    };
  }, [pathname, shellStats.loaded, shellStats.userId, user?.id]);

  const xpInfo = computeLearnerXpLevel(shellStats.totalXp);
  const displayName = user?.fullName?.trim() || "Học viên";
  const todayDow = (new Date().getDay() + 6) % 7;

  if (
    !user &&
    pathname.startsWith("/lessons/") &&
    PUBLIC_TRIAL_LESSON_IDS.has(pathname.split("/")[2])
  ) {
    return (
      <div className="chmany-warm-workspace chmany-cloud-backdrop min-h-screen bg-background text-foreground">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 text-sm font-semibold text-primary">
          <Link href="/" className="hover:underline">
            ← Trang chủ
          </Link>
          <Link href="/courses" className="hover:underline">
            Xem các khóa học
          </Link>
        </div>
        <main className="px-3 sm:px-6 pb-10">{children}</main>
      </div>
    );
  }

  return (
    <div className="chmany-warm-workspace chmany-cloud-backdrop min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1560px] gap-4 px-2.5 py-2.5 sm:px-4 sm:py-4 lg:gap-5 lg:px-5 lg:py-4">
        {/* LEFT FLOATING WHITE BENTO SIDEBAR (Desktop lg+) */}
        <aside
          className={cn(
            "sticky top-4 hidden h-[calc(100vh-2rem)] shrink-0 flex-col overflow-hidden rounded-[26px] border border-border/90 bg-card chmany-soft-shadow transition-[width] duration-200 lg:flex",
            collapsed ? "w-[78px]" : "w-[244px]"
          )}
        >
          {/* Brand Logo Header */}
          <div
            className={cn(
              "flex items-center px-4 pt-5 pb-4",
              collapsed && "justify-center px-2"
            )}
          >
            <Link
              href="/dashboard"
              aria-label={`${siteConfig.name} – Trang chủ`}
              className="flex flex-col gap-1 min-w-0 group"
            >
              {collapsed ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={siteConfig.logoIcon || "/images/logo-icon.png"}
                  alt={siteConfig.name}
                  className="h-9 w-9 shrink-0 rounded-xl object-contain transition-transform group-hover:scale-105"
                />
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={siteConfig.logo || "/images/logo.png"}
                    alt={siteConfig.name}
                    className="h-8 w-auto self-start object-contain transition-opacity group-hover:opacity-90 dark:hidden"
                  />
                  <span className="hidden dark:flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={siteConfig.logoIcon || "/images/logo-icon.png"}
                      alt=""
                      aria-hidden="true"
                      className="h-8 w-8 shrink-0 rounded-xl object-contain"
                    />
                    <span className="text-[19px] font-extrabold leading-tight tracking-tight text-foreground truncate">
                      {siteConfig.name}
                    </span>
                  </span>
                  <p className="text-[11px] font-medium text-muted-foreground truncate">
                    {isGerman ? "Học tiếng Đức thực chiến" : "Học tiếng Trung thực chiến"}
                  </p>
                </>
              )}
            </Link>
          </div>

          {/* Primary Navigation Items */}
          <div className={cn("flex-1 overflow-y-auto", collapsed ? "px-2" : "px-3")}>
            <StudentSidebarNav collapsed={collapsed} activeLanguage={activeLanguage} />

            {/* Chuỗi học tập (Learning Streak Widget) */}
            {!collapsed && (
              <div className="mt-5 rounded-[20px] border border-border/80 bg-muted/65 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Flame
                    className="h-4 w-4 text-orange-500 fill-orange-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Chuỗi học tập</span>
                </div>
                <p className="mt-1 text-[13px] font-extrabold text-foreground tabular-nums">
                  {shellStats.currentStreak > 0 ? (
                    <>
                      <span>{shellStats.currentStreak} ngày liên tiếp</span>{" "}
                      <span aria-hidden="true">🔥</span>
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-muted-foreground">
                      Bắt đầu chuỗi học hôm nay
                    </span>
                  )}
                </p>

                <div
                  className="mt-3 grid grid-cols-7 gap-1"
                  aria-label="Chuỗi hoạt động trong tuần"
                >
                  {WEEKDAY_LABELS.map((label, idx) => {
                    const active = Boolean(shellStats.weeklyActiveDays[idx]);
                    const isToday = idx === todayDow;
                    return (
                      <div key={label} className="flex flex-col items-center gap-1">
                        <span
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-full text-[10px] transition-colors",
                            active
                              ? "chmany-violet-gradient text-white shadow-[0_3px_8px_-2px_rgba(120,72,251,0.45)]"
                              : isToday
                                ? "border-2 border-primary bg-card text-primary"
                                : "border border-border bg-card/80 text-muted-foreground/40"
                          )}
                          aria-label={`${label}: ${active ? "Đã học" : "Chưa học"}`}
                        >
                          {active ? (
                            <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                          ) : (
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                isToday ? "bg-primary" : "bg-border"
                              )}
                            />
                          )}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] font-semibold",
                            isToday ? "text-primary font-bold" : "text-muted-foreground"
                          )}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Scenic Illustration + Compact XP Footer */}
          {!collapsed ? (
            <div className="relative mt-auto h-[132px] w-full shrink-0 overflow-hidden">
              <Image
                src={isGerman ? "/images/ui/hero-de-berlin.jpg" : "/images/ui/hero-zh-pavilion.jpg"}
                alt=""
                fill
                sizes="244px"
                className="object-cover object-right-bottom opacity-90 dark:opacity-45 select-none pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-card via-card/65 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-end p-3">
                <div className="glassmorphism flex items-center justify-between rounded-2xl border border-white/60 dark:border-border px-3 py-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-primary tabular-nums">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>LEVEL {xpInfo.level}</span>
                  </span>
                  <span className="font-bold text-foreground tabular-nums">
                    {shellStats.totalXp.toLocaleString("vi-VN")} XP
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 border-t border-border/70 p-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-[11px] font-extrabold text-primary tabular-nums">
                L{xpInfo.level}
              </span>
              {user && (
                <button
                  type="button"
                  data-testid="sidebar-logout-btn"
                  title="Đăng xuất tài khoản"
                  aria-label="Đăng xuất tài khoản"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </aside>

        {/* RIGHT WORKSPACE COLUMN: Floating Search & Utility Header + Main Canvas */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* TOP HEADER BAR */}
          <header className="sticky top-2.5 sm:top-4 z-40 rounded-[22px] border border-border/90 bg-card/90 px-2.5 py-2 sm:px-4 sm:py-2.5 chmany-soft-shadow backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              {/* Left: Mobile Brand + Desktop Collapse + Global Search Pill */}
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
                <Link
                  href="/dashboard"
                  className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden"
                  aria-label={`${siteConfig.name} – Trang chủ`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={siteConfig.logo || "/images/logo.png"}
                    alt={siteConfig.name}
                    className="h-7 w-auto object-contain dark:hidden"
                  />
                  <span className="hidden dark:inline-flex items-center gap-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={siteConfig.logoIcon || "/images/logo-icon.png"}
                      alt=""
                      aria-hidden="true"
                      className="h-7 w-7 shrink-0 rounded-lg object-contain"
                    />
                    <span className="hidden min-[360px]:inline text-[15px] sm:text-base font-extrabold tracking-tight text-foreground">
                      {siteConfig.name}
                    </span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setCollapsed((value) => !value)}
                  aria-label={
                    collapsed ? "Mở thanh điều hướng" : "Thu gọn thanh điều hướng"
                  }
                  aria-pressed={collapsed}
                  className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-muted/60 text-muted-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:inline-flex"
                >
                  {collapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </button>

                {/* Desktop & Tablet Global Search Input Trigger */}
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Tìm bài học, từ vựng, ngữ pháp"
                  className="hidden sm:flex h-10 min-w-0 flex-1 max-w-md overflow-hidden items-center justify-between gap-2.5 rounded-2xl border border-border/85 bg-muted/55 px-3.5 text-left text-xs sm:text-[13px] text-muted-foreground transition-all hover:border-primary/35 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                >
                  <span className="flex min-w-0 items-center gap-2 truncate">
                    <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="truncate">Tìm bài học, từ vựng, ngữ pháp...</span>
                  </span>
                  <kbd className="hidden lg:inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-card px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground shadow-2xs">
                    ⌘ K
                  </kbd>
                </button>
              </div>

              {/* Right: Mobile Search + Language Switcher + Theme Toggle + Notifications + User Menu */}
              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Mở tìm kiếm"
                  className="sm:hidden inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-muted/50 text-muted-foreground hover:bg-accent hover:text-primary"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>

                {/* Segmented Language Switcher on Desktop (lg+) */}
                <div
                  role="group"
                  aria-label="Chuyển ngôn ngữ đang học"
                  className="hidden lg:inline-flex items-center rounded-full border border-border/90 bg-muted/65 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={!isGerman}
                    onClick={() => setActiveLanguage("zh")}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold transition-all",
                      !isGerman
                        ? "bg-card text-primary font-bold shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    🇨🇳 Tiếng Trung
                  </button>
                  <button
                    type="button"
                    aria-pressed={isGerman}
                    onClick={() => setActiveLanguage("de")}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold transition-all",
                      isGerman
                        ? "bg-card text-primary font-bold shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    🇩🇪 Tiếng Đức
                  </button>
                </div>

                {/* Compact Select for mobile & tablet (< lg) */}
                <label className="sr-only" htmlFor="student-language">
                  Ngôn ngữ đang học
                </label>
                <select
                  id="student-language"
                  value={activeLanguage}
                  onChange={(event) =>
                    setActiveLanguage(event.target.value as "de" | "zh")
                  }
                  className="lg:hidden h-8 sm:h-9 rounded-full border border-border bg-card px-2 sm:px-2.5 text-[11px] sm:text-xs font-bold text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="zh">🇨🇳 中文</option>
                  <option value="de">🇩🇪 DE</option>
                </select>

                {/* Day / Night Theme Toggle */}
                <button
                  type="button"
                  data-testid="theme-mode-toggle"
                  onClick={toggleMode}
                  aria-label={
                    mode === "dark"
                      ? "Chuyển sang giao diện sáng"
                      : "Chuyển sang chế độ ban đêm"
                  }
                  aria-pressed={mode === "dark"}
                  className="inline-flex h-8 w-8 sm:h-9 sm:w-9 xl:w-auto xl:px-3 items-center justify-center gap-1.5 rounded-full border border-border/90 bg-card text-xs font-semibold text-foreground transition-colors hover:bg-accent hover:text-primary"
                >
                  {mode === "dark" ? (
                    <>
                      <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400" aria-hidden="true" />
                      <span className="hidden xl:inline">Sáng</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" aria-hidden="true" />
                      <span className="hidden xl:inline">Tối</span>
                    </>
                  )}
                </button>

                {/* Notification Bell Popover */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="Thông báo ôn tập và hoạt động"
                      className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-border/90 bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                    >
                      <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      {shellStats.dueSrsCount > 0 && (
                        <span
                          className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-card"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-72 rounded-2xl border border-border bg-card p-3 shadow-xl"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-border/70">
                      <span className="text-xs font-bold text-foreground">
                        Nhắc nhở học tập
                      </span>
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary">
                        {isGerman ? "Tiếng Đức" : "Tiếng Trung"}
                      </span>
                    </div>
                    <div className="py-2 space-y-2 text-xs">
                      <Link
                        href={`/vocabulary?lang=${activeLanguage}`}
                        className="flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-accent/70"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                          <Sparkles className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="font-bold text-foreground">
                            {shellStats.dueSrsCount > 0
                              ? `${shellStats.dueSrsCount} thẻ từ vựng đến hạn ôn`
                              : "Kho từ vựng SRS đã sẵn sàng"}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Ôn tập ngắt quãng để ghi nhớ lâu dài
                          </p>
                        </div>
                      </Link>
                      <Link
                        href={`/learning-loop?lang=${activeLanguage}`}
                        className="flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-accent/70"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300">
                          <BookOpen className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="font-bold text-foreground">
                            Phiên học 5 bước hôm nay
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Duy trì chuỗi học {shellStats.currentStreak} ngày liên tiếp
                          </p>
                        </div>
                      </Link>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* User Avatar + Dropdown Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="Tài khoản và cài đặt"
                      className="flex items-center gap-1.5 rounded-full border border-border/90 bg-card p-0.5 sm:pr-2 transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                    >
                      <UserAvatar
                        fullName={user?.fullName}
                        email={user?.email}
                        avatarUrl={user?.avatarUrl}
                        className="h-7 w-7 sm:h-8 sm:w-8 ring-2 ring-primary/15"
                      />
                      <ChevronDown
                        className="hidden sm:block h-3.5 w-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-64 rounded-2xl border border-border bg-card p-2 shadow-xl"
                  >
                    <div className="rounded-xl bg-muted/65 p-3 mb-1.5">
                      <p className="truncate text-xs font-extrabold text-foreground">
                        {displayName}
                      </p>
                      {user?.email && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {user.email}
                        </p>
                      )}
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground tabular-nums">
                          <span className="text-primary">LEVEL {xpInfo.level}</span>
                          <span>
                            {shellStats.totalXp.toLocaleString("vi-VN")} XP
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/80">
                          <div
                            className="chmany-progress-gradient h-full rounded-full"
                            style={{ width: `${Math.max(5, xpInfo.progressPercent)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <DropdownMenuItem asChild>
                      <Link
                        href="/profile"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <User className="h-3.5 w-3.5 text-primary" />
                        <span>Hồ sơ &amp; Cài đặt học tập</span>
                      </Link>
                    </DropdownMenuItem>

                    {canAccessCms && (
                      <DropdownMenuItem asChild>
                        <Link
                          href="/admin/dashboard"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-primary cursor-pointer"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>Cổng Quản trị CMS</span>
                        </Link>
                      </DropdownMenuItem>
                    )}

                    {user && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          data-testid="student-logout-btn"
                          disabled={isLoggingOut}
                          onSelect={(e) => {
                            e.preventDefault();
                            void handleLogout();
                          }}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 focus:bg-rose-50 focus:text-rose-700 dark:text-rose-400 dark:focus:bg-rose-950/40 cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>
                            {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất tài khoản"}
                          </span>
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          {/* MAIN WORKSPACE CONTENT */}
          <main className="min-w-0 flex-1 pb-24 lg:pb-6">
            <div className="mx-auto w-full max-w-[1320px]">{children}</div>
          </main>
        </div>
      </div>

      <MobileBottomNav />
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        activeLanguage={activeLanguage}
      />
    </div>
  );
}
