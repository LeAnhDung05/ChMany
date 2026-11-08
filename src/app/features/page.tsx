import Link from "next/link";
import { siteConfig } from "@/config/site";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";

const featureGroups = [
  {
    title: "Đang khả dụng",
    icon: CheckCircle2,
    tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
    items: [
      "Một số khóa tiếng Đức A1–A2, tiếng Trung HSK 1–2 và TOCFL Level 1.",
      "Các bộ từ vựng, chủ điểm ngữ pháp, bài đọc và bài nghe đang có trong từng trang.",
      "Một số bài học có câu hỏi tương tác, đáp án và giải thích tiếng Việt.",
      "Thu âm và nghe lại trên thiết bị trong trang luyện nói; bản ghi không được tải lên máy chủ.",
    ],
  },
  {
    title: "Đang phát triển hoặc chưa xác minh",
    icon: Clock3,
    tone: "border-amber-200 bg-amber-50 text-amber-950",
    items: [
      "Xác thực Supabase, xác minh email, lưu hồ sơ và tiến độ bền vững.",
      "Mở rộng nội dung đủ mục tiêu, thực hành và giải thích cho từng cấp độ và kỹ năng.",
      "Đồng bộ tiến độ ôn từ vựng, bài làm và kết quả giữa các thiết bị.",
      "Đánh giá bài viết bằng AI chỉ hoạt động khi nhà cung cấp được cấu hình và người học đồng ý gửi bài.",
    ],
  },
  {
    title: "Chưa khả dụng",
    icon: XCircle,
    tone: "border-slate-200 bg-slate-50 text-slate-800",
    items: [
      "Chấm điểm hoặc nhận diện bài nói bằng AI.",
      "GameZone có lưu phiên, XP, thành tích hoặc phân tích học tập bền vững trong production.",
      "Gói Pro/VIP, thanh toán, kích hoạt thuê bao hoặc mua nội dung.",
      "Dịch vụ hỗ trợ và xử lý yêu cầu dữ liệu qua đầu mối liên hệ đã xác minh.",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <main className="container max-w-5xl space-y-10 px-4 py-16 sm:px-8">
      <header className="mx-auto max-w-3xl space-y-4 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Trạng thái tính năng của {siteConfig.name}</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Nội dung và khả năng lưu dữ liệu hiện khác nhau theo trang và môi trường triển khai. Xem số bài học thực tế trước khi bắt đầu; kết quả không phải chứng chỉ chính thức.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {featureGroups.map((group) => {
          const Icon = group.icon;
          return (
            <section key={group.title} className={`rounded-2xl border p-6 ${group.tone}`}>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
                <Icon aria-hidden="true" className="h-5 w-5" /> {group.title}
              </h2>
              <ul className="space-y-3 text-sm leading-relaxed">
                {group.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          );
        })}
      </div>

      <nav className="flex flex-wrap justify-center gap-5 text-sm">
        <Link className="font-semibold text-primary underline" href="/courses">Xem khóa học</Link>
        <Link className="font-semibold text-primary underline" href="/pricing">Trạng thái giá và thanh toán</Link>
        <Link className="font-semibold text-primary underline" href="/privacy">Thông báo dữ liệu cá nhân</Link>
      </nav>
    </main>
  );
}
