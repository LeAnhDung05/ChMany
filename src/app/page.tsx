import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Award,
  ArrowRight,
  CheckCircle2,
  BrainCircuit,
  BookOpen,
  PlayCircle,
  Volume2,
  GraduationCap,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-slate-50/60 py-10 lg:py-16">
        <div className="container px-4 sm:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm mb-5">
              <GraduationCap className="h-3.5 w-3.5 text-primary" />
              <span>Nền tảng học thuật Tiếng Đức (CEFR) & Tiếng Trung (HSK / TOCFL)</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-[52px] text-slate-900 leading-[1.15]">
              Làm Chủ Tiếng Đức & Tiếng Trung <br className="hidden sm:inline" />
              <span className="text-primary">Bài Bản Từ Nền Tảng Đến Khảo Thí</span>
            </h1>

            <p className="mt-5 text-base text-slate-600 sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Hệ thống bài học tương tác 4 chế độ, ôn tập từ vựng ngắt quãng SM-2 và bài luyện chuẩn hóa theo định dạng Goethe, telc, HSK 2.0/3.0 &amp; TOCFL Đài Loan.
            </p>

            {/* Primary Actions + Instant 1-Click Free Lesson Preview */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className={buttonVariants({ size: "lg", className: "gap-2 shadow-sm font-bold text-sm px-6" })}
              >
                <span>Tạo Tài Khoản Học Viên Miễn Phí</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/lessons/lesson_de_hello"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "font-semibold text-sm gap-2 bg-white border-slate-300 text-slate-800 hover:bg-slate-100 px-5",
                })}
              >
                <PlayCircle className="h-4 w-4 text-amber-600" />
                <span>Học thử Tiếng Đức A1</span>
              </Link>
              <Link
                href="/lessons/lesson_zh_pinyin"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "font-semibold text-sm gap-2 bg-white border-slate-300 text-slate-800 hover:bg-slate-100 px-5",
                })}
              >
                <PlayCircle className="h-4 w-4 text-red-600" />
                <span>Học thử Tiếng Trung HSK 1</span>
              </Link>
            </div>

            {/* Key Academic Metrics Bar */}
            <div className="mt-10 pt-8 border-t border-slate-200/70 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto text-center">
              <div>
                <div className="text-2xl font-extrabold text-slate-900">12</div>
                <div className="text-xs text-slate-500 mt-0.5">Khóa học đã xuất bản (+6 xem trước)</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-slate-900">58</div>
                <div className="text-xs text-slate-500 mt-0.5">Bài học chính thức (+15 xem trước)</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-slate-900">4 Chế độ</div>
                <div className="text-xs text-slate-500 mt-0.5">Lý thuyết · Hội thoại · Thẻ nhớ · Kiểm tra</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 whitespace-nowrap">Chuẩn Quốc Tế</div>
                <div className="text-xs text-slate-500 mt-0.5">Goethe · telc · HSK · TOCFL</div>
              </div>
            </div>
          </div>

          {/* TWO DISTINCT LANGUAGE ACADEMY CARDS */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 max-w-5xl mx-auto">
            {/* GERMAN CARD */}
            <div className="group relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all hover:border-amber-400 hover:shadow-md flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-3xl shrink-0">🇩🇪</span>
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
                        Khung Tham Chiếu Châu Âu
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                        Phân Khu Tiếng Đức (CEFR A1–B2)
                      </h2>
                    </div>
                  </div>
                  <Badge variant="german" className="font-semibold px-2.5 py-0.5 text-xs shrink-0 whitespace-nowrap">
                    8 Khóa học
                  </Badge>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Lộ trình bài bản dành cho người mới bắt đầu, du học nghề (Ausbildung) và làm việc tại Đức. Làm chủ giống danh từ <code className="text-blue-700 font-bold">der</code> / <code className="text-rose-700 font-bold">die</code> / <code className="text-emerald-700 font-bold">das</code> và 4 cách ngữ pháp.
                </p>

                <div className="mt-5 space-y-2 text-xs text-slate-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span><strong>Sơ cấp A1.1 – A2.2:</strong> Giao tiếp đời sống, mua sắm, y tế, nhà ở và hành chính</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span><strong>Trung cấp B1 – B2:</strong> Tiếng Đức phỏng vấn du học nghề và giao tiếp công sở</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span><strong>Luyện thi:</strong> Đề thi thử định dạng Goethe-Zertifikat & telc Deutsch</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link href="/courses?lang=de" className="text-xs font-bold text-amber-800 hover:underline">
                  Danh mục khóa học tiếng Đức →
                </Link>
                <Link
                  href="/learn/german"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "border-amber-300 text-amber-950 hover:bg-amber-50 gap-1 text-xs font-semibold",
                  })}
                >
                  <span>Lộ trình tiếng Đức</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* CHINESE CARD */}
            <div className="group relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all hover:border-red-400 hover:shadow-md flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-3xl shrink-0">🇨🇳</span>
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 block">
                        Chuẩn Đại Lục &amp; Đài Loan
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                        Phân Khu Tiếng Trung (HSK &amp; TOCFL)
                      </h2>
                    </div>
                  </div>
                  <Badge variant="chinese" className="font-semibold px-2.5 py-0.5 text-xs shrink-0 whitespace-nowrap">
                    10 Khóa học
                  </Badge>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Tách biệt rõ ràng giữa chương trình <strong>HSK 3.0 & HSK 2.0</strong> (Chữ Hán Giản thể) và <strong>TOCFL Đài Loan</strong> (Chữ Hán Phồn thể), tích hợp Pinyin chuẩn thanh điệu.
                </p>

                <div className="mt-5 space-y-2 text-xs text-slate-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span><strong>HSK 1 – HSK 4:</strong> Ngữ âm Pinyin, hội thoại thực tế và cấu trúc câu trọng điểm</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span><strong>HSK 3.0 (Mới):</strong> Kho từ vựng chuẩn thanh điệu đã xuất bản &amp; 2 khóa bài học xem trước</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span><strong>TOCFL Band A & B:</strong> Chữ Phồn thể chuyên biệt cho du học và làm việc tại Đài Loan</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link href="/courses?lang=zh" className="text-xs font-bold text-red-800 hover:underline">
                  Danh mục khóa học tiếng Trung →
                </Link>
                <Link
                  href="/learn/chinese"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "border-red-300 text-red-950 hover:bg-red-50 gap-1 text-xs font-semibold",
                  })}
                >
                  <span>Lộ trình tiếng Trung</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORE LEARNING METHODOLOGY */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="container px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Phương pháp học tập chủ động
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Chu Trình Học Tập Khép Kín Trong 20 Phút Mỗi Ngày
            </h2>
            <p className="mt-3 text-slate-600 text-sm leading-relaxed">
              Thay vì học vẹt danh sách từ rời rạc, mỗi bài học tại {siteConfig.name} kết hợp ngữ cảnh hội thoại, phân tích cấu trúc câu và phản xạ kiểm tra tức thì.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <Card className="border-slate-200 shadow-sm hover:border-slate-300 transition-all">
              <CardHeader className="pb-3">
                <div className="h-9 w-9 rounded-lg bg-indigo-50 flex items-center justify-center text-primary mb-2">
                  <BookOpen className="h-4 w-4" />
                </div>
                <CardTitle className="text-base">1. Bài học 4 chế độ</CardTitle>
                <CardDescription className="text-xs">
                  Chuyển đổi linh hoạt giữa Học lý thuyết, Đóng vai hội thoại, Thẻ nhớ nhanh và Kiểm tra cuối bài.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Link href="/courses" className="text-xs font-bold text-primary hover:underline">
                  Khám phá khóa học →
                </Link>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:border-slate-300 transition-all">
              <CardHeader className="pb-3">
                <div className="h-9 w-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 mb-2">
                  <BrainCircuit className="h-4 w-4" />
                </div>
                <CardTitle className="text-base">2. Từ vựng ngắt quãng SM-2</CardTitle>
                <CardDescription className="text-xs">
                  Tự động tính toán điểm rơi quên lãng để nhắc ôn tập đúng lúc, hỗ trợ đoán nghĩa và điền từ chủ động.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Link href="/vocabulary" className="text-xs font-bold text-emerald-700 hover:underline">
                  Mở kho từ vựng SRS →
                </Link>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:border-slate-300 transition-all">
              <CardHeader className="pb-3">
                <div className="h-9 w-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 mb-2">
                  <Volume2 className="h-4 w-4" />
                </div>
                <CardTitle className="text-base">3. Luyện phát âm & Viết câu</CardTitle>
                <CardDescription className="text-xs">
                  Giọng đọc AI Gemini tự nhiên (Kore &amp; Aoede) phát tức thì, thu âm nghe lại cục bộ và hỗ trợ thanh gõ Umlaut (ä, ö, ü, ß).
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Link href="/shadowing" className="text-xs font-bold text-amber-700 hover:underline">
                  Luyện phát âm Shadowing →
                </Link>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:border-slate-300 transition-all">
              <CardHeader className="pb-3">
                <div className="h-9 w-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 mb-2">
                  <Award className="h-4 w-4" />
                </div>
                <CardTitle className="text-base">4. Phòng thi thử khảo thí</CardTitle>
                <CardDescription className="text-xs">
                  Bài luyện theo định dạng khảo thí có đồng hồ đếm ngược, chấm trắc nghiệm tự động và giải thích đáp án từng câu.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Link href="/exams" className="text-xs font-bold text-purple-700 hover:underline">
                  Vào phòng thi thử →
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. GERMAN LEARNING PATHWAY PREVIEW */}
      <section className="py-16 bg-slate-50 border-t border-slate-200/80">
        <div className="container px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 text-amber-700 text-xs font-bold uppercase tracking-wider mb-1">
                <span>🇩🇪 Khung Chuẩn Châu Âu CEFR</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Lộ Trình Tiếng Đức Từ A1 Đến B2
              </h2>
            </div>
            <Link
              href="/learn/german"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "mt-3 md:mt-0 gap-1.5 text-xs font-semibold bg-white",
              })}
            >
              <span>Xem chi tiết lộ trình tiếng Đức</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                code: "A1",
                label: "Nhập môn & Giao tiếp cơ bản",
                status: "13 bài học tương tác",
                tag: "Chào hỏi, gia đình, mua sắm, giờ giấc",
                href: "/courses?lang=de&level=A1",
              },
              {
                code: "A2",
                label: "Sinh hoạt & Đời sống tại Đức",
                status: "10 bài học tương tác",
                tag: "Khám bệnh, thuê nhà, tàu xe, ngân hàng",
                href: "/courses?lang=de&level=A2",
              },
              {
                code: "B1",
                label: "Du học nghề (Ausbildung)",
                status: "6 bài học chuyên sâu",
                tag: "Hồ sơ xin việc, phỏng vấn, hợp đồng",
                href: "/courses?lang=de&level=B1",
              },
              {
                code: "B2",
                label: "Tiếng Đức Công sở & Học thuật",
                status: "5 bài học chuyên sâu",
                tag: "Thuyết trình, đàm phán, email thương mại",
                href: "/courses?lang=de&level=B2",
              },
            ].map((level) => (
              <Link key={level.code} href={level.href} className="group">
                <div className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-amber-400 hover:shadow-sm transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <span className="font-extrabold text-xl text-amber-700 whitespace-nowrap">{level.code}</span>
                      <Badge variant="outline" className="text-[10px] py-0.5 px-2 border-amber-200 bg-amber-50/60 text-amber-800 whitespace-nowrap shrink-0">
                        {level.status}
                      </Badge>
                    </div>
                    <p className="text-xs font-bold text-slate-900">{level.label}</p>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{level.tag}</p>
                  </div>
                  <div className="mt-4 text-[11px] font-semibold text-amber-800 border-t border-slate-100 pt-2.5 flex items-center justify-between">
                    <span>Mở khóa học {level.code}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CHINESE LEARNING PATHWAY PREVIEW */}
      <section className="py-16 bg-white border-t border-slate-200/80">
        <div className="container px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 text-red-700 text-xs font-bold uppercase tracking-wider mb-1">
                <span>🇨🇳 HSK 3.0 · TOCFL Đài Loan · HSK 2.0</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Lộ Trình Tiếng Trung Giản Thể & Phồn Thể
              </h2>
            </div>
            <Link
              href="/learn/chinese"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "mt-3 md:mt-0 gap-1.5 text-xs font-semibold",
              })}
            >
              <span>Xem chi tiết lộ trình tiếng Trung</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                code: "HSK 1",
                label: "Nhập môn Giản thể",
                badge: "Pinyin & 150 từ",
                tag: "Ngữ âm Pinyin, nét chữ cơ bản & hội thoại chào hỏi",
                href: "/courses?lang=zh&fw=hsk_legacy&level=HSK+1",
              },
              {
                code: "HSK 2",
                label: "Sơ cấp Giản thể",
                badge: "300 từ cốt lõi",
                tag: "Giao tiếp sinh hoạt hàng ngày, thời tiết & đi lại",
                href: "/courses?lang=zh&fw=hsk_legacy&level=HSK+2",
              },
              {
                code: "HSK 3–4",
                label: "Trung cấp HSK",
                badge: "Chữ Hán & Ngữ pháp",
                tag: "Cấu trúc câu chữ 把/被, thảo luận công việc & xã hội",
                href: "/courses?lang=zh&fw=hsk_legacy",
              },
              {
                code: "HSK 3.0 L1–2",
                label: "Khung chuẩn mới",
                badge: "Đề cương 9 bậc",
                tag: "Từ vựng và hội thoại ứng dụng theo chuẩn HSK 3.0 mới",
                href: "/courses?lang=zh&fw=hsk_3_0",
              },
              {
                code: "TOCFL L1–2",
                label: "Đài Loan Band A",
                badge: "Chữ Phồn thể",
                tag: "Tiếng Trung Phồn thể nền tảng cho du học Đài Loan",
                href: "/courses?lang=zh&fw=tocfl&level=1",
              },
              {
                code: "TOCFL Band B",
                label: "Đài Loan Trung cấp",
                badge: "Chữ Phồn thể",
                tag: "Đọc hiểu học thuật, phỏng vấn & môi trường công sở",
                href: "/courses?lang=zh&fw=tocfl",
              },
            ].map((level) => (
              <Link key={level.code} href={level.href} className="group">
                <div className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-red-400 hover:shadow-sm transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <span className="font-extrabold text-base text-red-700 whitespace-nowrap">
                        {level.code}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] py-0.5 px-2 border-red-200 bg-red-50/60 text-red-800 whitespace-nowrap shrink-0"
                      >
                        {level.badge}
                      </Badge>
                    </div>
                    <p className="text-xs font-bold text-slate-900">{level.label}</p>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{level.tag}</p>
                  </div>
                  <div className="mt-4 text-[11px] font-semibold text-red-700 border-t border-slate-100 pt-2.5 flex items-center justify-between">
                    <span>Xem khóa học {level.code}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-red-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION FOOTER BANNER */}
      <section className="bg-slate-900 py-14 text-white text-center">
        <div className="container px-4 sm:px-8 max-w-3xl mx-auto">
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            Bắt Đầu Lộ Trình Học Của Bạn Ngay Hôm Nay
          </h2>
          <p className="mt-3 text-slate-300 text-sm leading-relaxed">
            Làm bài kiểm tra xếp lớp nhanh (3 câu · ~60 giây) hoặc chọn ngay khóa học Tiếng Đức / Tiếng Trung phù hợp với mục tiêu của bạn.
          </p>
          <div className="mt-6 flex flex-wrap md:flex-nowrap items-center justify-center gap-3">
            <Link
              href="/onboarding"
              className={buttonVariants({
                size: "lg",
                className: "bg-primary hover:bg-primary/90 text-white font-bold px-5 text-sm",
              })}
            >
              Kiểm tra xếp lớp 60 giây
            </Link>
            <Link
              href="/register"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className: "border-slate-700 bg-slate-800 text-white hover:bg-slate-700 font-semibold px-5 text-sm",
              })}
            >
              Đăng ký miễn phí
            </Link>
            <Link
              href="/courses"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className: "border-slate-700 bg-slate-800 text-white hover:bg-slate-700 font-semibold px-5 text-sm",
              })}
            >
              Khám phá khóa học
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
