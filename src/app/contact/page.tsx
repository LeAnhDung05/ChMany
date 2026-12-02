import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { AlertTriangle, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Liên hệ & Hỗ trợ",
  description: `Trạng thái kênh liên hệ và hỗ trợ người học của ${siteConfig.name}.`,
};

export default function ContactPage() {
  return (
    <div className="container max-w-3xl space-y-8 px-4 py-16 sm:px-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Liên hệ và hỗ trợ</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Kênh hỗ trợ của {siteConfig.name} chưa được kết nối. Biểu mẫu liên hệ sẽ không gửi dữ liệu cho đến khi có dịch vụ nhận tin thật.
        </p>
      </header>

      <section className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
        <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="space-y-2 text-sm leading-relaxed">
          <h2 className="font-bold">Chưa có đầu mối liên hệ đã xác minh</h2>
          <p>
            Chưa có email, số điện thoại hoặc địa chỉ của đơn vị vận hành được xác nhận trong cấu hình. Vì vậy
            không hiển thị thông tin liên lạc giả và không nhận nội dung cá nhân qua biểu mẫu chưa kết nối.
          </p>
          <p className="flex items-center gap-2 text-xs text-amber-900">
            <Mail aria-hidden="true" className="h-4 w-4" /> Kênh nhận yêu cầu hỗ trợ: chưa khả dụng.
          </p>
        </div>
      </section>

      <nav className="flex flex-wrap gap-4 text-sm">
        <Link className="font-semibold text-primary underline" href="/courses">Xem khóa học</Link>
        <Link className="font-semibold text-primary underline" href="/privacy">Thông báo dữ liệu cá nhân</Link>
        <Link className="font-semibold text-primary underline" href="/pricing">Trạng thái giá và thanh toán</Link>
      </nav>
    </div>
  );
}
