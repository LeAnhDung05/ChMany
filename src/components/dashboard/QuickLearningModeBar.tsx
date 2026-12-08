"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, Flame, MessageSquare, Sparkles } from "lucide-react";
import type { LanguageCode } from "@/types";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";

interface QuickLearningModeBarProps {
  activeLanguage: LanguageCode;
  dueSrsWords: number;
}

export function QuickLearningModeBar({
  activeLanguage,
  dueSrsWords,
}: QuickLearningModeBarProps) {
  const { mistakes, hydrateFromStorage } = useMistakeNotebookStore();

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const langMistakesCount = mistakes.filter(
    (m) => m.languageCode === activeLanguage
  ).length;

  const quickWinHref =
    langMistakesCount > 0
      ? `/practice?lang=${activeLanguage}&view=mistakes`
      : dueSrsWords > 0
        ? `/vocabulary?lang=${activeLanguage}`
        : `/speed-quiz?lang=${activeLanguage}`;

  const quickWinDesc =
    langMistakesCount > 0
      ? `${langMistakesCount} câu từng sai đang chờ bạn sửa triệt để.`
      : dueSrsWords > 0
        ? `Ôn nhanh ${dueSrsWords} thẻ SRS đến hạn ngay hôm nay.`
        : "Luyện phản xạ nhanh 60 giây giữ nhịp nhớ tự nhiên.";

  return (
    <section
      aria-label="Chọn nhanh chế độ học thực chiến theo thời gian rảnh"
      data-testid="quick-learning-mode-bar"
      className="grid grid-cols-1 md:grid-cols-3 gap-3"
    >
      {/* Mode 1: 3-5 min AI Roleplay */}
      <Link
        href={`/roleplay?lang=${activeLanguage}`}
        className="group rounded-2xl border border-primary/25 bg-accent/55 p-4 transition-all hover:border-primary/50 hover:bg-accent/80 flex items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                3–5 PHÚT · THỰC CHIẾN AI
              </span>
            </div>
            <p className="text-sm font-extrabold text-foreground truncate">
              Đối thoại tình huống đời thực
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-1">
              {activeLanguage === "de"
                ? "Gọi cà phê, mua vé DB, Anmeldung, khám bệnh..."
                : "Gọi trà sữa, đi taxi, mặc cả, họp công việc..."}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
      </Link>

      {/* Mode 2: 5 min Quick Win (Mistake Notebook / SRS / Speed Quiz) */}
      <Link
        href={quickWinHref}
        className="group rounded-2xl border border-border bg-muted/45 p-4 transition-all hover:border-primary/35 hover:bg-muted/80 flex items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card border border-border text-[#B85D38] dark:text-[#E59872]">
            {langMistakesCount > 0 ? (
              <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Flame className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B85D38] dark:text-[#E59872]">
              5 PHÚT · ÔN NHANH &amp; SỬA LỖI
            </span>
            <p className="text-sm font-extrabold text-foreground truncate">
              {langMistakesCount > 0
                ? `Sổ lỗi sai (${langMistakesCount} câu)`
                : dueSrsWords > 0
                  ? `Ôn nhanh SRS (${dueSrsWords} từ)`
                  : "Phản xạ từ vựng 60 giây"}
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-1">
              {quickWinDesc}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>

      {/* Mode 3: 15 min Active Guided Session */}
      <Link
        href={`/learning-loop?lang=${activeLanguage}`}
        className="group rounded-2xl border border-border bg-muted/45 p-4 transition-all hover:border-primary/35 hover:bg-muted/80 flex items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card border border-border text-[#6D5CAE] dark:text-[#A598DE]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6D5CAE] dark:text-[#A598DE]">
              15 PHÚT · PHIÊN HỌC CÓ HƯỚNG DẪN
            </span>
            <p className="text-sm font-extrabold text-foreground truncate">
              Nạp nhanh · Nghe mù · Ghép câu
            </p>
            <p className="text-[11px] text-muted-foreground line-clamp-1">
              Học ngắn gọn 1 mạch, bật câu thực tế &amp; nhớ bằng SRS.
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>
    </section>
  );
}
