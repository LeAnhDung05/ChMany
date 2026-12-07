"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, GraduationCap, BookOpen, Sparkles, FileText, Headphones,
  BookMarked, PenTool, Mic, Award, History, BarChart3, Flame, User, Zap,
  Volume2, Compass, ListChecks, Wrench, Target, Trophy, type LucideIcon,
  ChevronDown
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard, GraduationCap, BookOpen, Sparkles, FileText, Headphones,
  BookMarked, PenTool, Mic, Award, History, BarChart3, Flame, User, Zap,
  Volume2, Compass, ListChecks, Wrench, Target, Trophy,
};

export const STUDENT_NAV_GROUPS = [
  { title: "HỌC TẬP", hrefs: ["/dashboard", "/learn", "/courses", "/learning-loop", "/beginner"] },
  { title: "LUYỆN TẬP", hrefs: ["/vocabulary", "/practice", "/listening", "/reading", "/writing", "/speaking", "/grammar", "/shadowing", "/stories", "/tools", "/speed-quiz"] },
  { title: "ĐÁNH GIÁ & PHÁT TRIỂN", hrefs: ["/exams", "/exam-history", "/analytics", "/progress", "/study-plan", "/leaderboard"] },
  { title: "TÀI KHOẢN", hrefs: ["/profile"] },
] as const;

const ROUTE_ALIASES: Record<string, string[]> = {
  "/courses": ["/lessons"],
  "/exams": ["/exam-attempts"],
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
        const containsActive = group.hrefs.some((href) => isStudentNavItemActive(pathname, href));
        const isOpen = collapsed || !(closedGroups[group.title] ?? false) || containsActive;
        return (
          <section key={group.title} className={cn(groupIndex > 0 && "border-t border-slate-100 pt-3")}>
            {!collapsed && (
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setClosedGroups((state) => ({ ...state, [group.title]: isOpen ? true : false }))}
                className="mb-2 flex w-full items-center justify-between rounded-lg px-3 py-1 text-[10px] font-bold tracking-[0.13em] text-slate-400 hover:text-slate-700"
              >
                <span>{group.title}</span>
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", !isOpen && "-rotate-90")} />
              </button>
            )}
            {isOpen && (
              <ul className="space-y-1">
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
                          "group flex min-h-10 items-center rounded-xl text-sm transition-colors",
                          collapsed ? "justify-center px-2" : "gap-3 px-3 py-2",
                          active
                            ? "bg-primary/10 font-semibold text-primary ring-1 ring-primary/10"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                        )}
                      >
                        <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-slate-400 group-hover:text-slate-600")} />
                        <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{item.title}</span>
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