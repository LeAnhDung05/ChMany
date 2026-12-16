"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  MessageCircle,
  Mic,
  Sparkles,
  Target,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { SpeakingLesson } from "@/components/lessons/SpeakingLesson";
import type { LanguageCode } from "@/types";

export default function HomePage() {
  const [language, setLanguage] = useState<LanguageCode>("de");
  const router = useRouter();
  const trial = language === "de" ? "lesson_de_hello" : "lesson_zh_pinyin";
  const isGerman = language === "de";

  return (
    <div className="text-foreground">
      {/* HERO SECTION WITH WATERCOLOR PASTEL BACKDROP & ZERO-LOGIN LIVE TRIAL */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Image
            src={isGerman ? "/images/ui/hero-de-berlin.jpg" : "/images/ui/hero-zh-pavilion.jpg"}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-right opacity-30 dark:opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/80 to-background" />
        </div>

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-3 px-4 py-3 sm:px-8 sm:py-10 lg:min-h-[74vh] lg:grid-cols-[0.84fr_1.16fr] lg:gap-12">
          <div className="min-w-0 max-w-xl space-y-2 sm:space-y-4">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/20 bg-card/85 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-primary shadow-2xs backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Tiếng Đức &amp; Tiếng Trung thực chiến</span>
            </span>

            <h1 className="text-balance text-2xl font-extrabold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Học để nhớ, luyện để nói, sử dụng trong cuộc sống.
            </h1>

            <p className="max-w-md text-pretty text-xs leading-relaxed text-muted-foreground sm:text-base">
              <span className="hidden sm:inline">
                Nghe bạn cùng lớp hỏi tên, thử trả lời rồi tự nói thành câu hoàn chỉnh.{" "}
              </span>
              Trải nghiệm ngay bài học đầy đủ — không cần đăng ký trước.
            </p>

            <div className="hidden lg:flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/lessons/${trial}?mode=full`}
                className="chmany-violet-gradient chmany-cta-shadow inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-bold text-white transition-all hover:opacity-95"
              >
                <span>Học thử {isGerman ? "Tiếng Đức A1" : "Tiếng Trung HSK 1"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-11 items-center rounded-2xl border border-border bg-card/90 px-4 text-sm font-bold text-foreground transition-colors hover:border-primary/35 hover:text-primary"
              >
                Đăng nhập vào Bàn học
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <SpeakingLesson
              language={language}
              contentRef={trial}
              onChangeLanguage={setLanguage}
              onContinue={() => router.push("/lessons/" + trial + "?mode=full")}
            />
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm font-semibold">
              <Link
                href={"/lessons/" + trial + "?mode=full"}
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <span>Xem bài học đầy đủ</span>
                <ArrowUpRight size={15} />
              </Link>
              <Link
                href="/login"
                className="text-muted-foreground hover:text-primary hover:underline lg:hidden"
              >
                Đăng nhập để lưu tiến độ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 FEATURED LEARNING MODES (MATCHING DASHBOARD PASTEL BENTO) */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Phương pháp {siteConfig.name}
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              Các chế độ học tạo phản xạ thật
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-primary hover:underline"
          >
            <span>Khám phá giáo trình</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Flashcard thông minh",
              desc: "Ghi nhớ dài hạn với thuật toán lặp lại ngắt quãng SM-2 và phát âm chuẩn.",
              href: `/vocabulary?lang=${language}`,
              icon: Layers,
              bg: "bg-gradient-to-br from-[#F4F0FF] to-[#EDE7FF] border-[#E4DBFF] dark:from-violet-950/40 dark:to-indigo-950/35 dark:border-violet-800/40",
              iconTone: "bg-violet-500/15 text-violet-600 dark:text-violet-300",
            },
            {
              title: "Luyện nói với AI",
              desc: "Nhận phản hồi tức thì, luyện Shadowing và tự tin giao tiếp mỗi ngày.",
              href: `/speaking?lang=${language}`,
              icon: Mic,
              bg: "bg-gradient-to-br from-[#EEF7FF] to-[#E3F1FF] border-[#D7EAFF] dark:from-sky-950/40 dark:to-blue-950/35 dark:border-sky-800/40",
              iconTone: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
            },
            {
              title: "Tình huống thực chiến",
              desc: "Nhập vai gọi món, đi làm, du học nghề Đức & du học Đài Loan cùng AI.",
              href: `/roleplay?lang=${language}`,
              icon: MessageCircle,
              bg: "bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD8] border-[#FDE2C4] dark:from-amber-950/35 dark:to-orange-950/30 dark:border-amber-800/40",
              iconTone: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
            },
            {
              title: "Bài tập & Đề thi chuẩn",
              desc: "Củng cố toàn diện Nghe – Nói – Đọc – Viết theo khung Goethe, telc, HSK, TOCFL.",
              href: `/exams?lang=${language}`,
              icon: Target,
              bg: "bg-gradient-to-br from-[#FFF1F5] to-[#FFE4EC] border-[#FDD5E2] dark:from-rose-950/35 dark:to-pink-950/30 dark:border-rose-800/40",
              iconTone: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className={`group rounded-[22px] border p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${card.bg}`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl ${card.iconTone}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-extrabold text-foreground">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {card.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* TWO ISOLATED LANGUAGE TRACKS (DE + ZH) */}
      <section className="border-t border-border/80 bg-card/75">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
            Chọn lộ trình chuyên biệt của bạn
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Một nền tảng, hai hệ thống học thuật tách biệt hoàn toàn cho tiếng Đức và tiếng Trung.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Link
              href="/learn/german"
              className="group relative overflow-hidden rounded-[24px] border border-border/90 bg-card p-6 chmany-soft-shadow transition-all hover:border-primary/40 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-lg font-extrabold text-foreground group-hover:text-primary transition-colors">
                  <span>🇩🇪 Tiếng Đức</span>
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-primary">
                  <ArrowUpRight size={16} />
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Chuẩn CEFR A1–B2: Quán từ der/die/das, quy tắc động từ V2, hội thoại đời sống, du học nghề Ausbildung &amp; luyện thi Goethe / telc.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">
                <span>Xem lộ trình tiếng Đức</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/learn/chinese"
              className="group relative overflow-hidden rounded-[24px] border border-border/90 bg-card p-6 chmany-soft-shadow transition-all hover:border-primary/40 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-lg font-extrabold text-foreground group-hover:text-primary transition-colors">
                  <span>🇨🇳 Tiếng Trung</span>
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-primary">
                  <ArrowUpRight size={16} />
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Chuẩn HSK 2.0, HSK 3.0 &amp; TOCFL Đài Loan: Pinyin, thanh điệu, bộ thủ, chuyển đổi Giản thể – Phồn thể và thực chiến giao tiếp.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">
                <span>Xem lộ trình tiếng Trung</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
