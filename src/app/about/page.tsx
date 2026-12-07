import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { BookOpen, Languages, Target } from "lucide-react";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: `Giới thiệu nền tảng học tiếng Đức CEFR và tiếng Trung HSK/TOCFL tại ${siteConfig.name}.`,
};

export default function AboutPage() {
  return (
    <div className="container max-w-4xl space-y-10 px-4 py-16 sm:px-8">
      <header className="space-y-4 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Về {siteConfig.name}</h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600">
          Một nền tảng học và luyện tập tiếng Đức, tiếng Trung với nội dung hiển thị theo từng khóa học và cấp độ.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <Target className="mb-4 h-7 w-7 text-primary" />
          <h2 className="mb-2 font-bold text-slate-900">Nội dung theo cấp độ</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Đã xuất bản 12 khóa học (58 bài học, 1.600+ từ vựng): Tiếng Đức CEFR A1–B2, Tiếng Trung HSK 1–4 và TOCFL Band A–B. Các cấp cao hơn (C1–C2, HSK 5–9, TOCFL Band C) đang tiếp tục biên soạn.
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <Languages className="mb-4 h-7 w-7 text-primary" />
          <h2 className="mb-2 font-bold text-slate-900">Ngôn ngữ riêng biệt</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Khóa học, từ vựng, ngữ pháp, bài luyện và tiến độ được tách biệt hoàn toàn giữa hệ Tiếng Đức (CEFR) và Tiếng Trung (HSK / TOCFL).
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <BookOpen className="mb-4 h-7 w-7 text-primary" />
          <h2 className="mb-2 font-bold text-slate-900">Lưu trữ &amp; Minh bạch</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Tài khoản, tiến độ học, thẻ SRS và lịch sử bài làm được đồng bộ qua Supabase PostgreSQL &amp; Row Level Security. Một số đề thi thử hiện ở dạng Mini-Mock chẩn đoán.
          </p>
        </article>
      </section>

      <section className="space-y-4 text-sm leading-relaxed text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">Phạm vi hiện tại</h2>
        <p>
          {siteConfig.name} cung cấp bài học tương tác 4 chế độ, từ vựng lặp lại ngắt quãng SM-2, chuyên đề ngữ pháp,
          luyện 4 kỹ năng, mini-mock khảo thí và công cụ tra cứu cho Tiếng Đức (A1–B2) và Tiếng Trung (HSK 1–4, TOCFL Band A–B).
          Mức độ bao phủ ở các cấp độ cao hơn vẫn đang tiếp tục mở rộng.
        </p>
        <p>
          Nội dung luyện tập và điểm số chỉ phục vụ tự học, không phải đề thi chính thức hay chứng chỉ từ Goethe-Institut,
          telc, CLEC/HSK hay SC-TOP/TOCFL. Trạng thái cổng thanh toán trực tuyến và kênh liên hệ pháp lý được hiển thị công khai trên trang Bảng giá và Liên hệ.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <Link className="font-semibold text-primary underline" href="/courses">Xem các khóa học hiện có</Link>
          <Link className="font-semibold text-primary underline" href="/pricing">Xem trạng thái gói và thanh toán</Link>
          <Link className="font-semibold text-primary underline" href="/features">Xem báo cáo tính năng thực tế</Link>
          <Link className="font-semibold text-primary underline" href="/privacy">Thông báo dữ liệu cá nhân</Link>
        </div>
      </section>
    </div>
  );
}
