"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { STUDENT_NAV_GROUPS, isStudentNavItemActive } from "./StudentSidebarNav";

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
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {STUDENT_NAV_GROUPS.map((item) => {
          const Icon = item.icon;
          const isActive = item.hrefs.some(href => isStudentNavItemActive(pathname, href));
          return (
            <Link
              key={item.hrefs[0]}
              href={item.hrefs[0]}
              aria-current={isActive ? "location" : undefined}
              className={`flex flex-col items-center justify-center rounded-2xl py-1.5 px-1 text-[10px] font-semibold transition-colors ${
                isActive
                  ? "bg-accent text-primary font-bold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className={`h-4 w-4 mb-0.5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span className="truncate">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
