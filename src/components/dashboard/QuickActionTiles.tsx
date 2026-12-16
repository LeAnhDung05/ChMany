"use client";

import Link from "next/link";
import {
  BookOpen,
  CreditCard,
  Headphones,
  Mic,
  PenTool,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import { cn } from "@/lib/utils";

interface QuickActionTilesProps {
  activeLanguage: LanguageCode;
  guidedSessionHref: string;
}

interface ActionTileDef {
  id: string;
  label: string;
  sublabel?: string;
  href: string;
  icon: LucideIcon;
  featured?: boolean;
  cardTone: string;
  iconTone: string;
}

export function QuickActionTiles({
  activeLanguage,
  guidedSessionHref,
}: QuickActionTilesProps) {
  const isGerman = activeLanguage === "de";

  const tiles: ActionTileDef[] = [
    {
      id: "new-lesson",
      label: "Học bài mới",
      href: guidedSessionHref,
      icon: BookOpen,
      featured: true,
      cardTone:
        "chmany-violet-gradient text-white border-transparent chmany-cta-shadow hover:-translate-y-0.5",
      iconTone: "text-white",
    },
    {
      id: "flashcard",
      label: "Thẻ nhớ",
      sublabel: "(Flashcard)",
      href: `/vocabulary?lang=${activeLanguage}`,
      icon: CreditCard,
      cardTone:
        "bg-[#F1F6FF] hover:bg-[#E7F0FF] border-[#E0EBFF] text-[#1E2A4A] dark:bg-blue-950/35 dark:border-blue-800/40 dark:text-blue-100",
      iconTone: "text-[#3B82F6] dark:text-blue-400",
    },
    {
      id: "listening",
      label: "Nghe hiểu",
      href: `/listening?lang=${activeLanguage}`,
      icon: Headphones,
      cardTone:
        "bg-[#FFF2F3] hover:bg-[#FFE6E9] border-[#FFE0E4] text-[#451A24] dark:bg-rose-950/35 dark:border-rose-800/40 dark:text-rose-100",
      iconTone: "text-[#E11D48] dark:text-rose-400",
    },
    {
      id: "speaking",
      label: "Luyện nói",
      sublabel: "(AI)",
      href: `/speaking?lang=${activeLanguage}`,
      icon: Mic,
      cardTone:
        "bg-[#EEFCF5] hover:bg-[#E0F8EC] border-[#D3F5E4] text-[#163A2A] dark:bg-emerald-950/35 dark:border-emerald-800/40 dark:text-emerald-100",
      iconTone: "text-[#10B981] dark:text-emerald-400",
    },
    {
      id: "writing",
      label: "Luyện viết",
      sublabel: isGerman ? "(Tiếng Đức)" : "(Chữ Hán)",
      href: `/writing?lang=${activeLanguage}`,
      icon: PenTool,
      cardTone:
        "bg-[#F4F0FF] hover:bg-[#ECE5FF] border-[#E5DCFF] text-[#2B1D56] dark:bg-violet-950/35 dark:border-violet-800/40 dark:text-violet-100",
      iconTone: "text-[#7C3AED] dark:text-violet-400",
    },
    {
      id: "spaced",
      label: "Ôn tập",
      sublabel: "(Spaced)",
      href: `/vocabulary?lang=${activeLanguage}&tab=srs`,
      icon: Target,
      cardTone:
        "bg-[#FDF2F8] hover:bg-[#FCE7F3] border-[#FBDCEF] text-[#4B1936] dark:bg-pink-950/35 dark:border-pink-800/40 dark:text-pink-100",
      iconTone: "text-[#DB2777] dark:text-pink-400",
    },
  ];

  return (
    <section aria-label="Truy cập nhanh 6 chế độ học chính">
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.id}
              href={tile.href}
              className={cn(
                "group flex flex-col items-center justify-center gap-1.5 rounded-[20px] border px-2 py-3.5 sm:py-4 text-center transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/45",
                tile.cardTone
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-xl transition-transform group-hover:scale-110",
                  tile.featured ? "bg-white/15" : "bg-white/75 dark:bg-white/10 shadow-2xs"
                )}
              >
                <Icon className={cn("h-5 w-5", tile.iconTone)} aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <div
                  className={cn(
                    "text-xs font-bold",
                    tile.featured ? "text-white" : ""
                  )}
                >
                  {tile.label}
                </div>
                {tile.sublabel && (
                  <div
                    className={cn(
                      "mt-0.5 text-[10px] font-medium",
                      tile.featured ? "text-white/85" : "opacity-75"
                    )}
                  >
                    {tile.sublabel}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
