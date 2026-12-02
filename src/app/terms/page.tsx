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
        <p className="text-sm text-slate-600">Cập nhật: 09/11/2026</p>
        <p className="text-sm leading-relaxed text-slate-700">
          Các điều khoản này phản ánh phạm vi tính năng có thể xác minh của {siteConfig.name}. Danh tính đơn vị
          vận hành và kênh liên hệ pháp lý chưa được xác nhận, nên đây chưa phải bộ điều khoản thương mại hoàn
          chỉnh.
        </p>
      </header>

      <div className="space-y-7 text-sm leading-relaxed text-slate-700">
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-primary" /> 1. Phạm vi dịch vụ
          </h2>
          <p>
            Website cung cấp nội dung luyện tập tiếng Đức và tiếng Trung ở một số cấp độ. Mức độ bao phủ nội dung
            còn hạn chế và khác nhau theo ngôn ngữ, cấp độ và kỹ năng. Thông tin khóa học không phải lời hứa rằng
            mọi cấp độ đã có giáo trình đầy đủ.
          </p>
          <p>
            Tính năng hiện có thể dùng gồm một số bài học, từ vựng, ngữ pháp, hoạt động đọc/nghe và trò chơi ở
            phạm vi được hiển thị trong ứng dụng. Chấm điểm bài nói, lưu tiến độ bền vững, xác minh email, hỗ trợ
            giáo viên và một số hoạt động GameZone chưa sẵn sàng hoặc chưa được xác minh đầy đủ.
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
            Bài viết tự chấm bằng AI chỉ khả dụng khi nhà cung cấp được cấu hình và người học chủ động đồng ý gửi
            nội dung. Kết quả AI là tham khảo, có thể sai. Bản ghi giọng nói được tạo tại trình duyệt; hiện không
            có chấm điểm giọng nói hoặc lưu bài nói trên máy chủ.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">3. Tài khoản, dữ liệu và sử dụng phù hợp</h2>
          <p>
            Quy trình tài khoản hiện chưa kết nối hệ thống định danh và xác minh email đã được xác nhận. Dữ liệu
            học có thể chỉ tồn tại trong bộ nhớ ứng dụng hoặc trình duyệt. Người dùng không nên dựa vào website
            như nơi lưu trữ duy nhất cho bài làm hoặc tiến độ quan trọng.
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
            Hiện không có gói trả phí hoặc quy trình thanh toán được xác nhận là hoạt động. Không chuyển tiền dựa
            trên thông tin giá, mã QR, tài khoản ngân hàng hoặc lời mời thanh toán hiển thị ngoài một quy trình
            mua hàng đã được công bố và xác minh chính thức. Khi có dịch vụ trả phí, điều kiện, giá cuối cùng,
            thuế, gia hạn, hủy và hoàn tiền sẽ được công bố trước khi đặt hàng.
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
