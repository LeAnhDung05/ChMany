"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  Award,
  ArrowRight,
  Headphones,
  CheckCircle2,
  Clock,
  Layers,
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  Volume2,
  FileCheck,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/50 via-white to-background py-20 lg:py-28">
        <div className="container px-4 sm:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary mb-6 animate-pulse-slow">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Học và luyện tập tiếng Đức, tiếng Trung</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-slate-900 leading-tight">
              Master a New Language. <br />
              <span className="bg-gradient-to-r from-primary via-indigo-600 to-secondary bg-clip-text text-transparent">
                Open a New World.
              </span>
            </h1>

            <p className="mt-6 text-lg text-slate-600 sm:text-xl max-w-2xl mx-auto leading-relaxed">
              Xem các khóa học và hoạt động thực hành đang có. Phạm vi nội dung khác nhau theo ngôn ngữ và cấp độ.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/courses">
                <Button size="lg" className="gap-2 shadow-lg shadow-primary/25 font-semibold text-base">
                  <span>Xem khóa học</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/learn">
                <Button variant="outline" size="lg" className="font-semibold text-base">
                  Khám phá lộ trình
                </Button>
              </Link>
            </div>
          </div>

          {/* TWO PROMINENT LANGUAGE CARDS */}
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 max-w-5xl mx-auto">
            {/* GERMAN CARD */}
            <div className="group relative overflow-hidden rounded-2xl border-2 border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-amber-50/30 p-8 shadow-sm transition-all hover:border-amber-400 hover:shadow-md">
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">🇩🇪</span>
                <Badge variant="german" className="font-semibold px-3 py-1 text-xs">
                  CEFR A1 – A2
                </Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                Tiếng Đức theo CEFR
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Bắt đầu với các bài học và luyện tập tiếng Đức hiện có ở A1 và A2.
              </p>

              <div className="mt-6 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Nội dung khóa học hiện có: A1 và A2</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Bài tập độc lập theo một số mục tiêu luyện thi</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Chủ đề giao tiếp và ngữ pháp trình độ sơ cấp</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-amber-200/60 pt-4">
                <span className="text-xs font-semibold text-amber-800">
                  Khóa học đang có nội dung: A1–A2
                </span>
                <Link href="/learn/german">
                  <Button variant="outline" size="sm" className="border-amber-300 text-amber-900 hover:bg-amber-100 gap-1 text-xs font-semibold">
                    <span>Vào học tiếng Đức</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* CHINESE CARD */}
            <div className="group relative overflow-hidden rounded-2xl border-2 border-red-200 bg-gradient-to-br from-red-50/60 via-white to-red-50/30 p-8 shadow-sm transition-all hover:border-red-400 hover:shadow-md">
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">🇨🇳</span>
                <Badge variant="chinese" className="font-semibold px-3 py-1 text-xs">
                  HSK Cấp 1–2 | TOCFL Band A (Level 1)
                </Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 group-hover:text-red-800 transition-colors">
                Tiếng Trung HSK & TOCFL
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Luyện tập tiếng Trung theo chuẩn HSK (chữ Giản thể) và TOCFL Band A (chữ Phồn thể Đài Loan).
              </p>

              <div className="mt-6 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Khóa học đã phát hành: HSK 1–2 (khung truyền thống) và TOCFL Level 1 (Band A)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-600" />
                  <span>Bản xem trước nội bộ: HSK 3.0 Cấp 1–2 và TOCFL Level 2 (đang thẩm định)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Phân biệt rạch ròi Giản thể (Đại Lục) vs Phồn thể (Đài Loan), Pinyin kèm thanh điệu</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-red-200/60 pt-4">
                <span className="text-xs font-semibold text-red-800">
                  HSK 1–2 & TOCFL Level 1
                </span>
                <Link href="/learn/chinese">
                  <Button variant="outline" size="sm" className="border-red-300 text-red-900 hover:bg-red-100 gap-1 text-xs font-semibold">
                    <span>Vào học tiếng Trung</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CHOOSE YOUR LANGUAGE & PATHWAY HIGHLIGHT */}
      <section className="py-20 bg-white">
        <div className="container px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Hai Ngôn Ngữ, Nội Dung Được Tách Riêng
            </h2>
            <p className="mt-4 text-slate-600 text-base leading-relaxed">
              Các khóa học và bài tập tiếng Đức, tiếng Trung được gắn ngôn ngữ riêng. Tài khoản và lưu tiến độ bền vững chưa được xác minh.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-2">
                  <BrainCircuit className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Ôn tập từ vựng</CardTitle>
                <CardDescription>
                  Có hàng đợi ôn tập và lịch nhắc theo thuật toán SM-2. Dữ liệu tiến độ chưa được lưu bền vững trên cơ sở dữ liệu đã xác minh.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Đánh giá Again / Hard / Good / Easy</p>
                  <p>• Từ tiếng Đức và tiếng Trung có dữ liệu phân loại</p>
                  <p>• Lưu ôn tập lâu dài: đang phát triển</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-2">
                  <Award className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Bài thi thử</CardTitle>
                <CardDescription>
                  Có một số bài thi trắc nghiệm luyện tập. Tính năng lưu bài, khôi phục phiên và dữ liệu kết quả chưa được xác minh trên dịch vụ production.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Một số câu hỏi trắc nghiệm có đáp án và giải thích</p>
                  <p>• Đề luyện tập không phải đề thi chính thức</p>
                  <p>• Viết và nói chưa có chấm điểm khả dụng</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 mb-2">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Bài tập tương tác</CardTitle>
                <CardDescription>
                  Bài học hiện có câu hỏi chọn đáp án, sắp xếp câu và một số dạng luyện từ vựng.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Có lời giải thích sau một số câu hỏi</p>
                  <p>• GameZone: Word Master, Sentence Builder, Listening Detective</p>
                  <p>• Phạm vi và lưu kết quả khác nhau theo môi trường</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. GERMAN LEARNING PATHWAY PREVIEW */}
      <section className="py-20 bg-slate-50 border-t border-border">
        <div className="container px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="flex items-center gap-2 text-amber-700 text-xs font-bold uppercase tracking-wider mb-2">
                <span>🇩🇪 Khung Chuẩn Châu Âu CEFR</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Nội Dung Tiếng Đức Đang Có: A1–A2
              </h2>
            </div>
            <Link href="/learn/german" className="mt-4 md:mt-0">
              <Button variant="outline" className="gap-1.5 text-xs font-semibold">
                <span>Xem chi tiết lộ trình</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { code: "A1", label: "Mới bắt đầu", hours: "Đã phát hành", tag: "Khóa A1.1 & A1.2" },
              { code: "A2", label: "Sơ cấp", hours: "Đã phát hành", tag: "Khóa A2.1 & A2.2" },
              { code: "A1-A2 (Mới)", label: "Chuẩn hóa Wave 1", hours: "Bản xem trước", tag: "Đang thẩm định nội bộ" },
              { code: "B1 – C2", label: "Trung & Cao cấp", hours: "Lộ trình", tag: "Chưa phát hành" },
            ].map((level) => (
              <div
                key={level.code}
                className="rounded-xl border border-amber-200 bg-white p-4 shadow-2xs hover:border-amber-400 hover:shadow-xs transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-extrabold text-xl text-amber-700">{level.code}</span>
                  <Badge variant="outline" className="text-[10px] py-0 border-amber-300 text-amber-800">
                    {level.hours}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-700">{level.label}</p>
                <div className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2 font-mono">
                  {level.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CHINESE LEARNING PATHWAY PREVIEW */}
      <section className="py-20 bg-white border-t border-border">
        <div className="container px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="flex items-center gap-2 text-red-700 text-xs font-bold uppercase tracking-wider mb-2">
                <span>🇨🇳 HSK và TOCFL</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Nội Dung Tiếng Trung Đang Có
              </h2>
            </div>
            <Link href="/learn/chinese" className="mt-4 md:mt-0">
              <Button variant="outline" className="gap-1.5 text-xs font-semibold">
                <span>Xem chi tiết lộ trình</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { code: "HSK 1", label: "Nhập môn HSK", words: "Đã phát hành", tag: "HSK 2.0 (4 bài)" },
              { code: "HSK 2", label: "Sơ cấp HSK", words: "Đã phát hành", tag: "HSK 2.0 (4 bài)" },
              { code: "TOCFL 1", label: "Đài Loan cơ bản", words: "Đã phát hành", tag: "Band A (4 bài)" },
              { code: "HSK 3.0 (1-2)", label: "Chuẩn mới 2025", words: "Bản xem trước", tag: "Đang thẩm định" },
              { code: "TOCFL 2", label: "Band A Cấp 2", words: "Bản xem trước", tag: "Đang thẩm định" },
              { code: "HSK 3–9", label: "Trung & Cao cấp", words: "Lộ trình", tag: "Chưa phát hành" },
            ].map((level) => (
              <div
                key={level.code}
                className="rounded-xl border border-red-200 bg-white p-4 shadow-2xs hover:border-red-400 hover:shadow-xs transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-extrabold text-lg text-red-700">{level.code}</span>
                  <Badge variant="outline" className="text-[10px] py-0 border-red-300 text-red-800">
                    {level.words}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-700">{level.label}</p>
                <div className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2 font-mono">
                  {level.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section className="py-20 bg-slate-50 border-t border-border">
        <div className="container px-4 sm:px-8 max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Câu Hỏi Thường Gặp (FAQ)
            </h2>
            <p className="mt-3 text-slate-600 text-sm">
              Những giải đáp nhanh giúp bạn an tâm bắt đầu hành trình học tập tại {siteConfig.name}.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
              Những cấp độ nào hiện có nội dung?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Hiện có khóa tiếng Đức A1–A2, tiếng Trung HSK 1–2 và một số bài học TOCFL Level 1. Mỗi trang hiển thị số bài học đang có.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Bài thi thử (Mock Exam) được chấm điểm như thế nào?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Một số câu trắc nghiệm có đáp án và giải thích. Tính năng lưu bài, đồng bộ phiên thi và kết quả lâu dài chưa được xác minh trong production; bài tập không thay thế đề thi chính thức.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Hệ thống từ vựng SRS (Spaced Repetition) hoạt động ra sao?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Hàng đợi ôn tập dùng thuật toán SM-2 với các mức Again, Hard, Good và Easy. Dữ liệu lịch sử và tiến độ chưa được lưu bền vững trên cơ sở dữ liệu production đã xác minh.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Tiếng Trung trên web hỗ trợ chữ Giản thể hay Phồn thể?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Nội dung có thể hiển thị chữ Giản thể hoặc Phồn thể cùng Pinyin/Zhuyin tùy từ và bài học. Lựa chọn mặc định có thể chưa được đồng bộ lâu dài.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION FOOTER BANNER */}
      <section className="bg-primary py-16 text-white text-center">
        <div className="container px-4 sm:px-8 max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Sẵn Sàng Chinh Phục Ngôn Ngữ Mới Hôm Nay?
          </h2>
          <p className="mt-4 text-primary-100 text-base leading-relaxed">
            Xem các khóa học và hoạt động học tập hiện có. Gói trả phí và xử lý tiến độ lâu dài chưa khả dụng.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/courses">
              <Button size="lg" className="bg-white text-primary hover:bg-slate-100 font-bold px-8 shadow-lg">
                Xem các khóa học
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

