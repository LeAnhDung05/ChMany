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
              <span>Nền tảng học & thi thử Tiếng Đức & Tiếng Trung thế hệ mới</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-slate-900 leading-tight">
              Master a New Language. <br />
              <span className="bg-gradient-to-r from-primary via-indigo-600 to-secondary bg-clip-text text-transparent">
                Open a New World.
              </span>
            </h1>

            <p className="mt-6 text-lg text-slate-600 sm:text-xl max-w-2xl mx-auto leading-relaxed">
              Học tiếng Đức và tiếng Trung theo lộ trình khoa học, luyện tập mỗi ngày và chinh phục các kỳ thi quốc tế.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="gap-2 shadow-lg shadow-primary/25 font-semibold text-base">
                  <span>Bắt đầu học</span>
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
                  CEFR A1 – C2
                </Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                Tiếng Đức Chuẩn Châu Âu
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Chinh phục tiếng Đức bài bản từ con số 0. Làm chủ quán từ <strong>der, die, das</strong>, biến cách và vị trí động từ V2.
              </p>

              <div className="mt-6 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Chuẩn khung CEFR: A1, A2, B1, B2, C1, C2</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Đề thi thử: Goethe-Zertifikat, telc, ÖSD, TestDaF</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Luyện thi du học nghề (Ausbildung) & định cư Đức</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-amber-200/60 pt-4">
                <span className="text-xs font-semibold text-amber-800">
                  Lộ trình 6 cấp độ hoàn chỉnh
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
                  HSK 1–9 | TOCFL 1–6
                </Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 group-hover:text-red-800 transition-colors">
                Tiếng Trung HSK & TOCFL
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Học Hán ngữ toàn diện: Pinyin chuẩn Bắc Kinh, chữ Giản thể & Phồn thể, ngữ pháp câu chữ 是, 有 và trợ từ.
              </p>

              <div className="mt-6 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Khung HSK 3.0 mới nhất (HSK 1 đến HSK 9)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Chứng chỉ TOCFL Đài Loan (Band A, B, C)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Chuyển đổi Giản thể / Phồn thể & Pinyin tức thì</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-red-200/60 pt-4">
                <span className="text-xs font-semibold text-red-800">
                  Lộ trình HSK & TOCFL độc lập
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
              Một Tài Khoản Duy Nhất – Hai Hệ Thống Độc Lập
            </h2>
            <p className="mt-4 text-slate-600 text-base leading-relaxed">
              Bạn có thể học song song tiếng Đức và tiếng Trung trên cùng một tài khoản mà không sợ bị trộn lẫn tiến độ, lịch học hay điểm số.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-2">
                  <BrainCircuit className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Ghi Nhớ Siêu Tốc (SM-2 SRS)</CardTitle>
                <CardDescription>
                  Thuật toán lặp lại ngắt quãng khoa học tính toán chính xác thời điểm bạn sắp quên từ để nhắc nhở ôn tập.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Đánh giá Again / Hard / Good / Easy</p>
                  <p>• Hỗ trợ giống danh từ Đức der/die/das</p>
                  <p>• Hỗ trợ Pinyin & chữ Hán Giản/Phồn</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-2">
                  <Award className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Thi Thử Chấm Điểm Chuẩn Xác</CardTitle>
                <CardDescription>
                  Phòng thi mô phỏng nghiêm ngặt với đồng hồ đếm ngược, tự động lưu câu trả lời và phục hồi khi mất mạng.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Chấm điểm khách quan server-authoritative</p>
                  <p>• Báo cáo chi tiết từng kỹ năng Nghe/Đọc/Viết</p>
                  <p>• Phân tích điểm yếu và đề xuất bài ôn tập</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 mb-2">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">15 Dạng Bài Tập Tương Tác</CardTitle>
                <CardDescription>
                  Không chỉ có trắc nghiệm đơn thuần. Hệ thống bài tập đa dạng rèn luyện phản xạ ngữ pháp và từ vựng sâu sắc.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>• Điền từ vào chỗ trống & Nối cặp từ</p>
                  <p>• Sắp xếp trật tự câu theo quy tắc V2</p>
                  <p>• Luyện nghe âm thanh nhiều tốc độ (0.75x - 1.5x)</p>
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
                Lộ Trình Tiếng Đức Từ A1 Đến C2
              </h2>
            </div>
            <Link href="/learn/german" className="mt-4 md:mt-0">
              <Button variant="outline" className="gap-1.5 text-xs font-semibold">
                <span>Xem chi tiết lộ trình</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { code: "A1", label: "Mới bắt đầu", hours: "80h", tag: "Goethe A1" },
              { code: "A2", label: "Sơ cấp", hours: "120h", tag: "telc A2" },
              { code: "B1", label: "Trung cấp", hours: "180h", tag: "B1 Ausbildung" },
              { code: "B2", label: "Trung cao", hours: "240h", tag: "Goethe B2" },
              { code: "C1", label: "Cao cấp", hours: "300h", tag: "TestDaF" },
              { code: "C2", label: "Thành thạo", hours: "350h", tag: "C2 GDS" },
            ].map((level, idx) => (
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
                <span>🇨🇳 HSK 3.0 & TOCFL Đài Loan</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Lộ Trình Tiếng Trung Tiêu Chuẩn Quốc Tế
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
              { code: "HSK 1", label: "Nhập môn", words: "500 từ", tag: "Pinyin & 4 Thanh" },
              { code: "HSK 2", label: "Sơ cấp", words: "1272 từ", tag: "Đời sống hàng ngày" },
              { code: "HSK 3", label: "Trung cấp", words: "2245 từ", tag: "Giao tiếp tự tin" },
              { code: "HSK 4", label: "Trung cao", words: "3245 từ", tag: "Thảo luận chuyên đề" },
              { code: "HSK 5", label: "Nâng cao", words: "4316 từ", tag: "Đọc báo & Tiểu thuyết" },
              { code: "HSK 6+", label: "Tinh thông", words: "5456+ từ", tag: "Học thuật & Dịch thuật" },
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
                Tôi có thể học cả Tiếng Đức và Tiếng Trung trên cùng một tài khoản không?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Hoàn toàn được! Hệ thống của {siteConfig.name} được thiết kế theo kiến trúc song song độc lập.
                Bạn có thể chuyển đổi giữa Tiếng Đức và Tiếng Trung bất cứ lúc nào từ thanh điều hướng trên cùng.
                Tiến độ học tập, điểm số bài thi và kho từ vựng ôn tập của hai ngôn ngữ được phân tách hoàn toàn riêng biệt.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Bài thi thử (Mock Exam) được chấm điểm như thế nào?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Tất cả các bài thi trắc nghiệm khách quan (Nghe, Đọc, Ngữ pháp, Từ vựng) được chấm điểm xác định (deterministic) 100% trên máy chủ.
                Đáp án đúng không bao giờ được gửi về máy người dùng trước khi nộp bài để ngăn ngừa gian lận.
                Sau khi nộp bài, bạn sẽ nhận được báo cáo điểm tổng, điểm từng phần và giải thích chi tiết bằng tiếng Việt.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Hệ thống từ vựng SRS (Spaced Repetition) hoạt động ra sao?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Chúng tôi áp dụng thuật toán SuperMemo SM-2. Mỗi từ bạn học sẽ được lên lịch ôn tập dựa trên độ khó bạn đánh giá (Again, Hard, Good, Easy).
                Những từ bạn hay quên sẽ xuất hiện thường xuyên hơn, còn những từ bạn đã thuộc kỹ sẽ dãn cách dần (1 ngày, 6 ngày, 15 ngày, 30 ngày...).
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h4 className="font-semibold text-slate-900 text-sm">
                Tiếng Trung trên web hỗ trợ chữ Giản thể hay Phồn thể?
              </h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Hệ thống hỗ trợ cả hai! Trong phần Cài đặt tài khoản, bạn có thể chọn chữ Hán mặc định là Giản thể (phổ biến tại Trung Quốc đại lục và thi HSK) hoặc Phồn thể (phổ biến tại Đài Loan và thi TOCFL).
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
            Tham gia cùng hàng nghìn học viên Việt Nam đang học tiếng Đức và tiếng Trung mỗi ngày. Hoàn toàn miễn phí để bắt đầu.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-white text-primary hover:bg-slate-100 font-bold px-8 shadow-lg">
                Tạo tài khoản miễn phí
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

