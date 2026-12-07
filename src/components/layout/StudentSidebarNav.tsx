"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, GraduationCap, CalendarCheck, Layers3, Headphones,
  ClipboardCheck, ChartNoAxesCombined, Settings, ChevronDown, BookOpen,
  BookMarked, Gamepad2, FileText, PenTool, Volume2, Trophy, History
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; icon: React.ComponentType<{ className?: string }>; description?: string };
const groups: { title: string; items: NavItem[] }[] = [
  { title: "HỌC TẬP", items: [
    { label: "Tổng quan", href: "/dashboard", icon: LayoutDashboard },
    { label: "Lộ trình học", href: "/learn", icon: GraduationCap },
    { label: "Khóa học của tôi", href: "/courses", icon: BookOpen },
    { label: "Học hôm nay", href: "/learning-loop", icon: CalendarCheck, description: "Phiên học có hướng dẫn" },
  ] },
  { title: "LUYỆN TẬP", items: [
    { label: "Ôn từ vựng (SRS)", href: "/vocabulary", icon: Layers3 },
    { label: "Trung tâm luyện tập", href: "/practice", icon: ClipboardCheck },
    { label: "Nghe & Đọc", href: "/listening", icon: Headphones },
    { label: "Viết & Nói", href: "/writing", icon: PenTool },
    { label: "Shadowing", href: "/shadowing", icon: Volume2 },
    { label: "Truyện song ngữ", href: "/stories", icon: BookMarked },
    { label: "Ngữ pháp", href: "/grammar", icon: FileText },
    { label: "GameZone", href: "/gamezone", icon: Gamepad2 },
  ] },
  { title: "ĐÁNH GIÁ", items: [
    { label: "Trung tâm thi thử", href: "/exams", icon: ClipboardCheck },
    { label: "Lịch sử thi", href: "/exam-history", icon: History },
    { label: "Tiến độ & Phân tích", href: "/analytics", icon: ChartNoAxesCombined },
    { label: "Thành tích", href: "/progress", icon: Trophy },
  ] },
  { title: "TÀI KHOẢN", items: [
    { label: "Hồ sơ & Cài đặt", href: "/profile", icon: Settings },
  ] },
];

function isActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function StudentSidebarNav() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  return (
    <nav aria-label="Điều hướng học tập" className="space-y-5">
      {groups.map((group) => {
        const closed = Boolean(collapsed[group.title]);
        return <section key={group.title}>
          <button type="button" aria-expanded={!closed} onClick={() => setCollapsed((s) => ({ ...s, [group.title]: !s[group.title] }))}
            className="mb-2 flex w-full items-center justify-between px-3 text-[10px] font-bold tracking-[0.14em] text-slate-400 hover:text-slate-600">
            <span>{group.title}</span><ChevronDown className={cn("h-3.5 w-3.5 transition-transform", closed && "-rotate-90")} />
          </button>
          {!closed && <ul className="space-y-1">{group.items.map((item) => {
            const Icon = item.icon; const active = isActive(pathname, item.href);
            return <li key={item.href}><Link href={item.href} aria-current={active ? "page" : undefined}
              className={cn("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors", active ? "bg-primary/10 font-semibold text-primary ring-1 ring-primary/10" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950")}>
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-slate-400 group-hover:text-slate-600")} />
              <span className="min-w-0 flex-1"><span className="block truncate">{item.label}</span>
                {item.description && <span className="mt-0.5 block truncate text-[10px] font-normal text-slate-400">{item.description}</span>}</span>
            </Link></li>;
          })}</ul>}
        </section>;
      })}
    </nav>
  );
}