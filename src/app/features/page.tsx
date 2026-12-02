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
    statusBadge: "Available & Production-Tested",
    badgeTone: "bg-emerald-100 text-emerald-800 border-emerald-300",
    icon: CheckCircle2,
    tone: "border-emerald-200 bg-emerald-50/70 text-emerald-950",
    description: "Các tính năng đã được kiểm chứng hoạt động thực tế trên giao diện học viên:",
    items: [
      {
        title: "Bài học tích hợp đối thoại & từ vựng",
        desc: "Các bài học tiếng Đức (A1–A2) và tiếng Trung (HSK 1–2, TOCFL Band A) có ngữ cảnh, bảng từ vựng, ký âm IPA / Pinyin kèm thanh điệu và giải thích tiếng Việt.",
      },
      {
        title: "Chấm điểm trắc nghiệm khách quan",
        desc: "Thuật toán tính điểm bài thi trắc nghiệm xác định theo tiêu chí chuẩn hóa, tự động hiển thị đáp án đúng và lời giải thích sư phạm ngay sau khi nộp bài.",
      },
      {
        title: "Flashcards từ vựng 4 chế độ cơ bản",
        desc: "Hỗ trợ 4 chế độ luyện tập thực tế: Từ sang nghĩa, Nghĩa sang từ, Điền từ vào chỗ trống và Nghe đoán từ.",
      },
      {
        title: "Thu âm và nghe lại cục bộ trên trình duyệt",
        desc: "Trong trang luyện nói, học viên có thể thu âm qua micro trình duyệt và nghe lại trên thiết bị. Dữ liệu âm thanh lưu tạm trong bộ nhớ trình duyệt, tuyệt đối không gửi lên máy chủ.",
      },
      {
        title: "Phản xạ từ vựng 60s & Trung tâm luyện tập",
        desc: "Luyện tập phản xạ nhanh 60 giây và 10 dạng bài tập chủ động (sắp xếp câu, điền khuyết, dịch câu, nghe chọn đáp án) trực tiếp từ kho học liệu.",
      },
      {
        title: "Tách biệt dữ liệu ngôn ngữ độc lập",
        desc: "Cách ly hoàn toàn giữa tiếng Đức (CEFR) và tiếng Trung (HSK/TOCFL), đảm bảo không lẫn lộn ngữ liệu, chuẩn đánh giá hay tiến độ.",
      },
    ],
  },
  {
    title: "Đang phát triển",
    statusBadge: "In Development",
    badgeTone: "bg-amber-100 text-amber-900 border-amber-300",
    icon: Clock3,
    tone: "border-amber-200 bg-amber-50/70 text-amber-950",
    description: "Các tính năng đang hoàn thiện hạ tầng kỹ thuật hoặc đang trong giai đoạn thử nghiệm:",
    items: [
      {
        title: "GameZone mini-game tương tác (Phiên chơi trực tuyến)",
        desc: "Sảnh trò chơi và ngân hàng câu hỏi cho Word Master, Sentence Builder, Listening Detective đã được xây dựng; phiên chơi trực tuyến trên môi trường triển khai đang tạm khóa để hoàn tất lưu trữ bền vững.",
      },
      {
        title: "Tự động lưu bài thi mỗi 15 giây (Autosave)",
        desc: "Hệ thống tự động lưu câu trả lời vào LocalStorage của trình duyệt mỗi 15 giây để phòng sự cố tải lại trang. Tính năng đồng bộ bản nháp lên cơ sở dữ liệu đám mây đa thiết bị đang phát triển.",
      },
      {
        title: "Khôi phục phiên làm bài thi (Session Recovery)",
        desc: "Tự động khôi phục câu trả lời từ LocalStorage khi cùng một trình duyệt mở lại đề thi; chưa hỗ trợ khôi phục qua tài khoản đám mây giữa các thiết bị khác nhau.",
      },
      {
        title: "Thuật toán lặp lại ngắt quãng SM-2",
        desc: "Cơ chế tính khoảng cách thời gian quên từ vựng dựa trên thuật toán SM-2; đang hoàn thiện lưu trữ lịch sử ôn tập bền vững trên cơ sở dữ liệu Supabase.",
      },
      {
        title: "Âm thanh giọng bản xứ chuẩn phòng thu",
        desc: "Hiện đang dùng bộ tổng hợp Web Speech API trên trình duyệt. Thư viện tệp âm thanh phòng thu chất lượng cao của người bản ngữ đang được biên soạn theo lộ trình.",
      },
      {
        title: "Hỗ trợ chấm viết AI theo Rubric thử nghiệm",
        desc: "Môi trường soạn thảo có dàn ý và bộ đếm từ; tính năng AI chấm thử nghiệm chỉ hoạt động khi có API key cấu hình và học viên chủ động đồng ý gửi bài.",
      },
      {
        title: "Xác thực Supabase Auth & Lưu tiến độ bền vững",
        desc: "Cấu hình phân quyền cơ sở dữ liệu, xác minh email và đồng bộ hóa tiến độ tài khoản đa thiết bị đang trong giai đoạn kiểm định bảo mật.",
      },
    ],
  },
  {
    title: "Chưa khả dụng",
    statusBadge: "Not Available",
    badgeTone: "bg-slate-200 text-slate-800 border-slate-300",
    icon: XCircle,
    tone: "border-slate-200 bg-slate-50 text-slate-800",
    description: "Các tính năng chưa được triển khai hoặc không hỗ trợ trong phiên bản hiện tại:",
    items: [
      {
        title: "SRS 9 chế độ luyện tập",
        desc: "Phiên bản hiện tại hỗ trợ 4 chế độ flashcard cốt lõi (Từ sang nghĩa, Nghĩa sang từ, Điền từ, Nghe đoán từ); các chế độ mở rộng hơn chưa triển khai.",
      },
      {
        title: "AI phân tích phát âm & nhận diện giọng nói",
        desc: "Nền tảng chưa tích hợp mô hình AI phân tích âm học, độ trôi chảy hay chấm điểm phát âm từ micro.",
      },
      {
        title: "Lưu trữ lịch sử bản ghi âm trên máy chủ",
        desc: "File ghi âm giọng nói hoàn toàn không được lưu trữ hoặc đồng bộ lên máy chủ đám mây.",
      },
      {
        title: "Giáo viên nhận xét chuyên sâu & chấm bài trực tiếp",
        desc: "Chưa mở dịch vụ giáo viên chấm bài tự luận hay cung cấp phản hồi trực tiếp cho từng học viên.",
      },
      {
        title: "Gói Pro/VIP, thanh toán & kích hoạt tự động",
        desc: "Chưa tích hợp cổng thanh toán VietQR hay chuyển khoản tự động; chưa mở bán bất kỳ gói dịch vụ có thu phí nào.",
      },
      {
        title: "Cấp chứng chỉ chính thức",
        desc: "Các bài thi và điểm số chỉ phục vụ tự học; không đại diện cho Goethe-Institut, telc, HSK hay TOCFL.",
      },
    ],
  },
];

