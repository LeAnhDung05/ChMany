import Link from "next/link";
import { siteConfig } from "@/config/site";
import { GraduationCap, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-slate-50 text-slate-600">
      <div className="container px-4 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Col 1: Brand & Bio */}
          <div className="md:col-span-2">
            <Link href="/" className="inline-block mb-3 hover:opacity-90 transition-opacity" title={siteConfig.name}>
              <img
                src={siteConfig.logo || "/images/logo.png"}
                alt={siteConfig.name}
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Hệ thống học và luyện thi tiếng Đức & tiếng Trung chuẩn hóa quốc tế dành riêng cho người Việt.
              Đột phá với thuật toán ghi nhớ siêu tốc SRS, kho đề thi thử chuẩn Goethe, telc, HSK, TOCFL và chấm điểm tự động.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <span>Được xây dựng với</span>
              <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" />
              <span>dành cho cộng đồng học ngoại ngữ Việt Nam</span>
            </div>
          </div>

          {/* Col 2: Tiếng Đức */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              🇩🇪 Học Tiếng Đức
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/learn/german" className="hover:text-primary transition-colors">
                  Lộ trình CEFR A1 - C2
                </Link>
              </li>
              <li>
                <Link href="/exams?lang=de" className="hover:text-primary transition-colors">
                  Thi thử Goethe-Zertifikat
                </Link>
              </li>
              <li>
                <Link href="/exams?lang=de&track=telc" className="hover:text-primary transition-colors">
                  Thi thử telc Deutsch
                </Link>
              </li>
              <li>
                <Link href="/vocabulary?lang=de" className="hover:text-primary transition-colors">
                  Từ vựng giống danh từ der/die/das
                </Link>
              </li>
              <li>
                <Link href="/grammar?lang=de" className="hover:text-primary transition-colors">
                  Ngữ pháp tiếng Đức trọng điểm
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Tiếng Trung */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              🇨🇳 Học Tiếng Trung
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/learn/chinese" className="hover:text-primary transition-colors">
                  Lộ trình HSK 1 - 9 (Bản mới 3.0)
                </Link>
              </li>
              <li>
                <Link href="/learn/chinese?track=tocfl" className="hover:text-primary transition-colors">
                  Lộ trình TOCFL Đài Loan (Band A/B/C)
                </Link>
              </li>
              <li>
                <Link href="/exams?lang=zh" className="hover:text-primary transition-colors">
                  Thi thử HSK trực tuyến
                </Link>
              </li>
              <li>
                <Link href="/vocabulary?lang=zh" className="hover:text-primary transition-colors">
                  Từ vựng Hán tự & Pinyin
                </Link>
              </li>
              <li>
                <Link href="/reading?lang=zh" className="hover:text-primary transition-colors">
                  Luyện đọc Giản thể & Phồn thể
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Nền tảng & Pháp lý */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Thông tin & Hỗ trợ
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-primary transition-colors">
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-primary transition-colors">
                  Tính năng nổi bật
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-primary transition-colors">
                  Bảng giá & Gói học
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary transition-colors">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary transition-colors">
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary transition-colors">
                  Liên hệ & Trợ giúp
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {siteConfig.name}. Bảo lưu mọi quyền.</p>
          <p>
            Các bài thi thử được thiết kế độc lập phục vụ mục đích ôn tập và không đại diện cho chứng chỉ chính thức của Viện Goethe, telc GmbH hay CLEC.
          </p>
        </div>
      </div>
    </footer>
  );
}

