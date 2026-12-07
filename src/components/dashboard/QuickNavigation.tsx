"use client";

import Link from "next/link";
import {
  Award,
  BookMarked,
  BookOpen,
  BrainCircuit,
  Compass,
  Headphones,
  Layers,
  Mic,
  PenTool,
  Target,
  Trophy,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QuickNavigationProps {
  activeLanguage: LanguageCode;
}

interface QuickNavLink {
  label: string;
  href: string;
  icon: LucideIcon;
  tone: string;
}

export function QuickNavigation({ activeLanguage }: QuickNavigationProps) {
  const links: QuickNavLink[] = [
    {
      label: "Khóa học",
      href: `/courses?lang=${activeLanguage}`,
      icon: BookOpen,
      tone: "text-primary bg-indigo-50",
    },
    {
      label: "Từ vựng SRS",
      href: `/vocabulary?lang=${activeLanguage}`,
      icon: BrainCircuit,
      tone: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Ngữ pháp",
      href: `/grammar?lang=${activeLanguage}`,
      icon: Layers,
      tone: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Luyện Nghe",
      href: `/listening?lang=${activeLanguage}`,
      icon: Headphones,
      tone: "text-blue-600 bg-blue-50",
    },
    {
      label: "Luyện Đọc",
      href: `/reading?lang=${activeLanguage}`,
      icon: BookMarked,
      tone: "text-amber-700 bg-amber-50",
    },
    {
      label: "Luyện Nói",
      href: `/speaking?lang=${activeLanguage}`,
      icon: Mic,
      tone: "text-purple-600 bg-purple-50",
    },
    {
      label: "Luyện Viết",
      href: `/writing?lang=${activeLanguage}`,
      icon: PenTool,
      tone: "text-rose-600 bg-rose-50",
    },
    {
      label: "Thi thử",
      href: `/exams?lang=${activeLanguage}`,
      icon: Award,
      tone: "text-amber-600 bg-amber-50",
    },
    {
      label: "Kế hoạch học",
      href: "/study-plan",
      icon: Target,
      tone: "text-teal-700 bg-teal-50",
    },
    {
      label: "Công cụ học",
      href: `/tools?lang=${activeLanguage}`,
      icon: Wrench,
      tone: "text-slate-700 bg-slate-100",
    },
    {
      label: "Truyện song ngữ",
      href: `/stories?lang=${activeLanguage}`,
      icon: Compass,
      tone: "text-orange-600 bg-orange-50",
    },
    {
      label: "Bảng xếp hạng",
      href: "/leaderboard",
      icon: Trophy,
      tone: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <section aria-labelledby="dashboard-quicknav-heading">
      <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardHeader className="p-5 pb-3 border-b border-slate-100">
          <CardTitle
            id="dashboard-quicknav-heading"
            className="text-sm font-bold text-slate-900"
          >
            Truy cập nhanh
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <nav aria-label="Điều hướng nhanh các tính năng học tập">
            <ul className="grid grid-cols-2 gap-2">
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/40 px-2.5 py-2 text-[11px] font-semibold text-slate-700 hover:border-primary/40 hover:bg-white hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${item.tone}`}
                        aria-hidden="true"
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="leading-tight truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </CardContent>
      </Card>
    </section>
  );
}
