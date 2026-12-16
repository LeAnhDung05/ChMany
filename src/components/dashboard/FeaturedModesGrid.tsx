"use client";

import Link from "next/link";
import {
  Layers,
  MessageCircle,
  Mic,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import { cn } from "@/lib/utils";

interface FeaturedModesGridProps {
  activeLanguage: LanguageCode;
}

interface FeaturedModeItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  cardBg: string;
  iconBg: string;
  iconColor: string;
}

export function FeaturedModesGrid({ activeLanguage }: FeaturedModesGridProps) {
  const modes: FeaturedModeItem[] = [
    {
      id: "smart-flashcard",
      title: "Flashcard thông minh",
      description: "Ghi nhớ lâu với Spaced Repetition",
      href: `/vocabulary?lang=${activeLanguage}`,
      icon: Layers,
      cardBg:
        "bg-gradient-to-br from-[#F4F0FF] via-[#F7F5FF] to-[#EDE7FF] border-[#E4DBFF] dark:from-violet-950/40 dark:via-violet-950/25 dark:to-indigo-950/35 dark:border-violet-800/40",
      iconBg: "bg-violet-500/15 dark:bg-violet-500/25",
      iconColor: "text-violet-600 dark:text-violet-300",
    },
    {
      id: "ai-speaking",
      title: "Luyện nói với AI",
      description: "Nhận phản hồi, chấm điểm phát âm",
      href: `/speaking?lang=${activeLanguage}`,
      icon: Mic,
      cardBg:
        "bg-gradient-to-br from-[#EEF7FF] via-[#F4FAFF] to-[#E3F1FF] border-[#D7EAFF] dark:from-sky-950/40 dark:via-sky-950/25 dark:to-blue-950/35 dark:border-sky-800/40",
      iconBg: "bg-sky-500/15 dark:bg-sky-500/25",
      iconColor: "text-sky-600 dark:text-sky-300",
    },
    {
      id: "real-life-roleplay",
      title: "Tình huống thực chiến",
      description: "Hội thoại đời sống, đi làm, du lịch...",
      href: `/roleplay?lang=${activeLanguage}`,
      icon: MessageCircle,
      cardBg:
        "bg-gradient-to-br from-[#FFF7ED] via-[#FFF9F2] to-[#FFEDD8] border-[#FDE2C4] dark:from-amber-950/35 dark:via-amber-950/20 dark:to-orange-950/30 dark:border-amber-800/40",
      iconBg: "bg-amber-500/15 dark:bg-amber-500/25",
      iconColor: "text-amber-600 dark:text-amber-300",
    },
    {
      id: "mixed-practice",
      title: "Bài tập tổng hợp",
      description: "Củng cố toàn diện nghe – nói – đọc – viết",
      href: `/practice?lang=${activeLanguage}`,
      icon: Target,
      cardBg:
        "bg-gradient-to-br from-[#FFF1F5] via-[#FFF6F8] to-[#FFE4EC] border-[#FDD5E2] dark:from-rose-950/35 dark:via-rose-950/20 dark:to-pink-950/30 dark:border-rose-800/40",
      iconBg: "bg-rose-500/15 dark:bg-rose-500/25",
      iconColor: "text-rose-600 dark:text-rose-300",
    },
  ];

  return (
    <section aria-labelledby="dashboard-featured-modes-heading" className="space-y-3">
      <div className="flex items-center gap-2 px-0.5">
        <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
        <h2
          id="dashboard-featured-modes-heading"
          className="text-base font-extrabold tracking-tight text-foreground"
        >
          Các chế độ học nổi bật
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {modes.map((mode) => {
          const Icon = mode.icon;
          return (
            <Link
              key={mode.id}
              href={mode.href}
              className={cn(
                "group relative overflow-hidden rounded-[20px] border p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 flex flex-col justify-between gap-3",
                mode.cardBg
              )}
            >
              <div className="flex items-center justify-end">
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-110",
                    mode.iconBg
                  )}
                >
                  <Icon className={cn("h-5 w-5", mode.iconColor)} aria-hidden="true" />
                </span>
              </div>
              <div className="space-y-1">
                <h3 className="text-[13.5px] font-extrabold text-foreground leading-snug">
                  {mode.title}
                </h3>
                <p className="text-[11.5px] text-muted-foreground leading-relaxed">
                  {mode.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
