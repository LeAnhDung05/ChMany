import { siteConfig } from "@/config/site";
import { ShieldCheck, Lock, Eye, FileText, UserCheck, AlertTriangle } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="container max-w-4xl px-4 py-12 sm:px-8 space-y-8">
      {/* HEADER */}
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-primary">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          <span>Tuân Thủ Nghị Định 13/2023/NĐ-CP Về Bảo Vệ Dữ Liệu Cá Nhân</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Chính Sách Bảo Mật & Thông Báo Xử Lý Dữ Liệu Cá Nhân
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Có hiệu lực từ ngày 01 tháng 01 năm 2026. Cập nhật lần cuối: Tháng 11/2026.
        </p>
      </div>

      <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 space-y-6 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            1. Nguyên tắc chung & Cam kết tuân thủ
          </h2>
          <p>
            Chào mừng bạn đến với <strong>{siteConfig.name}</strong> (&quot;Nền tảng&quot; hoặc &quot;Chúng tôi&quot;).
            Chính sách này thông báo đến Bạn (Chủ thể dữ liệu) cách thức Chúng tôi thu thập, xử lý,
            lưu trữ và bảo vệ dữ liệu cá nhân theo quy định của <strong>Nghị định số 13/2023/NĐ-CP</strong> của
            Chính phủ Việt Nam về bảo vệ dữ liệu cá nhân.
          </p>
          <p>
            Bằng việc đăng ký tài khoản hoặc sử dụng dịch vụ trên {siteConfig.name}, Bạn xác nhận đã đọc, hiểu
            và tự nguyện đồng ý cho phép {siteConfig.name} xử lý dữ liệu cá nhân theo các điều khoản nêu dưới đây.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" />
            2. Các loại dữ liệu cá nhân được thu thập
          </h2>
          <p>Chúng tôi chỉ thu thập dữ liệu cần thiết phục vụ trực tiếp cho hoạt động giảng dạy và học tập:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Dữ liệu định danh tài khoản:</strong> Họ và tên, địa chỉ email, ảnh đại diện,
              ngôn ngữ giao diện ưa thích (Tiếng Việt), tùy chọn hệ chữ Hán (Giản thể / Phồn thể), múi giờ học tập.
            </li>
            <li>
              <strong>Dữ liệu học tập & tiến độ:</strong> Các khóa học đã đăng ký (Tiếng Đức CEFR A1–C2 hoặc
              Tiếng Trung HSK/TOCFL), tiến độ hoàn thành bài học, kết quả ôn tập ngắt quãng (Spaced Repetition SM-2),
              chuỗi ngày học liên tục (Streak), điểm kinh nghiệm (XP) và danh hiệu GameZone.
            </li>
            <li>
              <strong>Dữ liệu thi thử & đánh giá:</strong> Nhật ký làm bài thi thử, câu trả lời trắc nghiệm,
              thời gian làm bài, bài làm Viết (Writing), bản thu âm bài Nói (Speaking) và điểm số chi tiết từng kỹ năng.
            </li>
            <li>
              <strong>Dữ liệu âm thanh & giọng nói:</strong> Các bản ghi âm phát âm khi Bạn chủ động cấp quyền micro
              trong phòng luyện nói hoặc thi thử. <em>Chúng tôi không ghi âm nền khi Bạn không tương tác tính năng Nói.</em>
            </li>
            <li>
              <strong>Dữ liệu giao dịch thanh toán:</strong> Mã đơn hàng, gói cước đăng ký (Gói Pro Tháng / Năm),
              số tiền, ngân hàng thụ hưởng, mã tham chiếu ngân hàng chuyển khoản VietQR.{" "}
              <em>{siteConfig.name} TUYỆT ĐỐI KHÔNG lưu trữ mật khẩu tài khoản ngân hàng, mã PIN hoặc mã OTP của Bạn.</em>
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lock className="h-4 w-4 text-primary" />
            3. Mục đích và phạm vi xử lý dữ liệu
          </h2>
          <p>Dữ liệu cá nhân chỉ được sử dụng cho các mục đích hợp pháp sau:</p>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>Cung cấp và duy trì dịch vụ học tập trực tuyến, đồng bộ hóa tiến độ bài học giữa các thiết bị.</li>
            <li>Cá nhân hóa lộ trình học tập, đề xuất từ vựng cần ôn tập dựa trên thuật toán ghi nhớ SM-2.</li>
            <li>Chấm điểm bài thi tự động và hỗ trợ giảng viên/AI chấm bài Viết và Nói có chiều sâu.</li>
            <li>Kích hoạt bản quyền gói Pro khi nhận được thanh toán chuyển khoản hợp lệ từ hệ thống ngân hàng.</li>
            <li>Ngăn chặn gian lận thi cử, tấn công bảo mật và lạm dụng tài nguyên hệ thống.</li>
            <li>Gửi thông báo tiến độ, nhắc nhở ôn tập hàng ngày và thông báo cập nhật đề thi mới.</li>
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            4. Biện pháp bảo vệ & Cam kết bảo mật
          </h2>
          <p>
            Chúng tôi áp dụng các tiêu chuẩn an toàn thông tin hiện đại nhằm ngăn chặn việc truy cập,
            tiết lộ hoặc phá hủy trái phép dữ liệu cá nhân:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Mã hóa toàn bộ đường truyền dữ liệu bằng giao thức SSL/TLS (HTTPS) chuẩn 256-bit.</li>
            <li>
              Cơ chế phân quyền dữ liệu hàng (Row Level Security - RLS) trên PostgreSQL/Supabase:
              mỗi học viên chỉ có quyền đọc và ghi dữ liệu của chính mình.
            </li>
            <li>
              Chữ ký số xác thực HMAC-SHA256 đối với mọi giao dịch chuyển khoản VietQR Napas và Webhook.
            </li>
            <li>
              Kiểm soát phân quyền nghiêm ngặt (RBAC): Chỉ đội ngũ quản trị viên và giảng viên được phân công
              mới có quyền xem xét bài làm để đánh giá chất lượng sư phạm.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            5. Quyền của Chủ thể dữ liệu (Điều 9 Nghị định 13/2023/NĐ-CP)
          </h2>
          <p>Theo luật định, Bạn được hưởng đầy đủ các quyền lợi sau đối với dữ liệu của mình trên {siteConfig.name}:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs mb-1">Quyền truy cập & Xem dữ liệu</h4>
              <p className="text-[11px] text-slate-600">
                Bạn có thể xem toàn bộ hồ sơ, bảng điểm thi và danh sách từ vựng bất kỳ lúc nào trong mục Hồ Sơ.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs mb-1">Quyền rút lại sự đồng ý & Xóa ghi âm</h4>
              <p className="text-[11px] text-slate-600">
                Bạn có quyền chủ động bấm nút &quot;Xóa Toàn Bộ Bản Ghi Âm Giọng Nói&quot; trong trang Cài Đặt Cá Nhân.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs mb-1">Quyền yêu cầu xóa tài khoản</h4>
              <p className="text-[11px] text-slate-600">
                Bạn có quyền yêu cầu xóa vĩnh viễn tài khoản và toàn bộ lịch sử học tập khỏi máy chủ hệ thống.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs mb-1">Quyền khiếu nại & Phản ánh</h4>
              <p className="text-[11px] text-slate-600">
                Mọi thắc mắc về quyền riêng tư xin gửi về hộp thư tiếp nhận: <code>hotro@chmany.edu.vn</code>.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3 pt-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            6. Thời gian lưu trữ dữ liệu
          </h2>
          <p>
            Dữ liệu cá nhân của Bạn được lưu trữ trong suốt thời gian tài khoản của Bạn hoạt động trên hệ thống.
            Nếu Bạn không đăng nhập hoặc sử dụng dịch vụ trong vòng 24 tháng liên tục và không có gói Pro đang hoạt động,
            chúng tôi có thể lưu trữ ở trạng thái ẩn hoặc xóa theo chu kỳ bảo trì hệ thống định kỳ.
          </p>
        </section>
      </div>
    </div>
  );
}
