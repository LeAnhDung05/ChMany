"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { LanguageCode } from "@/types";

export interface HubTabItem {
  label: string;
  href: string;
  badge?: string | number;
  preserveLang?: boolean;
}

interface WorkspaceHubTabsProps {
  items: HubTabItem[];
  activeLanguage?: LanguageCode;
  ariaLabel: string;
  className?: string;
}

export function WorkspaceHubTabs({
  items,
  activeLanguage,
  ariaLabel,
  className,
}: WorkspaceHubTabsProps) {
  const pathname = usePathname() || "/";

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-border/90 bg-card/90 p-1.5 chmany-soft-shadow",
        className
      )}
    >
      {items.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const resolvedHref =
          item.preserveLang !== false && activeLanguage
            ? `${item.href}${item.href.includes("?") ? "&" : "?"}lang=${activeLanguage}`
            : item.href;

        return (
          <Link
            key={item.href}
            href={resolvedHref}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all",
              isActive
                ? "chmany-violet-gradient text-white shadow-sm"
                : "text-muted-foreground hover:bg-accent/70 hover:text-primary"
            )}
          >
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge !== null && item.badge !== "" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                  isActive
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-foreground"
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
