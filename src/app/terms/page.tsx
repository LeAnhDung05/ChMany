import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { AlertTriangle, BookOpen, ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: `Điều khoản sử dụng và phạm vi dịch vụ học tập trên ${siteConfig.name}.`,
};

export default function TermsPage() {
  return (
    <div className="container max-w-4xl space-y-8 px-4 py-12 sm:px-8">
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          <AlertTriangle className="h-4 w-4" /> Điều khoản sử dụng tạm thời
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Điều khoản sử dụng</h1>
        <p className="text-sm text-slate-600">Cập nhật: 07/12/2026</p>
        <p className="text-sm leading-relaxed text-slate-700">
          Các điều khoản này phản ánh đúng phạm vi tính năng đang vận hành của {siteConfig.name}. Danh tính pháp nhân
          vận hành và kênh liên hệ pháp lý chính thức vẫn đang hoàn thiện trước khi mở bán thương mại rộng rãi.
        </p>
      </header>

      <div className="space-y-7 text-sm leading-relaxed text-slate-700">
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-primary" /> 1. Phạm vi dịch vụ
          </h2>
          <p>
            Website cung cấp nội dung học và luyện tập tiếng Đức (CEFR A1–B2) và tiếng Trung (HSK 1–4, TOCFL Band A–B).
            Mức độ bao phủ khác nhau theo từng cấp độ; các cấp nâng cao (C1–C2, HSK 5–9, TOCFL Band C) đang tiếp tục bổ sung.
          </p>
          <p>
            Tài khoản, tiến độ học, thẻ từ vựng SRS và lịch sử bài làm được đồng bộ qua Supabase PostgreSQL. Các bài kiểm tra
            khảo thí ngắn được gắn nhãn rõ là Mini-Mock chẩn đoán; dịch vụ giáo viên chấm tự luận trực tiếp chưa mở.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <ShieldAlert className="h-5 w-5 text-primary" /> 2. Bài tập và kết quả học tập
          </h2>
          <p>
            Bài tập và đề luyện tập do nền tảng cung cấp nhằm mục đích tự học. Kết quả không phải chứng chỉ, kết
            quả thi chính thức hay bảo đảm đạt một kỳ thi. {siteConfig.name} hoạt động độc lập và không đại diện
            cho Goethe-Institut, telc, TestDaF, HSK/CLEC hoặc SC-TOP/TOCFL. Các tên chứng chỉ và tổ chức được
            nhắc đến chỉ để mô tả mục tiêu luyện tập.
          </p>
          <p>
            Chấm bài viết và bài nói bằng AI chỉ khả dụng khi máy chủ có cấu hình khóa API và người học chủ động bấm
            nút gửi bài đánh giá. Kết quả AI mang tính tham khảo sư phạm, có thể sai sót; bản ghi âm không lưu vĩnh viễn trên máy chủ.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">3. Tài khoản, dữ liệu và sử dụng phù hợp</h2>
          <p>
            Đăng ký và đăng nhập vận hành qua Supabase Auth. Người dùng chịu trách nhiệm bảo mật mật khẩu tài khoản
            cá nhân và tuân thủ quy định sử dụng hợp lệ.
          </p>
          <p>
            Người dùng không được phá hoại dịch vụ, truy cập trái phép vào dữ liệu của người khác, gửi nội dung
            vi phạm pháp luật hoặc sử dụng tài liệu cho mục đích gây hại. Các điều khoản này không giới hạn quyền
            bắt buộc của người tiêu dùng theo pháp luật Việt Nam.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">4. Giá và thanh toán</h2>
          <p>
            Hạ tầng gói Nâng cấp Vĩnh viễn (259.000đ) và VietQR/PayOS được kiểm soát trạng thái mở/khóa trực tiếp
            trên trang Bảng giá. Khi cổng thanh toán đang ở trạng thái tạm khóa hoặc chưa mở, người dùng không chuyển tiền
            ngoài quy trình xác nhận đơn hàng chính thức hiển thị trên ứng dụng.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">5. Sở hữu trí tuệ và liên hệ</h2>
          <p>
            Người dùng chỉ được sử dụng nội dung hiển thị cho mục đích học tập cá nhân, trừ khi có thông báo
            giấy phép khác. Không được sao chép hoặc phân phối lại nội dung có bản quyền của bên thứ ba.
          </p>
          <p>
            Tên pháp lý, địa chỉ và kênh liên hệ của đơn vị cung cấp dịch vụ chưa được xác nhận trong cấu hình
            hiện tại. Các thông tin này cần được bổ sung và kiểm duyệt pháp lý trước khi website được dùng để
            cung cấp dịch vụ thương mại.
          </p>
        </section>
      </div>
    </div>
  );
}
