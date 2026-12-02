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
          <p className="text-sm leading-relaxed text-slate-600">Đã phát hành: Đức A1–A2, HSK 1–2 (khung truyền thống), TOCFL Band A (Level 1). Bản xem trước nội bộ: HSK 3.0 L1–L2 và TOCFL Level 2.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <Languages className="mb-4 h-7 w-7 text-primary" />
          <h2 className="mb-2 font-bold text-slate-900">Ngôn ngữ riêng biệt</h2>
          <p className="text-sm leading-relaxed text-slate-600">Khóa học, từ vựng và bài tập được gắn ngôn ngữ để giữ riêng dữ liệu Đức và Trung.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <BookOpen className="mb-4 h-7 w-7 text-primary" />
          <h2 className="mb-2 font-bold text-slate-900">Trạng thái minh bạch</h2>
          <p className="text-sm leading-relaxed text-slate-600">Một số chức năng, lưu tiến độ lâu dài và nội dung ở cấp độ nâng cao chưa sẵn sàng.</p>
        </article>
      </section>

      <section className="space-y-4 text-sm leading-relaxed text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">Phạm vi hiện tại</h2>
        <p>
          {siteConfig.name} có một số khóa học, bộ từ vựng, chủ điểm ngữ pháp, hoạt động nghe/đọc, bài tập và trò chơi.
          Mức độ bao phủ chưa phải giáo trình đầy đủ cho toàn bộ CEFR, HSK hoặc TOCFL; hãy xem số bài học và trạng thái tính năng hiển thị trước khi bắt đầu.
        </p>
        <p>
          Nội dung luyện tập không phải đề thi chính thức hay chứng chỉ. Đơn vị vận hành, thông tin liên hệ pháp lý,
          xác minh email, lưu tiến độ bền vững và các gói trả phí chưa được xác nhận.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <Link className="font-semibold text-primary underline" href="/courses">Xem các khóa học hiện có</Link>
          <Link className="font-semibold text-primary underline" href="/pricing">Xem trạng thái gói và thanh toán</Link>
          <Link className="font-semibold text-primary underline" href="/privacy">Thông báo dữ liệu cá nhân</Link>
        </div>
      </section>
    </div>
  );
}
