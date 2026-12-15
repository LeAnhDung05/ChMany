"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { SpeakingLesson } from "@/components/lessons/SpeakingLesson";
import type { LanguageCode } from "@/types";

export default function HomePage() {
  const [language, setLanguage] = useState<LanguageCode>("de");
  const router = useRouter();
  const trial = language === "de" ? "lesson_de_hello" : "lesson_zh_pinyin";
  return (
    <div className="bg-background text-foreground">
      <section className="mx-auto grid max-w-6xl items-center gap-3 px-4 py-4 sm:px-8 sm:py-12 lg:min-h-[76vh] lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
        <div className="max-w-xl">
          <p className="mb-2 text-xs sm:text-sm font-semibold text-primary">Tiếng Đức &amp; Tiếng Trung cho người mới</p>
          <h1 className="text-balance font-serif text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Bắt đầu bằng một lời chào.</h1>
          <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base"><span className="hidden sm:inline">Nghe bạn cùng lớp hỏi tên, thử trả lời rồi tự nói bằng tên mình. </span>Học thử ngay, không cần đăng ký.</p>
          <Link className="mt-6 hidden font-semibold text-primary underline underline-offset-4 lg:inline-block" href="/login">Đăng nhập để học tiếp</Link>
        </div>
        <div className="min-w-0">
          <SpeakingLesson language={language} contentRef={trial} onChangeLanguage={setLanguage}
            onContinue={() => router.push("/lessons/" + trial + "?mode=full")} />
          <Link href={"/lessons/" + trial + "?mode=full"} className="mx-auto mt-2 flex w-fit items-center gap-1 px-3 py-2 text-sm font-semibold text-primary hover:underline">Xem bài đầy đủ <ArrowUpRight size={16}/></Link>
        </div>
      </section>
      <section className="border-t bg-card">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
          <h2 className="text-xl font-bold">Chọn lộ trình của bạn</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link href="/learn/german" className="rounded-2xl border p-5 hover:border-primary">
              <span className="flex items-center justify-between text-lg font-bold">Tiếng Đức <ArrowUpRight size={18}/></span>
              <p className="mt-2 text-sm text-muted-foreground">Từ cách đọc tên đến giao tiếp hằng ngày · CEFR A1–C2</p>
            </Link>
            <Link href="/learn/chinese" className="rounded-2xl border p-5 hover:border-primary">
              <span className="flex items-center justify-between text-lg font-bold">Tiếng Trung <ArrowUpRight size={18}/></span>
              <p className="mt-2 text-sm text-muted-foreground">Từ thanh điệu đến hội thoại · Giản thể và phồn thể · HSK / TOCFL</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
