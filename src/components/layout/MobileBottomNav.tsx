"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  MessageSquare,
  Sparkles,
  Award,
} from "lucide-react";

const MOBILE_NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Hôm nay",
    icon: LayoutDashboard,
    matchPrefix: ["/dashboard", "/profile"],
  },
  {
    href: "/learning-loop",
    label: "Học ngay",
    icon: Sparkles,
    matchPrefix: ["/learning-loop", "/beginner"],
  },
  {
    href: "/courses",
    label: "Khóa học",
    icon: GraduationCap,
    matchPrefix: ["/courses", "/lessons", "/learn", "/study-plan"],
  },
  {
    href: "/vocabulary",
    label: "Từ vựng",
    icon: MessageSquare,
    matchPrefix: ["/vocabulary", "/tools", "/roleplay"],
  },
  {
    href: "/exams",
    label: "Luyện & Thi",
    icon: Award,
    matchPrefix: [
      "/exams",
      "/exam-history",
      "/exam-attempts",
      "/analytics",
      "/progress",
      "/practice",
      "/listening",
      "/reading",
      "/writing",
      "/speaking",
      "/grammar",
      "/shadowing",
      "/stories",
      "/speed-quiz",
      "/gamezone",
      "/leaderboard",
    ],
  },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  // Hide during active exam run so screen stays distraction-free
  const isExamRunning = pathname.includes("/exams/") && pathname.split("/").length > 2;
  if (isExamRunning) return null;

  return (
    <nav
      aria-label="Thanh điều hướng nhanh trên di động"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur-md supports-[backdrop-filter]:bg-card/90 px-2 py-1.5 shadow-[0_-2px_12px_rgba(31,29,26,0.06)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchPrefix.some(
            (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
          );
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center rounded-2xl py-1.5 px-1 text-[10px] font-semibold transition-colors ${
                isActive
                  ? "bg-accent text-primary font-bold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className={`h-4 w-4 mb-0.5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
