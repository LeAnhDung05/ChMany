import { siteConfig } from "@/config/site";
import {
  BrainCircuit,
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  Award,
  Layers,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function FeaturesPage() {
  const features = [
    {
      icon: BrainCircuit,
      title: "Học Từ Vựng Thông Minh (SM-2 SRS)",
      description: "Thuật toán lặp lại ngắt quãng tự động tính toán thời gian sắp quên của từng từ để kích hoạt phiên ôn tập tối ưu.",
      points: ["Hỗ trợ danh từ tiếng Đức: der/die/das, số nhiều", "Hỗ trợ tiếng Trung: Giản thể, Phồn thể, Pinyin, Thanh điệu", "9 chế độ luyện tập từ flashcard đến trắc nghiệm"],
    },
    {
      icon: Award,
      title: "Phòng Thi Thử Chuẩn Quốc Tế",
      description: "Mô phỏng chân thực các kỳ thi Goethe-Zertifikat, telc, TestDaF, HSK 1-6 và TOCFL với đồng hồ đếm ngược.",
      points: ["Tự động lưu câu trả lời mỗi 15 giây", "Khôi phục trạng thái bài thi khi gặp sự cố mạng hoặc tải lại trang", "Chấm điểm xác định trên máy chủ, phân tích điểm yếu từng phần"],
    },
    {
      icon: Headphones,
      title: "Luyện Nghe Đa Tốc Độ",
      description: "Trình phát âm thanh chuyên dụng hỗ trợ tăng giảm tốc độ từ 0.75x đến 1.5x phù hợp với từng giai đoạn học tập.",
      points: ["Nghe giọng bản xứ chuẩn Đức & Trung", "Tùy chọn ẩn/hiện transcript", "Kiểm soát số lần nghe theo quy định bài thi"],
    },
    {
      icon: PenTool,
      title: "Xưởng Luyện Viết & Chấm Điểm Rubric",
      description: "Môi trường soạn thảo bài viết với bộ đếm ký tự, đếm từ và hướng dẫn dàn ý chi tiết.",
      points: ["Tự động lưu bản nháp theo thời gian thực", "Chấm điểm ước lượng theo tiêu chuẩn bài thi", "Giáo viên nhận xét và sửa lỗi chuyên sâu"],
    },
    {
      icon: Mic,
      title: "Luyện Nói Thu Âm Trực Tiếp",
      description: "Thu âm câu trả lời qua micro trình duyệt với các chủ đề thuyết trình, hội thoại và miêu tả tranh.",
      points: ["Ghi âm và nghe lại bài nói", "Lưu trữ lịch sử luyện nói", "Hỗ trợ AI phân tích độ trôi chảy và phát âm"],
    },
    {
      icon: Layers,
      title: "Kho Chuyên Đề Ngữ Pháp Khoa Học",
      description: "Tổng hợp các chủ điểm ngữ pháp cốt lõi giải thích bằng tiếng Việt với các bảng ví dụ minh họa trực quan.",
      points: ["Cấu trúc ngữ pháp tiếng Đức: 4 cách, V2, câu phụ Nebensatz", "Ngữ pháp tiếng Trung: Lượng từ, câu chữ 是/有, bổ ngữ", "Bài tập kiểm tra nhanh sau mỗi chủ điểm"],
    },
  ];

  return (
    <div className="container max-w-5xl px-4 py-16 sm:px-8">
      <div className="text-center mb-16">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Tính Năng Đột Phá Tại {siteConfig.name}
        </h1>
        <p className="mt-4 text-base text-slate-600 max-w-2xl mx-auto">
          Công nghệ EdTech tiên tiến được tối ưu hóa cho hành trình chinh phục tiếng Đức và tiếng Trung.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {features.map((feat) => {
          const Icon = feat.icon;
          return (
            <div key={feat.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:shadow-sm transition-all">
              <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{feat.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">{feat.description}</p>
              <div className="space-y-1.5 border-t border-slate-100 pt-3">
                {feat.points.map((pt) => (
                  <div key={pt} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

