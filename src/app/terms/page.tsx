import { siteConfig } from "@/config/site";
import { BookOpen, Award, CreditCard, ShieldAlert, RotateCcw, CheckCircle } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="container max-w-4xl px-4 py-12 sm:px-8 space-y-8">
      {/* HEADER */}
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-primary">
          <BookOpen className="h-3.5 w-3.5 text-primary" />
          <span>Quy Chế Dịch Vụ & Điều Khoản Sử Dụng Nền Tảng ChMany</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Điều Khoản Dịch Vụ & Chính Sách Hội Viên
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Áp dụng cho mọi học viên và người dùng của {siteConfig.name}. Cập nhật mới nhất: Tháng 11/2026.
        </p>
      </div>

      <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 space-y-6 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-primary" />
            1. Chấp thuận điều khoản
          </h2>
          <p>
            Chào mừng Bạn đến với <strong>{siteConfig.name}</strong> (&quot;Nền tảng&quot;). Khi tạo tài khoản,
            truy cập bài học hoặc đăng ký gói dịch vụ Pro, Bạn đồng ý bị ràng buộc bởi các Điều khoản dịch vụ này.
            Nếu Bạn không đồng ý với bất kỳ nội dung nào, vui lòng ngừng sử dụng nền tảng.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="h-4 w-4 text-primary" />
            2. Tính chất độc lập của bài thi thử & Miễn trừ trách nhiệm
          </h2>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm space-y-2">
            <p className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-amber-700" />
              Thông báo pháp lý về các kỳ thi chứng chỉ quốc tế:
            </p>
            <p>
              Các bài thi thử, ngân hàng đề thi và tiêu chuẩn chấm điểm trên {siteConfig.name} được đội ngũ
              chuyên gia sư phạm Tiếng Đức và Tiếng Trung của chúng tôi nghiên cứu, mô phỏng theo cấu trúc chuẩn CEFR
              (Goethe-Zertifikat, telc Deutsch, TestDaF, ÖSD) và khung năng lực Hán ngữ quốc tế (HSK 1–9, TOCFL 1–6).
            </p>
            <p>
              <strong>{siteConfig.name} là tổ chức EdTech độc lập, KHÔNG trực thuộc và KHÔNG thay mặt cấp chứng chỉ chính thức</strong>{" "}
              của Viện Goethe (Goethe-Institut), telc GmbH, g.a.s.t. e.V. (TestDaF), CLEC (Trung tâm Hợp tác Giao lưu Ngôn ngữ),
              hoặc SC-TOP (Ủy ban Chỉ đạo Đánh giá Năng lực Hoa ngữ Đài Loan). Kết quả thi thử trên {siteConfig.name}
              chỉ có giá trị đánh giá năng lực học tập nội bộ và rèn luyện kỹ năng phòng thi.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-primary" />
            3. Điều khoản đăng ký gói học viên Chuyên Sâu Pro
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Phương thức thanh toán:</strong> Người dùng thanh toán trực tiếp qua chuyển khoản ngân hàng
              VietQR Napas 24/7 (hỗ trợ toàn bộ app ngân hàng Việt Nam) hoặc các cổng thanh toán điện tử được tích hợp.
            </li>
            <li>
              <strong>Kích hoạt tự động:</strong> Khi giao dịch chuyển khoản ghi đúng nội dung chuyển khoản hợp lệ
              (ví dụ: <code>CHMANY 839210</code>), hệ thống sẽ tự động đối soát qua Webhook và kích hoạt bản quyền
              Pro trong vòng 10–30 giây.
            </li>
            <li>
              <strong>Thời hạn bản quyền:</strong>
              <ul className="list-circle pl-5 pt-1 space-y-1">
                <li>Gói Pro Tháng: Có thời hạn 30 ngày kể từ thời điểm thanh toán thành công.</li>
                <li>Gói Pro Năm: Có thời hạn 365 ngày (12 tháng) kể từ thời điểm thanh toán thành công.</li>
              </ul>
            </li>
            <li>
              <strong>Không tự động trừ tiền âm thầm:</strong> Do áp dụng phương thức chuyển khoản VietQR chủ động,
              {siteConfig.name} <em>hoàn toàn không tự động trừ tiền trong tài khoản ngân hàng của Bạn khi hết hạn gói</em>.
              Bạn chỉ thanh toán gia hạn khi chủ động tạo lệnh mới.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-primary" />
            4. Chính sách Đổi / Trả & Hoàn tiền (Refund Policy)
          </h2>
          <p>
            Chúng tôi cam kết đảm bảo quyền lợi tối đa cho người học theo quy định của Luật Bảo vệ quyền lợi người tiêu dùng Việt Nam:
          </p>
          <div className="space-y-2">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs">Điều kiện được xem xét hoàn tiền:</h4>
              <p className="text-[11px] text-slate-600 mt-1">
                Trong vòng <strong>07 ngày</strong> kể từ ngày kích hoạt đơn hàng Pro, nếu nền tảng gặp sự cố kỹ thuật
                nghiêm trọng kéo dài quá 48 giờ liên tục khiến Bạn không thể truy cập khóa học hoặc đề thi,
                Bạn có quyền gửi yêu cầu hoàn tiền 100% đến hộp thư hỗ trợ.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs">Trường hợp không áp dụng hoàn tiền:</h4>
              <ul className="list-disc pl-4 text-[11px] text-slate-600 space-y-1 mt-1">
                <li>Học viên đã sử dụng gói Pro quá 07 ngày kể từ ngày thanh toán thành công.</li>
                <li>Học viên đã hoàn thành trên 50% số lượng bài thi thử hoặc đã thi thử trên 05 đề thi trọn vẹn.</li>
                <li>Tài khoản bị khóa do phát hiện hành vi chia sẻ tài khoản công khai hoặc gian lận can thiệp hệ thống.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            5. Sở hữu trí tuệ & Bản quyền nội dung
          </h2>
          <p>
            Toàn bộ chương trình giảng dạy, giáo án ngữ pháp, dữ liệu từ vựng kèm ví dụ minh họa,
            âm thanh mẫu, hình ảnh và mã nguồn Universal Game Engine thuộc quyền sở hữu trí tuệ của {siteConfig.name}.
            Người học chỉ được cấp quyền sử dụng cho mục đích học tập cá nhân phi thương mại.
          </p>
        </section>

        <section className="space-y-3 pt-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            6. Thông tin liên hệ hỗ trợ
          </h2>
          <p>
            Mọi thắc mắc hoặc yêu cầu trợ giúp kỹ thuật, hóa đơn hoặc hoàn phí xin vui lòng liên hệ:
          </p>
          <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs text-slate-800 space-y-1">
            <div><strong>Đơn vị chủ quản:</strong> {siteConfig.name} EdTech Vietnam</div>
            <div><strong>Hộp thư hỗ trợ học viên:</strong> hotro@chmany.edu.vn</div>
            <div><strong>Hotline kỹ thuật:</strong> (+84) 039 888 9999 (08:00 - 21:00 hàng ngày)</div>
          </div>
        </section>
      </div>
    </div>
  );
}
