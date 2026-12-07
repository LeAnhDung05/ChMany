import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { AlertTriangle, Eye, FileText, Lock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: `Thông báo về bảo vệ dữ liệu cá nhân và quyền riêng tư của người học trên ${siteConfig.name}.`,
};

export default function PrivacyPage() {
  return (
    <div className="container max-w-4xl space-y-8 px-4 py-12 sm:px-8">
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          <AlertTriangle className="h-4 w-4" />
          Thông báo quyền riêng tư tạm thời
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          Thông báo về dữ liệu cá nhân
        </h1>
        <p className="text-sm text-slate-600">Cập nhật: 07/12/2026</p>
        <p className="text-sm leading-relaxed text-slate-700">
          Tài liệu này mô tả trung thực cách {siteConfig.name} thu thập và bảo vệ dữ liệu học tập hiện tại.
          Lưu ý: thông tin pháp nhân vận hành và kênh tiếp nhận yêu cầu pháp lý chính thức vẫn đang hoàn thiện trước khi mở bán rộng rãi.
        </p>
      </header>

      <div className="space-y-7 text-sm leading-relaxed text-slate-700">
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Eye className="h-5 w-5 text-primary" /> Dữ liệu và cách sử dụng hiện tại
          </h2>
          <p>
            Khi bạn đăng ký và sử dụng {siteConfig.name}, hệ thống lưu trữ tên hiển thị, email đăng nhập, lựa chọn ngôn ngữ
            học, tiến độ bài học, lịch sử ôn tập từ vựng SRS, kết quả bài thi thử và điểm kinh nghiệm (XP) trên cơ sở dữ liệu
            PostgreSQL (Supabase) gắn với tài khoản của bạn.
          </p>
          <p>
            Trong phòng Luyện Nói, bản ghi âm được tạo cục bộ trên trình duyệt để bạn tự nghe lại và không lưu trữ vĩnh viễn
            trên máy chủ. Dữ liệu âm thanh hoặc bài viết chỉ được gửi đến nhà cung cấp AI (Google Gemini / OpenAI) khi máy chủ
            có cấu hình API key và bạn chủ động bấm nút yêu cầu chấm bài bằng AI.
          </p>
          <p>
            Không nhập thông tin định danh nhạy cảm (CCCD, mật khẩu ngân hàng, dữ liệu y tế) vào bài tập viết, nói hoặc khung chat AI.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Lock className="h-5 w-5 text-primary" /> Hạ tầng lưu trữ &amp; Bảo vệ dữ liệu
          </h2>
          <p>
            Hệ thống xác thực và lưu trữ vận hành trên Supabase (PostgreSQL 17, khu vực ap-southeast-1) với cơ chế bảo mật
            theo dòng dữ liệu (Row Level Security — RLS), bảo vệ phiên bằng cookie HttpOnly, và giới hạn quyền truy cập theo vai trò.
            Bạn có thể xem trạng thái xuất dữ liệu và yêu cầu xóa tài khoản trong trang Hồ sơ cá nhân.
          </p>
          <p>
            Trước khi mở dịch vụ thương mại đại trà, đơn vị vận hành cần công bố đầy đủ danh tính pháp lý, địa chỉ liên hệ,
            đầu mối tiếp nhận yêu cầu quyền của chủ thể dữ liệu và quy trình xử lý sự cố theo quy định pháp luật hiện hành.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-primary" /> Cơ sở pháp lý cần rà soát
          </h2>
          <p>
            Việc hoàn thiện thông báo và quy trình cần được rà soát theo Luật Bảo vệ dữ liệu cá nhân số
            91/2025/QH15 và Nghị định 356/2025/NĐ-CP, cùng quy định có liên quan tại thời điểm cung cấp dịch vụ.
            Hai văn bản này có hiệu lực từ ngày 01/01/2026. Thông tin này không phải xác nhận rằng sản phẩm đã
            tuân thủ các nghĩa vụ đó.
          </p>
        </section>

        <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <h2 className="flex items-center gap-2 font-bold">
            <FileText className="h-4 w-4" /> Trạng thái yêu cầu dữ liệu
          </h2>
          <p className="mt-2">
            Chưa có kênh liên hệ pháp lý đã xác minh để nhận yêu cầu truy cập, sửa, rút lại sự đồng ý hoặc xóa dữ
            liệu. Chủ thể vận hành phải bổ sung kênh này và kiểm thử quy trình trước khi mở đăng ký thương mại.
          </p>
        </section>
      </div>
    </div>
  );
}
