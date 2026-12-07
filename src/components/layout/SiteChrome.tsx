"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const APP_ROUTE_PREFIXES = [
  "/dashboard", "/onboarding", "/learn", "/courses", "/lessons", "/learning-loop",
  "/beginner", "/vocabulary", "/practice", "/grammar", "/listening", "/reading",
  "/writing", "/speaking", "/shadowing", "/speed-quiz", "/stories", "/tools",
  "/exams", "/exam-attempts", "/exam-history", "/study-plan", "/leaderboard",
  "/analytics", "/progress", "/profile", "/gamezone", "/admin",
];

function isApplicationRoute(pathname: string) {
  return APP_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  if (isApplicationRoute(pathname)) {
    return <div className="flex-1">{children}</div>;
  }
  return (
    <div className="flex flex-1 flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}