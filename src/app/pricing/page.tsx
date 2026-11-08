"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";

const statuses = [
  {
    title: "Đang có",
    icon: CheckCircle2,
    style: "text-emerald-700 bg-emerald-50 border-emerald-200",
    features: [
      "Mở các bài học và nội dung hiện có bằng tiếng Đức hoặc tiếng Trung.",
      "Ôn từ vựng, ngữ pháp, nghe và đọc khi cấp độ đó có dữ liệu.",
      "Bài tập ngắn có phản hồi ở một số hoạt động. Phiên thi thử và lưu kết quả hiện chưa khả dụng.",
    ],
  },
  {
    title: "Đang phát triển",
    icon: Clock3,
    style: "text-amber-800 bg-amber-50 border-amber-200",
    features: [
      "Mở rộng nội dung có kiểm duyệt cho Đức A1–A2, HSK 1–2 và TOCFL Level 1.",
      "Hoàn thiện đủ mục tiêu, bài tập và đáp án cho cả sáu kỹ năng.",
      "Lưu tiến độ học tập bền vững và kiểm thử quy trình tài khoản.",
    ],
  },
  {
    title: "Chưa khả dụng",
    icon: XCircle,
    style: "text-slate-700 bg-slate-50 border-slate-200",
    features: [
      "Gói trả phí Pro/VIP và mọi hình thức thanh toán trực tuyến.",
      "Chấm bài viết/nói bằng AI và tải tài liệu hoặc audio để học ngoại tuyến.",
    ],
  },
];

export default function PricingPage() {
  return (
    <main className="container max-w-5xl px-4 py-12 sm:px-8 space-y-8">
      <header className="mx-auto max-w-2xl space-y-3 text-center">
        <Badge variant="secondary">Thông tin tính năng</Badge>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          Trạng thái dịch vụ {siteConfig.name}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Hiện chưa mở bán gói trả phí. Chúng tôi sẽ công bố giá và quyền lợi sau khi
          xác minh thanh toán, lưu trữ tiến độ và phạm vi nội dung.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {statuses.map(({ title, icon: Icon, style, features }) => (
          <Card key={title} className="h-full border-slate-200">
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 rounded-lg border p-3 text-base ${style}`}>
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                {title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm leading-relaxed text-slate-700">
                {features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 text-center sm:p-7">
        <h2 className="text-lg font-bold text-slate-900">Tiếp tục với nội dung hiện có</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
          Số bài và loại hoạt động có thể khác nhau theo ngôn ngữ và cấp độ. Các mục
          đang xây dựng sẽ được mở khi nội dung và lưu tiến độ đã được kiểm chứng.
        </p>
        <Link href="/courses" className="mt-4 inline-flex">
          <Button>Khám phá khóa học</Button>
        </Link>
      </section>
    </main>
  );
}
