import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Clock3,
  XCircle,
  ShieldAlert,
  FileCheck,
} from "lucide-react";

export const metadata = {
  title: "Trạng thái tính năng",
  description:
    `Báo cáo minh bạch về các tính năng đang hoạt động, đang phát triển và chưa khả dụng trên nền tảng ${siteConfig.name}.`,
};

const featureGroups = [
  {
    title: "Đang hoạt động & Đã kiểm thử",
    statusBadge: "Available & Verified",
    badgeTone: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: CheckCircle2,
    tone: "border-emerald-200 bg-emerald-50/70 text-emerald-950",
    description: "Các tính năng đang vận hành thực tế trên nền tảng và cơ sở dữ liệu Supabase:",
    items: [
      {
        title: "Bài học 4 chế độ & Học thử công khai",
        desc: "12 khóa học đã xuất bản (58 bài học): Tiếng Đức CEFR A1–B2, Tiếng Trung HSK 1–4 và TOCFL Band A–B. Khách vãng lai có thể học thử trực tiếp bài nhập môn Đức A1 và Trung HSK 1.",
      },
      {
        title: "Xác thực Supabase Auth, RLS & Lưu tiến độ bền vững",
        desc: "Tài khoản, tiến độ bài học, thẻ nhớ từ vựng SM-2, chuỗi ngày học (streak), điểm XP và phiên học 5 bước đồng bộ trực tiếp trên PostgreSQL (Supabase) có bảo vệ Row Level Security.",
      },
      {
        title: "Chấm điểm trắc nghiệm xác định trên máy chủ",
        desc: "Điểm số và thời gian làm bài được kiểm soát hoàn toàn trên máy chủ; đáp án và lời giải chỉ mở sau khi nộp bài.",
      },
      {
        title: "Kho 1.600+ từ vựng chuẩn hóa & SRS 4 chế độ",
        desc: "Tách biệt hoàn toàn Đức (der/die/das, IPA) và Trung (Giản thể, Phồn thể, Pinyin thanh điệu) với 4 chế độ ôn tập SM-2.",
      },
      {
        title: "Phản xạ 60s, Trung tâm Luyện tập & Công cụ tra cứu",
        desc: "12 dạng bài luyện tập chủ động sinh đề từ máy chủ, từ điển ngữ nghĩa, bảng chia động từ Đức và công cụ Pinyin/Hán tự.",
      },
      {
        title: "Chấm bài Viết & Nói bằng AI (Tùy chọn khi có API key)",
        desc: "Học viên có thể chủ động gửi bài viết hoặc bản ghi âm lên máy chủ để Google Gemini đánh giá theo Rubric tham khảo; nếu máy chủ chưa cấu hình API key, hệ thống giữ chế độ tự luyện cục bộ.",
      },
    ],
  },
  {
    title: "Đang mở rộng & Hoàn thiện",
    statusBadge: "In Progress",
    badgeTone: "bg-amber-100 text-amber-900 border-amber-300",
    icon: Clock3,
    tone: "border-amber-200 bg-amber-50/70 text-amber-950",
    description: "Các hạng mục đang tiếp tục làm dày học liệu hoặc hoàn thiện vận hành thương mại:",
    items: [
      {
        title: "Đề thi Mini-Mock chẩn đoán → Ngân hàng đề đầy đủ",
        desc: "18 đề thi thử hiện có từ 2–7 câu hỏi mỗi đề (gắn nhãn Mini-Mock chẩn đoán) và đang tiếp tục mở rộng số câu hỏi theo từng kỹ năng.",
      },
      {
        title: "Học liệu nâng cao (CEFR C1–C2, HSK 5–9, TOCFL Band C)",
        desc: "Các cấp độ sơ cấp và trung cấp (A1–B2, HSK 1–4, TOCFL A–B) đã xuất bản; học liệu nâng cao và khóa HSK 3.0 đầy đủ đang tiếp tục biên soạn.",
      },
      {
        title: "Giọng đọc AI (Gemini Neural TTS) & Audio phòng thu",
        desc: "Học viên đã đăng nhập sử dụng giọng đọc tổng hợp Gemini Neural TTS (có cache CDN) và tự động dự phòng Web Speech API. Audio thu âm trực tiếp từ người bản xứ đang bổ sung theo lộ trình.",
      },
      {
        title: "Gói Nâng cấp Vĩnh viễn (259.000đ) & Cổng VietQR/PayOS",
        desc: "Hạ tầng tạo đơn, đối soát chuyển khoản và webhook HMAC-SHA256 đã hoàn thiện; trạng thái mở hoặc tạm khóa cổng thanh toán hiển thị trực tiếp theo thời gian thực trên trang Bảng giá.",
      },
      {
        title: "Kênh hỗ trợ & Thông tin pháp nhân vận hành",
        desc: "Đang hoàn tất xác minh đầu mối liên hệ chính thức và thủ tục pháp lý trước khi mở bán đại trà.",
      },
    ],
  },
  {
    title: "Chưa khả dụng",
    statusBadge: "Not Available",
    badgeTone: "bg-slate-200 text-slate-800 border-slate-300",
    icon: XCircle,
    tone: "border-slate-200 bg-slate-50 text-slate-800",
    description: "Các tính năng chưa triển khai trong phiên bản hiện tại:",
    items: [
      {
        title: "Lưu trữ vĩnh viễn lịch sử bản ghi âm trên máy chủ",
        desc: "File ghi âm giọng nói phát lại cục bộ trên trình duyệt; khi gửi chấm AI sẽ xử lý tức thời và không lưu kho ghi âm dài hạn.",
      },
      {
        title: "Giáo viên chấm bài tự luận trực tiếp 1-1",
        desc: "Chưa mở dịch vụ giáo viên chấm tay hay kèm trực tiếp cho từng bài viết/bài nói của học viên.",
      },
      {
        title: "Đề thi ÖSD & TestDaF chính thức",
        desc: "Phân khu tiếng Đức hiện tập trung luyện theo định dạng Goethe-Zertifikat và telc Deutsch.",
      },
      {
        title: "Cấp chứng chỉ chính thức",
        desc: "Mọi điểm số và kết quả chỉ phục vụ tự học, không đại diện cho Goethe-Institut, telc, HSK/CLEC hay SC-TOP/TOCFL.",
      },
    ],
  },
];

