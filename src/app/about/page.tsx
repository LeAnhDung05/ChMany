import { siteConfig } from "@/config/site";
import { GraduationCap, Target, HeartHandshake, Award } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container max-w-4xl px-4 py-16 sm:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Về Chúng Tôi – {siteConfig.name}
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Sứ mệnh đem lại nền tảng học tiếng Đức và tiếng Trung khoa học, hiệu quả và chuẩn mực nhất cho người Việt Nam.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary mx-auto flex items-center justify-center mb-4">
            <Target className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Mục Tiêu Rõ Ràng</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Mỗi bài học được thiết kế sát theo khung đề thi quốc tế: Goethe, telc, HSK và TOCFL.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-600 mx-auto flex items-center justify-center mb-4">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Đồng Hành Tận Tâm</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Hỗ trợ giải thích ngữ pháp bằng tiếng Việt dễ hiểu, kết hợp thuật toán ghi nhớ thông minh.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-600 mx-auto flex items-center justify-center mb-4">
            <Award className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Chuẩn Quốc Tế</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Hệ thống chấm điểm xác định, đề thi mô phỏng nghiêm ngặt giúp học viên tự tin vượt qua kỳ thi thực tế.
          </p>
        </div>
      </div>

      <div className="prose prose-slate max-w-none text-sm leading-relaxed text-slate-700 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Câu chuyện phát triển</h2>
        <p>
          Chúng tôi nhận thấy học viên Việt Nam học tiếng Đức và tiếng Trung thường gặp hai rào cản lớn:
          thiếu một lộ trình có cấu trúc khoa học và không có môi trường luyện đề thi thử bám sát đề thi thực tế với hệ thống chấm điểm tức thì.
        </p>
        <p>
          {siteConfig.name} được thành lập để giải quyết bài toán đó: cung cấp một nền tảng đồng nhất nhưng có hai phân hệ ngôn ngữ độc lập,
          giúp người học xây dựng nền tảng từ vựng vững chắc qua thuật toán lặp lại ngắt quãng (Spaced Repetition), hiểu rõ bản chất ngữ pháp
          và tự tin thử sức với các bài thi mô phỏng theo chuẩn quốc tế.
        </p>
      </div>
    </div>
  );
}

