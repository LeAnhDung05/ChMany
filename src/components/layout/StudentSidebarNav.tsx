"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Home,
  BookOpen,
  CheckCircle2,
  BrainCircuit,
  MessageSquareText,
  Gamepad2,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

export interface StudentNavGroup {
  readonly title: string;
  readonly icon: LucideIcon;
  readonly hrefs: readonly string[];
}

export const STUDENT_NAV_GROUPS: readonly StudentNavGroup[] = [
  { title: "Trang chủ", icon: Home, hrefs: ["/dashboard"] },
  { title: "Học tập", icon: BookOpen, hrefs: ["/courses", "/beginner", "/learning-loop"] },
  { title: "Luyện tập", icon: CheckCircle2, hrefs: ["/practice", "/exams"] },
  { title: "Ôn tập (Spaced)", icon: BrainCircuit, hrefs: ["/vocabulary"] },
  { title: "Kho tri thức", icon: MessageSquareText, hrefs: ["/tools"] },
  { title: "Thực chiến", icon: Gamepad2, hrefs: ["/roleplay", "/gamezone"] },
  { title: "Theo dõi tiến độ", icon: BarChart3, hrefs: ["/analytics", "/profile"] },
] as const;

export const MOBILE_NAV_GROUPS: readonly StudentNavGroup[] = [
  { title: "Trang chủ", icon: Home, hrefs: ["/dashboard", "/learning-loop"] },
  { title: "Học tập", icon: BookOpen, hrefs: ["/courses", "/beginner"] },
  { title: "Luyện tập", icon: CheckCircle2, hrefs: ["/practice", "/vocabulary", "/roleplay", "/gamezone", "/exams", "/tools"] },
  { title: "Tiến độ", icon: BarChart3, hrefs: ["/analytics", "/profile"] },
] as const;

export const ROUTE_ALIASES: Record<string, string[]> = {
  "/courses": ["/lessons", "/learn", "/study-plan"],
  "/tools": ["/grammar"],
  "/vocabulary": [],
  "/practice": [
    "/listening",
    "/reading",
    "/writing",
    "/speaking",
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

export function StudentSidebarNav({
  collapsed = false,
  activeLanguage,
}: {
  collapsed?: boolean;
  activeLanguage?: "de" | "zh";
}) {
  const pathname = usePathname() || "/";

  const withLang = (href: string) => {
    if (!activeLanguage || href === "/dashboard" || href === "/profile") return href;
    return `${href}?lang=${activeLanguage}`;
  };

  return (
    <nav aria-label="Điều hướng học tập" className="space-y-1">
      {STUDENT_NAV_GROUPS.map(({ title, icon: Icon, hrefs }) => {
        const active = hrefs.some((href) => isStudentNavItemActive(pathname, href));
        const primaryHref = withLang(hrefs[0]);

        return (
          <Link
            key={title}
            href={primaryHref}
            title={title}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex min-h-11 items-center gap-3 rounded-2xl text-[13.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              collapsed ? "justify-center px-2" : "px-3.5",
              active
                ? "bg-accent text-accent-foreground font-bold shadow-[inset_0_0_0_1px_rgba(120,72,251,0.12)]"
                : "font-medium text-muted-foreground hover:bg-muted/80 hover:text-foreground"
            )}
          >
            <Icon
              className={cn(
                "h-[18px] w-[18px] shrink-0 transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground/85 group-hover:text-foreground"
              )}
              aria-hidden="true"
            />
            <span className={cn("truncate", collapsed && "sr-only")}>{title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