const claimsAudit = [
  {
    feature: "Học thử miễn phí không cần đăng nhập",
    status: "Đang hoạt động",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    reality: "Mở công khai danh mục khóa học, lộ trình Đức/Trung và 2 bài học thử nhập môn (Đức A1 & Trung HSK 1).",
  },
  {
    feature: "Lưu tiến độ, SM-2 & Tự động lưu bài thi",
    status: "Đang hoạt động",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    reality: "Đồng bộ trực tiếp trên Supabase PostgreSQL với Row Level Security và RPC nguyên tử cho tài khoản đã đăng nhập.",
  },
  {
    feature: "Chấm điểm trắc nghiệm xác định trên máy chủ",
    status: "Đang hoạt động",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    reality: "Chấm điểm và khóa thời gian làm bài trên máy chủ; ẩn hoàn toàn đáp án trước khi nộp bài.",
  },
  {
    feature: "Đề thi thử quốc tế (Goethe / telc / HSK / TOCFL)",
    status: "Đang mở rộng",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    reality: "18 đề đã xuất bản hiện có 2–7 câu mỗi đề và được gắn nhãn rõ là Mini-Mock chẩn đoán; đang mở rộng ngân hàng câu hỏi.",
  },
  {
    feature: "Giọng đọc phát âm bản xứ",
    status: "Đang mở rộng",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    reality: "Sử dụng Gemini Neural TTS (có cache CDN) kèm dự phòng Web Speech API của trình duyệt; chưa có audio phòng thu riêng cho 1.744 từ.",
  },
  {
    feature: "Chấm bài Viết & Nói bằng AI theo Rubric",
    status: "Đang hoạt động (Tùy cấu hình)",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    reality: "Hỗ trợ gửi bài viết và bản ghi âm lên Google Gemini khi có API key và học viên bấm đồng ý; dự phòng tự kiểm tra cục bộ khi chưa bật AI.",
  },
  {
    feature: "Gói Pro Vĩnh Viễn 259.000đ (VietQR / PayOS)",
    status: "Theo trạng thái Bảng giá",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    reality: "Đã tích hợp tạo đơn, xác thực webhook HMAC-SHA256 và đối soát; trạng thái mở/tạm khóa hiển thị trực tiếp tại /pricing.",
  },
  {
    feature: "Lưu trữ lịch sử bản ghi âm luyện nói",
    status: "Chưa khả dụng",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
    reality: "Thu âm và nghe lại cục bộ trên trình duyệt; không lưu trữ dài hạn tệp âm thanh trên máy chủ.",
  },
  {
    feature: "Giáo viên nhận xét chuyên sâu 1-1",
    status: "Chưa khả dụng",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
    reality: "Chưa cung cấp dịch vụ giáo viên chấm bài hoặc phản hồi trực tiếp cho từng học viên.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="container max-w-5xl space-y-12 px-4 py-16 sm:px-8">
      {/* 1. HEADER */}
      <header className="mx-auto max-w-3xl space-y-4 text-center">
        <Badge variant="outline" className="text-xs px-3 py-1 font-semibold border-primary/30 text-primary">
          Minh Bạch Kỹ Thuật & Dữ Liệu
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Trạng Thái Tính Năng Thực Tế Của {siteConfig.name}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Chúng tôi cam kết công bố trung thực 100% năng lực kỹ thuật của hệ thống. Dưới đây là phân loại chi tiết
          giữa các tính năng <strong>đang hoạt động</strong>, <strong>đang phát triển</strong> và <strong>chưa khả dụng</strong>.
        </p>
      </header>

      {/* 2. THREE CLASSIFICATION CARDS */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {featureGroups.map((group) => {
          const Icon = group.icon;
          return (
            <section key={group.title} className={`rounded-2xl border p-6 flex flex-col justify-between ${group.tone}`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${group.badgeTone}`}>
                    <Icon className="h-3.5 w-3.5" />
                    <span>{group.statusBadge}</span>
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  {group.title}
                </h2>

                <p className="text-xs leading-relaxed opacity-85">
                  {group.description}
                </p>

                <div className="space-y-3 pt-2 border-t border-slate-200/60">
                  {group.items.map((item) => (
                    <div key={item.title} className="space-y-0.5">
                      <h3 className="text-xs font-bold text-slate-900">• {item.title}</h3>
                      <p className="text-[11px] leading-relaxed opacity-80 pl-2.5">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* 3. CLAIMS AUDIT TABLE */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-primary" />
            <span>Đối Chiếu 9 Tuyên Bố Tính Năng Trọng Tâm</span>
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Nhằm khắc phục hoàn toàn mọi sự nhầm lẫn giữa tài liệu quảng bá và trải nghiệm thực tế, bảng sau đối chiếu
            trực tiếp 9 tuyên bố tính năng được người học quan tâm nhất:
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-3 font-bold w-1/3">Tính năng đối chiếu</th>
                <th className="py-3 px-3 font-bold w-1/4">Phân loại thực tế</th>
                <th className="py-3 px-3 font-bold">Thực trạng kỹ thuật kiểm chứng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {claimsAudit.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-900">{row.feature}</td>
                  <td className="py-3 px-3">
                    <span className={`inline-block px-2 py-0.5 rounded-md font-bold text-[10px] border ${row.badgeColor}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[11px] leading-relaxed text-slate-600">{row.reality}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. LEGAL & INDEPENDENCE DISCLAIMER */}
      <section className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 text-amber-950 flex gap-3.5">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
        <div className="space-y-1.5 text-xs leading-relaxed">
          <h3 className="font-bold text-amber-900">Miễn trừ trách nhiệm & Tính chất độc lập</h3>
          <p>
            {siteConfig.name} là nền tảng tự học trực tuyến độc lập. Toàn bộ đề thi thử, câu hỏi trắc nghiệm và điểm số
            được xây dựng nhằm mục đích tự ôn luyện, không phải chứng chỉ chính thức và không bảo đảm kết quả tại các kỳ thi quốc tế.
            Nền tảng hoàn toàn không đại diện hay liên kết ủy quyền với Goethe-Institut, telc GmbH, TestDaF-Institut,
            Bộ Giáo dục Trung Quốc (CLEC/Hanban) hay Ủy ban Khảo thí Đài Loan (SC-TOP/TOCFL).
          </p>
        </div>
      </section>

      {/* 5. NAVIGATION LINKS */}
      <nav className="flex flex-wrap justify-center gap-5 text-xs sm:text-sm font-semibold">
        <Link className="text-primary hover:underline" href="/courses">
          Khám phá các khóa học →
        </Link>
        <Link className="text-primary hover:underline" href="/pricing">
          Trạng thái giá & thanh toán →
        </Link>
        <Link className="text-primary hover:underline" href="/privacy">
          Thông báo dữ liệu cá nhân →
        </Link>
        <Link className="text-primary hover:underline" href="/terms">
          Điều khoản sử dụng →
        </Link>
      </nav>
    </div>
  );
}
