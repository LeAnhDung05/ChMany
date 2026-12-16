import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-card/85 text-muted-foreground">
      <div className="container px-4 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Col 1: Brand & Bio */}
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 mb-3 hover:opacity-90 transition-opacity" title={siteConfig.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteConfig.logo || "/images/logo.png"}
                alt={siteConfig.name}
                className="h-8 sm:h-9 w-auto object-contain dark:hidden"
              />
              <span className="hidden dark:inline-flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={siteConfig.logoIcon || "/images/logo-icon.png"}
                  alt=""
                  aria-hidden="true"
                  className="h-8 w-8 rounded-lg object-contain"
                />
                <span className="text-lg font-extrabold tracking-tight text-foreground">
                  {siteConfig.name}
                </span>
              </span>
            </Link>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Nền tảng học tập và luyện thi Tiếng Đức (CEFR A1–B2) và Tiếng Trung (HSK 3.0, HSK 2.0 & TOCFL Đài Loan) thiết kế chuyên biệt cho người học Việt Nam.
            </p>
          </div>

          {/* Col 2: Tiếng Đức */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              🇩🇪 Phân Khu Tiếng Đức
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/learn/german" className="hover:text-primary transition-colors">
                  Lộ trình CEFR A1 – B2
                </Link>
              </li>
              <li>
                <Link href="/exams?lang=de" className="hover:text-primary transition-colors">
                  Đề thi thử Goethe-Zertifikat
                </Link>
              </li>
              <li>
                <Link href="/exams?lang=de&track=telc" className="hover:text-primary transition-colors">
                  Đề thi thử telc Deutsch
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
              🇨🇳 Phân Khu Tiếng Trung
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/learn/chinese" className="hover:text-primary transition-colors">
                  Lộ trình HSK 1 – HSK 4
                </Link>
              </li>
              <li>
                <Link href="/learn/chinese?track=tocfl" className="hover:text-primary transition-colors">
                  Lộ trình TOCFL Đài Loan (Phồn thể)
                </Link>
              </li>
              <li>
                <Link href="/exams?lang=zh" className="hover:text-primary transition-colors">
                  Phòng thi thử HSK & TOCFL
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
                  Giới thiệu nền tảng
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-primary transition-colors">
                  Phương pháp học tập
                </Link>
              </li>
              <li>
                <Link href="/learning-resources" className="hover:text-primary transition-colors">
                  Kho tài liệu tham khảo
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
            Nền tảng học tập và luyện thi độc lập theo khung tham chiếu CEFR, HSK và TOCFL.
          </p>
        </div>
      </div>
    </footer>
  );
}
