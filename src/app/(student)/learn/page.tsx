"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Compass, GraduationCap } from "lucide-react";

export default function LearnIndexPage() {
  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Lộ Trình Học Ngôn Ngữ Bài Bản
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Tổ chức theo cấu trúc chuẩn: Nền tảng từ số 0 → Cấp độ → Khóa học → Module → Bài học tương tác 4 chế độ.
          </p>
        </div>
        <Link href="/study-plan">
          <Button variant="outline" size="sm" className="text-xs font-semibold gap-1.5">
            <GraduationCap className="h-4 w-4 text-primary" />
            <span>Tạo kế hoạch học cá nhân</span>
          </Button>
        </Link>
      </div>

      {/* START FROM ZERO FEATURED BANNER */}
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-indigo-200 px-3 py-1 text-[11px] font-bold text-primary">
            <Compass className="h-3.5 w-3.5" />
            <span>Start From Zero · Dành cho người chưa biết gì</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Lộ Trình Nhập Môn 12 Bước (Tự học không cần giáo viên)
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Học chuẩn phát âm, bảng chữ cái Umlaut / Pinyin 4 thanh điệu, quy tắc bút thuận, quán từ der/die/das và cấu trúc câu trước khi vào khóa chính thức.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/beginner?lang=de">
            <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold gap-1.5">
              <span>🇩🇪 Tiếng Đức từ số 0</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Link href="/beginner?lang=zh">
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold gap-1.5">
              <span>🇨🇳 Tiếng Trung từ số 0</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Dual Language Academies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* GERMAN PATH CARD */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">🇩🇪</span>
              <Badge variant="german" className="font-semibold text-xs">
                CEFR A1.1 – B2
              </Badge>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Phân Khu Tiếng Đức (CEFR)</h2>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Chương trình tách biệt chuẩn Hội đồng Châu Âu: Sơ cấp A1.1 – A2.2, Du học nghề B1 Ausbildung và Tiếng Đức Công sở B2.
            </p>

            <div className="mt-5 space-y-2 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>8 khóa học theo chủ đề giao tiếp, đời sống & nghề nghiệp</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Hệ thống màu quán từ der / die / das, số nhiều & 4 cách</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Phòng thi thử định dạng Goethe-Zertifikat & telc Deutsch</span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between">
            <Link href="/courses?lang=de" className="text-xs font-semibold text-amber-800 hover:underline">
              Danh mục khóa học →
            </Link>
            <Link href="/learn/german">
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white font-semibold gap-1 text-xs">
                <span>Vào lộ trình Tiếng Đức</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* CHINESE PATH CARD */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-red-400 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">🇨🇳</span>
              <Badge variant="chinese" className="font-semibold text-xs">
                HSK 1–4 · HSK 3.0 · TOCFL
              </Badge>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Phân Khu Tiếng Trung (HSK & TOCFL)</h2>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Phân lập tuyệt đối giữa chữ Hán Giản thể (HSK 2.0 & HSK 3.0 chuẩn mới) và chữ Hán Phồn thể Đài Loan (TOCFL Band A & B).
            </p>

            <div className="mt-5 space-y-2 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>10 khóa học: HSK 1–4, HSK 3.0 Level 1–2 & TOCFL Band A–B</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Hỗ trợ chuyển đổi Giản thể / Phồn thể, Pinyin & 4 thanh điệu</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Phòng thi thử định dạng HSK & TOCFL chuẩn hóa</span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between">
            <Link href="/courses?lang=zh" className="text-xs font-semibold text-red-800 hover:underline">
              Danh mục khóa học →
            </Link>
            <Link href="/learn/chinese">
              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white font-semibold gap-1 text-xs">
                <span>Vào lộ trình Tiếng Trung</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
