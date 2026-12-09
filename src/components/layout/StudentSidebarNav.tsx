"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Sparkles,
  MessageSquare,
  BrainCircuit,
  Zap,
  Gamepad2,
  Award,
  BarChart3,
  User,
  type LucideIcon,
  ChevronDown,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  BookOpen,
  Compass,
  Sparkles,
  MessageSquare,
  BrainCircuit,
  Zap,
  Gamepad2,
  Award,
  BarChart3,
  User,
};

export const STUDENT_NAV_GROUPS = [
  { title: "HÔM NAY", hrefs: ["/dashboard", "/learning-loop"] },
  { title: "LỘ TRÌNH", hrefs: ["/courses", "/beginner"] },
  { title: "LUYỆN TẬP", hrefs: ["/vocabulary", "/practice", "/roleplay", "/gamezone"] },
  { title: "ĐÁNH GIÁ", hrefs: ["/exams", "/analytics"] },
  { title: "TÀI KHOẢN", hrefs: ["/profile"] },
] as const;

export const ROUTE_ALIASES: Record<string, string[]> = {
  "/courses": ["/lessons", "/learn", "/study-plan"],
  "/vocabulary": ["/tools"],
  "/practice": [
    "/listening",
    "/reading",
    "/writing",
    "/speaking",
    "/grammar",
    "/shadowing",
    "/stories",
    "/speed-quiz",
  ],
  "/exams": ["/exam-attempts", "/exam-history"],
  "/analytics": ["/progress", "/leaderboard"],
};

export function isStudentNavItemActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  const matches = [href, ...(ROUTE_ALIASES[href] ?? [])];
  return matches.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function StudentSidebarNav({ collapsed = false }: { collapsed?: boolean }) {
  const pathname = usePathname() || "/";
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const navByHref = new Map(siteConfig.nav.student.map((item) => [item.href, item]));

  return (
    <nav aria-label="Điều hướng học tập" className="space-y-3">
      {STUDENT_NAV_GROUPS.map((group, groupIndex) => {
        const isOpen = collapsed || !(closedGroups[group.title] ?? false);
        return (
          <section key={group.title} className={cn(groupIndex > 0 && "border-t border-border/70 pt-3")}>
            {!collapsed && (
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setClosedGroups((state) => ({ ...state, [group.title]: isOpen ? true : false }))}
                className="mb-1.5 flex w-full items-center justify-between rounded-xl px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-muted-foreground/80 hover:text-foreground"
              >
                <span>{group.title}</span>
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", !isOpen && "-rotate-90")} />
              </button>
            )}
            {isOpen && (
              <ul className="space-y-0.5">
                {group.hrefs.map((href) => {
                  const item = navByHref.get(href);
                  if (!item) return null;
                  const Icon = ICON_MAP[item.icon] ?? BookOpen;
                  const active = isStudentNavItemActive(pathname, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        title={collapsed ? item.title : undefined}
                        aria-label={collapsed ? item.title : undefined}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex min-h-9 items-center rounded-2xl text-[13px] transition-colors",
                          collapsed ? "justify-center px-2 py-2" : "gap-2.5 px-3 py-2",
                          active
                            ? "bg-accent font-semibold text-primary"
                            : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors",
                            active
                              ? "bg-primary/15 text-primary"
                              : "text-muted-foreground/80 group-hover:text-foreground"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>
                          {item.title}
                        </span>
                        {active && !collapsed && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}