const claimsAudit = [
  {
    feature: "SRS 9 chế độ luyện tập",
    status: "Chưa khả dụng",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
    reality: "Thực tế có 4 chế độ flashcards (Từ sang nghĩa, Nghĩa sang từ, Điền khuyết, Nghe chọn từ).",
  },
  {
    feature: "Mock exam autosave 15 giây",
    status: "Đang phát triển",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    reality: "Lưu bản nháp cục bộ vào LocalStorage trình duyệt mỗi 15 giây; chưa đồng bộ lên cơ sở dữ liệu đám mây.",
  },
  {
    feature: "Khôi phục phiên làm bài thi",
    status: "Đang phát triển",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    reality: "Khôi phục được trên cùng một trình duyệt qua LocalStorage; chưa hỗ trợ khôi phục liên thiết bị qua tài khoản.",
  },
  {
    feature: "Chấm điểm xác định trên máy chủ",
    status: "Đang hoạt động",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    reality: "Áp dụng cho các câu hỏi trắc nghiệm khách quan với đáp án và giải thích chuẩn; bài tự luận viết/nói chưa chấm tự động.",
  },
  {
    feature: "Nghe giọng bản xứ",
    status: "Đang phát triển",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    reality: "Hiện phát âm qua bộ tổng hợp Web Speech API trên trình duyệt; audio phòng thu người bản ngữ đang được biên tập.",
  },
  {
    feature: "Viết có lưu tự động & chấm theo rubric",
    status: "Đang phát triển",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    reality: "Có bộ đếm ký tự và gợi ý dàn ý; chấm điểm AI thử nghiệm chỉ kích hoạt khi có API key cấu hình và học viên đồng ý gửi bài.",
  },
  {
    feature: "Giáo viên nhận xét chuyên sâu",
    status: "Chưa khả dụng",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
    reality: "Chưa cung cấp dịch vụ giáo viên chấm bài hoặc phản hồi trực tiếp cho người học.",
  },
  {
    feature: "Lưu trữ lịch sử bản ghi âm luyện nói",
    status: "Chưa khả dụng",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
    reality: "Thu âm và nghe lại trực tiếp trên trình duyệt; không tải lên máy chủ và không lưu lịch sử bài nói.",
  },
  {
    feature: "AI phân tích phát âm & độ trôi chảy",
    status: "Chưa khả dụng",
    badgeColor: "bg-slate-100 text-slate-700 border-slate-300",
    reality: "Chưa tích hợp công nghệ AI nhận diện âm học hoặc phân tích phát âm qua micro.",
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
