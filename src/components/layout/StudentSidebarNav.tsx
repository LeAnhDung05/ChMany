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
  { title: "Hôm nay", icon: LayoutDashboard, hrefs: ["/dashboard", "/learning-loop"] },
  { title: "Lộ trình", icon: BookOpen, hrefs: ["/courses", "/beginner"] },
  { title: "Luyện tập", icon: BrainCircuit, hrefs: ["/practice", "/vocabulary", "/roleplay", "/gamezone", "/exams"] },
  { title: "Cá nhân", icon: User, hrefs: ["/profile", "/analytics"] },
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
  const [open, setOpen] = useState<string>();
  const nav = siteConfig.nav.student;

  return (
    <nav aria-label="Điều hướng học tập" className="space-y-2">
      {STUDENT_NAV_GROUPS.map(({ title, icon: Icon, hrefs }) => {
        const active = hrefs.some(href => isStudentNavItemActive(pathname, href));
        const expanded = open === title && !collapsed;
        return (
          <div key={title}>
            <div className={cn("flex items-center rounded-2xl", active ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted")}>
              <Link href={hrefs[0]} title={title} aria-current={active ? "location" : undefined}
                className={cn("flex min-h-12 flex-1 items-center gap-3 text-sm font-semibold", collapsed ? "justify-center" : "px-3")}>
                <Icon size={18}/><span className={collapsed ? "sr-only" : ""}>{title}</span>
              </Link>
              {!collapsed && <button type="button" aria-label={"Mục khác trong " + title} aria-expanded={expanded}
                onClick={() => setOpen(expanded ? undefined : title)} className="rounded-xl p-3 hover:bg-muted">
                <ChevronDown className={cn("h-4 w-4", expanded && "rotate-180")}/>
              </button>}
            </div>
            {expanded && hrefs.slice(1).map(href => {
              const item = nav.find(n => n.href === href);
              if (!item) return null;
              const ItemIcon = ICON_MAP[item.icon] ?? BookOpen;
              return <Link href={href} key={href} aria-current={isStudentNavItemActive(pathname, href) ? "page" : undefined}
                className="ml-4 flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm hover:bg-muted aria-[current=page]:text-primary">
                <ItemIcon size={15}/>{item.title}</Link>;
            })}
          </div>
        );
      })}
    </nav>
  );
}
