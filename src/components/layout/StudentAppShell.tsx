"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Flame,
  LogOut,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
} from "lucide-react";
import { PUBLIC_TRIAL_LESSON_IDS } from "@/lib/auth/public-learning-routes";
import { siteConfig } from "@/config/site";
import { StudentSidebarNav } from "@/components/layout/StudentSidebarNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { useAuthStore } from "@/stores/auth-store";
import { useThemeStore } from "@/stores/theme-store";
import {
  computeLearnerXpLevel,
  useLearnerShellStore,
} from "@/stores/learner-shell-store";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { cn } from "@/lib/utils";

export function StudentAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/dashboard";
  const router = useRouter();
  const { user, logout, isLoggingOut } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const { mode, toggleMode, hydrateFromStorage } = useThemeStore();
  const shellStats = useLearnerShellStore();
  const [collapsed, setCollapsed] = useState(false);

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

  // Lightweight single-shot hydration of real learner XP & streak for non-dashboard pages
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
        useLearnerShellStore.getState().hydrateStats({
          userId: user.id,
          totalXp: summary.totalXp ?? 0,
          currentStreak: summary.streak?.currentStreak ?? 0,
          completedLessonsCount: completedCount,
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

  const pageMeta =
    pathname === "/dashboard"
      ? { title: "Bàn học của bạn", tag: "TRANG CHỦ" }
      : pathname.startsWith("/learning-loop")
        ? { title: "Học hôm nay", tag: "THỰC CHIẾN 15P" }
        : pathname.startsWith("/roleplay")
          ? { title: "Thực chiến tình huống AI", tag: "AI ROLEPLAY" }
          : pathname.startsWith("/courses") ||
              pathname.startsWith("/lessons") ||
              pathname.startsWith("/beginner") ||
              pathname.startsWith("/learn")
            ? { title: "Khóa học & Bài học", tag: "KHÓA HỌC" }
            : pathname.startsWith("/vocabulary") || pathname.startsWith("/tools")
              ? { title: "Từ vựng & Tra cứu", tag: "SRS SM-2" }
              : pathname.startsWith("/practice") ||
                  pathname.startsWith("/listening") ||
                  pathname.startsWith("/speaking") ||
                  pathname.startsWith("/reading") ||
                  pathname.startsWith("/writing") ||
                  pathname.startsWith("/stories") ||
                  pathname.startsWith("/shadowing") ||
                  pathname.startsWith("/speed-quiz")
                ? { title: "Trung tâm Luyện kỹ năng", tag: "LUYỆN TẬP" }
                : pathname.startsWith("/exams") ||
                    pathname.startsWith("/exam-history") ||
                    pathname.startsWith("/exam-attempts")
                  ? { title: "Trung tâm thi thử", tag: "THI THỬ" }
                  : pathname.startsWith("/analytics") ||
                      pathname.startsWith("/progress") ||
                      pathname.startsWith("/study-plan") ||
                      pathname.startsWith("/leaderboard")
                    ? { title: "Tiến độ & Kế hoạch", tag: "TIẾN ĐỘ" }
                    : { title: "Không gian học tập", tag: "CHMANY" };

  if (!user && pathname.startsWith("/lessons/") && PUBLIC_TRIAL_LESSON_IDS.has(pathname.split("/")[2])) {
    return (
      <div className="chmany-warm-workspace min-h-screen bg-background text-foreground">
        <div className="mx-auto flex max-w-2xl justify-between px-4 py-4 text-sm font-semibold text-primary">
          <Link href="/">← Trang chủ</Link><Link href="/courses">Xem các khóa học</Link>
        </div>
        <main className="px-3 sm:px-6">{children}</main>
      </div>
    );
  }

  return (
    <div className="chmany-warm-workspace min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1680px] gap-4 p-2.5 sm:p-3.5 lg:p-4">
        {/* LEFT FLOATING BENTO SIDEBAR RAIL (Desktop lg+) */}
        <aside
          className={cn(
            "sticky top-4 hidden h-[calc(100vh-2rem)] shrink-0 flex-col gap-3 self-start transition-[width] duration-200 lg:flex",
            collapsed ? "w-[74px]" : "w-[248px]"
          )}
        >
          {/* Bento Card 1: Brand + Mini Profile + XP Level Bar */}
          {collapsed ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(31,29,26,0.035)]">
              <Link
                href="/dashboard"
                aria-label={`${siteConfig.name} – Bàn học`}
                className="flex h-10 w-10 items-center justify-center rounded-2xl transition-transform hover:scale-105"
              >
                <Image
                  src={siteConfig.logoIcon}
                  alt=""
                  width={36}
                  height={36}
                  priority
                  className="h-9 w-9 rounded-xl object-contain"
                />
              </Link>
              <Link href="/profile" aria-label="Hồ sơ học viên">
                <UserAvatar
                  fullName={user?.fullName}
                  email={user?.email}
                  avatarUrl={user?.avatarUrl}
                  className="h-9 w-9 ring-2 ring-border"
                />
              </Link>
            </div>
          ) : (
            <div className="rounded-3xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(31,29,26,0.035)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 min-w-0"
                  aria-label={`${siteConfig.name} – Bàn học`}
                >
                  <Image
                    src={siteConfig.logoIcon}
                    alt=""
                    width={28}
                    height={28}
                    priority
                    className="h-7 w-7 rounded-lg object-contain shrink-0"
                  />
                  <span className="text-sm font-extrabold tracking-tight text-foreground truncate">
                    {siteConfig.name}
                  </span>
                </Link>
                <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {isGerman ? "DE" : "ZH"}
                </span>
              </div>

              <Link
                href="/profile"
                className="flex items-center gap-3 rounded-2xl p-1 -mx-1 transition-colors hover:bg-muted/70"
                aria-label="Mở hồ sơ và cài đặt"
              >
                <UserAvatar
                  fullName={user?.fullName}
                  email={user?.email}
                  avatarUrl={user?.avatarUrl}
                  className="h-10 w-10 shrink-0 ring-2 ring-border"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-foreground">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {isGerman ? "Tiếng Đức · CEFR" : "Tiếng Trung · HSK/TOCFL"}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B85D38] dark:text-[#E59872] tabular-nums">
                    <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{shellStats.totalXp.toLocaleString("vi-VN")} XP</span>
                  </p>
                </div>
              </Link>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground tabular-nums">
                  <span>LEVEL {xpInfo.level}</span>
                  <span>
                    {xpInfo.xpIntoLevel}/{xpInfo.xpPerLevel}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="warm-progress-gradient h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(4, xpInfo.progressPercent)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bento Card 2: Streak | Level | Lessons Trio */}
          {!collapsed && (
            <div className="grid grid-cols-3 items-center rounded-3xl border border-border bg-card px-3 py-2.5 text-center shadow-[0_1px_2px_rgba(31,29,26,0.035)]">
              <div className="flex flex-col items-center">
                <span className="inline-flex items-center gap-0.5 text-sm font-extrabold text-[#B85D38] dark:text-[#E59872] tabular-nums">
                  <Flame className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  {shellStats.currentStreak}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                  Streak
                </span>
              </div>

              <div className="flex flex-col items-center border-x border-border/70 px-1">
                <span className="flex h-8 w-8 flex-col items-center justify-center rounded-full border border-border bg-muted text-foreground">
                  <span className="text-[8px] font-bold leading-none text-muted-foreground">
                    LVL
                  </span>
                  <span className="text-xs font-extrabold leading-tight tabular-nums">
                    {xpInfo.level}
                  </span>
                </span>
              </div>

              <div className="flex flex-col items-center">
                <span className="inline-flex items-center gap-0.5 text-sm font-extrabold text-[#6D5CAE] dark:text-[#A598DE] tabular-nums">
                  {shellStats.completedLessonsCount}
                  <Trophy className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                  Bài xong
                </span>
              </div>
            </div>
          )}

          {/* Bento Card 3: Floating Navigation Menu */}
          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto rounded-3xl border border-border bg-card shadow-[0_1px_2px_rgba(31,29,26,0.035)]",
              collapsed ? "p-2" : "p-3"
            )}
          >
            <StudentSidebarNav collapsed={collapsed} />
          </div>

          {/* Bento Card 4: Calm Guide Mode Footer Card + Logout */}
          {!collapsed ? (
            <div className="rounded-3xl border border-border bg-card p-3.5 shadow-[0_1px_2px_rgba(31,29,26,0.035)] space-y-2.5">
              <div className="space-y-1.5">
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  THỰC CHIẾN MỖI NGÀY
                </span>
                <p className="text-xs font-bold leading-snug text-foreground">
                  Học ngắn, bật câu ngay — 3 phút giao tiếp hơn 30 phút chỉ đọc.
                </p>
                <Link
                  href={`/roleplay?lang=${activeLanguage}`}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary hover:underline"
                >
                  <span>Vào hội thoại AI 3 phút</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              {user && (
                <div className="pt-2 border-t border-border/70">
                  <button
                    type="button"
                    data-testid="sidebar-logout-btn"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-2 rounded-2xl px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất tài khoản"}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            user && (
              <div className="flex justify-center rounded-3xl border border-border bg-card p-2 shadow-[0_1px_2px_rgba(31,29,26,0.035)]">
                <button
                  type="button"
                  title="Đăng xuất tài khoản"
                  aria-label="Đăng xuất tài khoản"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="flex h-9 w-9 items-center justify-center rounded-2xl text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )
          )}
        </aside>

        {/* RIGHT MAIN COLUMN: Floating Topbar + Main Canvas */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* FLOATING TOP BENTO HEADER */}
          <header className="sticky top-2.5 sm:top-3.5 lg:top-4 z-40 rounded-3xl border border-border bg-card/95 px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-[0_2px_10px_rgba(31,29,26,0.04)] backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Left: Collapse toggle + Mobile logo + Level badge + Page Title */}
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <Link
                  href="/dashboard"
                  className="flex shrink-0 items-center gap-2 lg:hidden"
                  aria-label={`${siteConfig.name} – Bàn học`}
                >
                  <Image
                    src={siteConfig.logoIcon}
                    alt=""
                    width={32}
                    height={32}
                    priority
                    className="h-8 w-8 rounded-xl object-contain"
                  />
                  <span className="hidden text-base font-extrabold tracking-tight text-foreground sm:inline">
                    {siteConfig.name}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setCollapsed((value) => !value)}
                  aria-label={
                    collapsed ? "Mở thanh điều hướng" : "Thu gọn thanh điều hướng"
                  }
                  aria-pressed={collapsed}
                  className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:inline-flex"
                >
                  {collapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </button>

                <div className="hidden h-10 w-10 shrink-0 flex-col items-center justify-center rounded-full border border-border bg-muted sm:flex">
                  <span className="text-[8px] font-bold uppercase leading-none text-muted-foreground">
                    LVL
                  </span>
                  <span className="text-xs font-extrabold leading-tight text-foreground tabular-nums">
                    {xpInfo.level}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="hidden items-center gap-1.5 sm:flex">
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                      LV. {xpInfo.level}
                    </span>
                    <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                      {isGerman ? "DE · TIẾNG ĐỨC" : "ZH · TIẾNG TRUNG"}
                    </span>
                    <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                      {pageMeta.tag}
                    </span>
                  </div>
                  <h1 className="truncate text-sm sm:text-base font-extrabold tracking-tight text-foreground mt-0.5">
                    {pageMeta.title}
                  </h1>
                </div>
              </div>

              {/* Right: XP bar (xl) + Quick win + Night toggle + Language + Profile */}
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {/* Compact XP Progress Pill on Wide Desktop */}
                {user && (
                  <div className="hidden xl:flex flex-col justify-center rounded-2xl border border-border bg-muted/50 px-3 py-1.5 w-44">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground tabular-nums">
                      <span>XP tới Level {xpInfo.level + 1}</span>
                      <span className="font-bold text-[#B85D38] dark:text-[#E59872]">
                        {xpInfo.xpIntoLevel}/{xpInfo.xpPerLevel}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border/80">
                      <div
                        className="warm-progress-gradient h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(4, xpInfo.progressPercent)}%` }}
                      />
                    </div>
                  </div>
                )}

                <Link
                  href={`/roleplay?lang=${activeLanguage}`}
                  className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/25 bg-accent/80 px-3 text-xs font-bold text-primary transition-colors hover:bg-accent"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Thực chiến AI</span>
                </Link>

                <button
                  type="button"
                  data-testid="theme-mode-toggle"
                  onClick={toggleMode}
                  aria-label={mode === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang chế độ ban đêm"}
                  aria-pressed={mode === "dark"}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 sm:px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  {mode === "dark" ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[#E59872]" aria-hidden="true" />
                      <span className="hidden sm:inline">Day</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      <span className="hidden sm:inline">Night</span>
                    </>
                  )}
                </button>

                <label className="sr-only" htmlFor="student-language">
                  Ngôn ngữ đang học
                </label>
                <select
                  id="student-language"
                  value={activeLanguage}
                  onChange={(event) =>
                    setActiveLanguage(event.target.value as "de" | "zh")
                  }
                  className="h-9 max-w-[116px] sm:max-w-none rounded-full border border-border bg-card px-2.5 sm:px-3 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="de">🇩🇪 Deutsch</option>
                  <option value="zh">🇨🇳 中文</option>
                </select>

                {canAccessCms && (
                  <Link
                    href="/admin/dashboard"
                    title="Cổng Quản trị CMS"
                    aria-label="Cổng Quản trị CMS"
                    className="hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-[#6D5CAE] hover:bg-muted sm:inline-flex"
                  >
                    <ShieldCheck className="h-4 w-4" />
                  </Link>
                )}

                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-full border border-border bg-card p-0.5 pr-1 sm:pr-2.5 hover:bg-muted transition-colors"
                  aria-label="Mở hồ sơ và cài đặt"
                >
                  <UserAvatar
                    fullName={user?.fullName}
                    email={user?.email}
                    avatarUrl={user?.avatarUrl}
                    className="h-8 w-8"
                  />
                  <span className="hidden max-w-28 truncate text-xs font-semibold text-foreground 2xl:block">
                    {displayName}
                  </span>
                </Link>

                {user && (
                  <button
                    type="button"
                    data-testid="student-logout-btn"
                    title="Đăng xuất tài khoản"
                    aria-label="Đăng xuất tài khoản"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 sm:px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {isLoggingOut ? "Đang thoát..." : "Đăng xuất"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* MAIN WORKSPACE CONTENT */}
          <main className="min-w-0 flex-1 pb-24 lg:pb-6">
            <div className="mx-auto w-full max-w-[1440px]">{children}</div>
          </main>
        </div>
      </div>

      <MobileBottomNav />
    </div>
  );
}
