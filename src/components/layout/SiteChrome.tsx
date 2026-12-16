"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useThemeStore } from "@/stores/theme-store";

const APP_ROUTE_PREFIXES = [
  "/dashboard", "/onboarding", "/learn", "/courses", "/lessons", "/learning-loop",
  "/roleplay", "/beginner", "/vocabulary", "/practice", "/grammar", "/listening",
  "/reading", "/writing", "/speaking", "/shadowing", "/speed-quiz", "/stories",
  "/tools", "/exams", "/exam-attempts", "/exam-history", "/study-plan",
  "/leaderboard", "/analytics", "/progress", "/profile", "/gamezone",
];

function isApplicationRoute(pathname: string) {
  return APP_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const hydrateFromStorage = useThemeStore((s) => s.hydrateFromStorage);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  if (isApplicationRoute(pathname)) {
    return <div className="flex-1">{children}</div>;
  }
  return (
    <div className="chmany-warm-workspace chmany-cloud-backdrop flex flex-1 flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
