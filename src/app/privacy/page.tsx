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
        <p className="text-sm text-slate-600">Cập nhật: 09/11/2026</p>
        <p className="text-sm leading-relaxed text-slate-700">
          Tài liệu này mô tả những gì hiện có thể xác minh trong {siteConfig.name}. Đây chưa phải thông báo pháp lý
          hoàn chỉnh: chủ thể vận hành, địa chỉ và kênh liên hệ chính thức chưa được xác nhận. Dịch vụ chưa sẵn sàng
          cho việc thu phí hoặc xử lý dữ liệu nhạy cảm.
        </p>
      </header>

      <div className="space-y-7 text-sm leading-relaxed text-slate-700">
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Eye className="h-5 w-5 text-primary" /> Dữ liệu và cách sử dụng hiện tại
          </h2>
          <p>
            Các trang học tập có thể xử lý tên, email, lựa chọn ngôn ngữ, câu trả lời luyện tập và tiến độ trong
            phiên sử dụng. Bản ghi đăng nhập và dữ liệu học hiện dựa trên kho lưu trữ trong bộ nhớ ứng dụng hoặc
            trình duyệt; chưa có cơ sở để cam kết lưu trữ lâu dài, đồng bộ giữa thiết bị, thời hạn xóa hay khả năng
            khôi phục sau khi phiên máy chủ kết thúc.
          </p>
          <p>
            Trang luyện nói thu âm cục bộ trong trình duyệt để người học nghe lại. Bản ghi không được gửi lên máy
            chủ bởi tính năng này và sẽ mất khi rời trang. Chấm điểm giọng nói chưa được tích hợp. Bài viết chỉ
            được gửi đến nhà cung cấp AI khi dịch vụ đó được cấu hình và người học chủ động bật lựa chọn đồng ý;
            hiện trạng cấu hình phải được kiểm tra lại theo môi trường triển khai.
          </p>
          <p>
            Ứng dụng chưa có tích hợp thanh toán hoạt động. Không nhập dữ liệu tài chính, thông tin định danh nhạy
            cảm hoặc nội dung cá nhân không cần thiết vào bài tập.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Lock className="h-5 w-5 text-primary" /> Nhà cung cấp và bảo vệ dữ liệu
          </h2>
          <p>
            Môi trường hiện tại chưa xác nhận kết nối cơ sở dữ liệu Supabase thật; một số cấu hình dùng giá trị dự
            phòng và dữ liệu demo trong bộ nhớ. Vì vậy {siteConfig.name} chưa thể xác nhận các tuyên bố về RLS,
            mã hóa lưu trữ, kiểm soát truy cập, sao lưu, thời hạn lưu giữ hoặc xóa dữ liệu trên máy chủ.
          </p>
          <p>
            Trước khi mở dịch vụ thương mại, đơn vị vận hành cần công bố danh tính pháp lý, địa chỉ, đầu mối tiếp
            nhận yêu cầu, mục đích và căn cứ xử lý, nhà cung cấp nhận dữ liệu, thời hạn lưu giữ, cách thực hiện
            quyền của chủ thể dữ liệu và quy trình xử lý sự cố. Không coi việc truy cập website là sự đồng ý mặc
            định cho mọi hoạt động xử lý dữ liệu.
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
