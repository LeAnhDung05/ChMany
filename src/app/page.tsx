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
              <span>Học và luyện tập tiếng Đức, tiếng Trung chuẩn hóa</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-slate-900 leading-tight">
              Master a New Language. <br />
              <span className="bg-gradient-to-r from-primary via-indigo-600 to-secondary bg-clip-text text-transparent">
                Open a New World.
              </span>
            </h1>

            <p className="mt-6 text-lg text-slate-600 sm:text-xl max-w-2xl mx-auto leading-relaxed">
              Khám phá các khóa học và bài luyện tập tiếng Đức & tiếng Trung. Nội dung được chuẩn hóa và tách biệt hoàn toàn giữa hai ngôn ngữ.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/courses">
                <Button size="lg" className="gap-2 shadow-lg shadow-primary/25 font-semibold text-base">
                  <span>Xem toàn bộ khóa học</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/learn">
                <Button variant="outline" size="lg" className="font-semibold text-base">
                  Khám phá lộ trình học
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
                Khóa học nền tảng và giao tiếp thực tế theo khung tham chiếu Châu Âu (CEFR A1–A2).
              </p>

              <div className="mt-6 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Khóa học đã phát hành: A1.1, A1.2, A2.1, A2.2 (16 bài học thực tế)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Bản xem trước Wave 1: Đức A1 (5 bài) & A2 (2 bài) đang hoàn thiện thẩm định</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Tích hợp quán từ der/die/das, giống danh từ và bài tập trắc nghiệm</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-amber-200/60 pt-4">
                <Link href="/courses?lang=de">
                  <span className="text-xs font-semibold text-amber-800 hover:underline">
                    Xem 8 khóa học tiếng Đức →
                  </span>
                </Link>
                <Link href="/learn/german">
                  <Button variant="outline" size="sm" className="border-amber-300 text-amber-900 hover:bg-amber-100 gap-1 text-xs font-semibold">
                    <span>Lộ trình tiếng Đức</span>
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
                  HSK 3.0 · TOCFL · HSK Legacy
                </Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 group-hover:text-red-800 transition-colors">
                Tiếng Trung HSK & TOCFL
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Tách bạch ba chương trình: HSK 3.0 mới, TOCFL Đài Loan (Phồn thể) và HSK 2.0 truyền thống.
              </p>

              <div className="mt-6 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>HSK 3.0: Cấp 1 & Cấp 2 (Bản xem trước chuẩn mới 2025 · 4 bài học)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>TOCFL: Level 1 & Level 2 riêng biệt (Bản xem trước · Chữ Phồn thể Đài Loan)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>HSK Legacy: HSK 1–2 đã phát hành (8 bài học Giản thể cốt lõi)</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-red-200/60 pt-4">
                <Link href="/courses?lang=zh">
                  <span className="text-xs font-semibold text-red-800 hover:underline">
                    Xem 10 khóa học tiếng Trung →
                  </span>
                </Link>
                <Link href="/learn/chinese">
                  <Button variant="outline" size="sm" className="border-red-300 text-red-900 hover:bg-red-100 gap-1 text-xs font-semibold">
                    <span>Lộ trình tiếng Trung</span>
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
              Hai Ngôn Ngữ, Nội Dung Được Tách Biệt Rõ Ràng
            </h2>
            <p className="mt-4 text-slate-600 text-base leading-relaxed">
              Các khóa học và bài tập tiếng Đức, tiếng Trung được phân lập tuyệt đối về ngân hàng câu hỏi, từ vựng và tiêu chí đánh giá.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-2">
                  <BrainCircuit className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Ôn tập từ vựng SRS</CardTitle>
                <CardDescription>
                  Thuật toán Spaced Repetition (SM-2) nhắc lại từ vựng theo chu kỳ tối ưu.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Phân loại 4 mức: Again, Hard, Good, Easy</p>
                  <p>• Tiếng Đức có giống der/die/das & số nhiều</p>
                  <p>• Tiếng Trung hỗ trợ Giản thể & Phồn thể</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <Link href="/vocabulary" className="text-xs font-bold text-primary hover:underline">
                    Mở kho từ vựng SRS →
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-2">
                  <Award className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Luyện thi mô phỏng</CardTitle>
                <CardDescription>
                  Đề thi thử bám sát cấu trúc khảo thí quốc tế Goethe, telc, HSK và TOCFL.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Đề luyện trắc nghiệm có đáp án & giải thích</p>
                  <p>• Đồng hồ đếm ngược theo thời gian thực</p>
                  <p>• Chấm điểm khách quan trên máy chủ</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <Link href="/exams" className="text-xs font-bold text-emerald-700 hover:underline">
                    Vào phòng thi thử →
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 mb-2">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Bài học tương tác</CardTitle>
                <CardDescription>
                  Mỗi bài học tích hợp mục tiêu, từ vựng, ngữ pháp, bài đọc/đối thoại và bài tập.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Tương tác chọn đáp án và nhận phản hồi tức thì</p>
                  <p>• Luyện phát âm cùng công cụ AudioPronounce</p>
                  <p>• Luyện phản xạ nhanh với GameZone 60s</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <Link href="/courses" className="text-xs font-bold text-purple-700 hover:underline">
                    Khám phá bài học →
                  </Link>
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
                Chương Trình Tiếng Đức: A1 – A2
              </h2>
            </div>
            <Link href="/learn/german" className="mt-4 md:mt-0">
              <Button variant="outline" className="gap-1.5 text-xs font-semibold">
                <span>Xem chi tiết lộ trình tiếng Đức</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                code: "A1",
                label: "Mới bắt đầu",
                status: "Đã phát hành & Xem trước",
                tag: "A1.1, A1.2 (8 bài) + Wave 1 (5 bài)",
                href: "/courses?lang=de&level=A1",
              },
              {
                code: "A2",
                label: "Sơ cấp",
                status: "Đã phát hành & Xem trước",
                tag: "A2.1, A2.2 (8 bài) + Wave 1 (2 bài)",
                href: "/courses?lang=de&level=A2",
              },
              {
                code: "B1",
                label: "Trung cấp",
                status: "Du học nghề",
                tag: "B1 Ausbildung (2 bài học)",
                href: "/courses?lang=de&level=B1",
              },
              {
                code: "B2",
                label: "Trung cao cấp",
                status: "Chuyên sâu",
                tag: "B2 Công sở (1 bài học)",
                href: "/courses?lang=de&level=B2",
              },
            ].map((level) => (
              <Link key={level.code} href={level.href} className="group">
                <div className="h-full rounded-xl border border-amber-200 bg-white p-4 shadow-2xs hover:border-amber-400 hover:shadow-xs transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-extrabold text-xl text-amber-700">{level.code}</span>
                      <Badge variant="outline" className="text-[10px] py-0 border-amber-300 text-amber-800">
                        {level.status}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-700">{level.label}</p>
                  </div>
                  <div className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2 font-mono flex items-center justify-between">
                    <span>{level.tag}</span>
                    <ArrowRight className="h-3 w-3 text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </Link>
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
                <span>🇨🇳 HSK 3.0, TOCFL & HSK Legacy</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Chương Trình Tiếng Trung Chuẩn Quốc Tế
              </h2>
            </div>
            <Link href="/learn/chinese" className="mt-4 md:mt-0">
              <Button variant="outline" className="gap-1.5 text-xs font-semibold">
                <span>Xem chi tiết lộ trình tiếng Trung</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              {
                code: "HSK 3.0 L1",
                label: "Chuẩn mới 2025",
                badge: "Bản xem trước",
                tag: "Gặp gỡ đầu tiên (2 bài)",
                href: "/courses?lang=zh&fw=hsk_3_0&level=1",
              },
              {
                code: "HSK 3.0 L2",
                label: "Chuẩn mới 2025",
                badge: "Bản xem trước",
                tag: "Đi lại & học tập (2 bài)",
                href: "/courses?lang=zh&fw=hsk_3_0&level=2",
              },
              {
                code: "TOCFL L1",
                label: "Đài Loan Band A",
                badge: "Bản xem trước",
                tag: "Thông tin cá nhân (2 bài)",
                href: "/courses?lang=zh&fw=tocfl&level=1",
              },
              {
                code: "TOCFL L2",
                label: "Đài Loan Band A",
                badge: "Bản xem trước",
                tag: "Đi lại & sinh hoạt (2 bài)",
                href: "/courses?lang=zh&fw=tocfl&level=2",
              },
              {
                code: "HSK 1 Legacy",
                label: "HSK 2.0 Nhập môn",
                badge: "Đã phát hành",
                tag: "Pinyin & 150 từ (4 bài)",
                href: "/courses?lang=zh&fw=hsk_legacy&level=HSK+1",
              },
              {
                code: "HSK 2 Legacy",
                label: "HSK 2.0 Sơ cấp",
                badge: "Đã phát hành",
                tag: "Thời tiết & đi lại (4 bài)",
                href: "/courses?lang=zh&fw=hsk_legacy&level=HSK+2",
              },
            ].map((level) => (
              <Link key={level.code} href={level.href} className="group">
                <div className="h-full rounded-xl border border-red-200 bg-white p-4 shadow-2xs hover:border-red-400 hover:shadow-xs transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-extrabold text-base text-red-700">{level.code}</span>
                      <Badge variant="outline" className="text-[10px] py-0 border-red-300 text-red-800">
                        {level.badge}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-700">{level.label}</p>
                  </div>
                  <div className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2 font-mono flex items-center justify-between">
                    <span className="truncate">{level.tag}</span>
                    <ArrowRight className="h-3 w-3 text-red-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                </div>
              </Link>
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
                Những chương trình nào hiện có bài học thực tế?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Hệ thống hỗ trợ 6 chương trình chính: Tiếng Đức CEFR (A1, A2, B1, B2), Tiếng Trung HSK 3.0 (Level 1 & 2), TOCFL Đài Loan (Level 1 & 2 Band A) và HSK 2.0 Legacy (HSK 1–4). Mỗi thẻ khóa học hiển thị chính xác số module và số bài học có thể mở học ngay.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Sự khác biệt giữa HSK 3.0 và HSK 2.0 (Legacy) là gì?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                HSK 3.0 là chuẩn khảo thí mới nhất phân chia thành 9 cấp độ (Level 1–9) với yêu cầu ngữ pháp và vốn từ mở rộng. HSK 2.0 là khung truyền thống 6 cấp độ. Tại ChMany, hai chương trình này được tách riêng biệt trong danh mục và lộ trình.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                TOCFL Level 1 và Level 2 có bị gộp chung không?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Không. TOCFL Level 1 (Thông tin cá nhân) và Level 2 (Đi lại và sinh hoạt) được tổ chức thành hai khóa học độc lập, sử dụng chữ Hán Phồn thể và từ vựng thông dụng tại Đài Loan.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Các bài học bản xem trước (Preview) có học được không?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Có. Bạn có thể mở trực tiếp các bài học xem trước để trải nghiệm hội thoại, từ vựng, ngữ pháp và làm bài tập tương tác. Các bài học này được gắn nhãn Preview rõ ràng để ghi nhận nội dung đang tiếp tục hoàn thiện thẩm định.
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
            Khám phá 18 khóa học và hàng trăm bài học tương tác tiếng Đức và tiếng Trung.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/courses">
              <Button size="lg" className="bg-white text-primary hover:bg-slate-100 font-bold px-8 shadow-lg">
                Xem toàn bộ khóa học
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
