"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MOBILE_NAV_GROUPS, isStudentNavItemActive } from "./StudentSidebarNav";

export function MobileBottomNav() {
  const pathname = usePathname() || "/dashboard";

  // Hide during active exam run so screen stays distraction-free
  const isExamRunning = pathname.includes("/exams/") && pathname.split("/").length > 2;
  if (isExamRunning) return null;

  return (
    <nav
      aria-label="Thanh điều hướng nhanh trên di động"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border/80 bg-card/95 backdrop-blur-md supports-[backdrop-filter]:bg-card/90 px-3 py-1.5 shadow-[0_-6px_24px_-6px_rgba(108,71,255,0.12)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
        {MOBILE_NAV_GROUPS.map((item) => {
          const Icon = item.icon;
          const isActive = item.hrefs.some((href) => isStudentNavItemActive(pathname, href));
          return (
            <Link
              key={item.hrefs[0]}
              href={item.hrefs[0]}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center rounded-2xl py-1.5 px-1 text-[11px] transition-colors ${
                isActive
                  ? "text-primary font-bold"
                  : "text-muted-foreground font-medium hover:text-foreground"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-xl transition-colors ${
                  isActive ? "bg-accent text-primary" : ""
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="mt-0.5 truncate">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
