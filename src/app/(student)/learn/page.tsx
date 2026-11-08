"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Clock, BookOpen, Award, Sparkles } from "lucide-react";

export default function LearnIndexPage() {
  const { activeLanguage, setActiveLanguage } = useAuthStore();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Lộ Trình Học Ngôn Ngữ Chuẩn Quốc Tế
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Chọn lộ trình theo chuẩn khung năng lực Châu Âu CEFR (Tiếng Đức) hoặc HSK / TOCFL (Tiếng Trung).
        </p>
      </div>

      {/* Main Dual Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* GERMAN PATH CARD */}
        <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/50 via-white to-amber-50/20 p-6 shadow-sm hover:border-amber-400 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl">🇩🇪</span>
              <Badge variant="german" className="font-semibold text-xs">
                CEFR A1 – C2
              </Badge>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Tiếng Đức Chuẩn Châu Âu</h2>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Lộ trình 6 cấp độ từ A1 đến C2. Học chắc ngữ pháp giống danh từ der/die/das, các cách ngữ pháp và luyện thi Goethe, telc, TestDaF.
            </p>

            <div className="mt-6 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>6 cấp độ: A1 (Mới bắt đầu) đến C2 (Thành thạo)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Kho đề thi thử Goethe-Zertifikat & telc Deutsch</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Luyện thi chứng chỉ du học nghề & định cư Đức</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-amber-200/60 pt-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">Khung chuẩn Goethe & telc</span>
            <Link href="/learn/german">
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white font-semibold gap-1 text-xs">
                <span>Vào lộ trình Tiếng Đức</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* CHINESE PATH CARD */}
        <div className="rounded-2xl border-2 border-red-300 bg-gradient-to-br from-red-50/50 via-white to-red-50/20 p-6 shadow-sm hover:border-red-400 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl">🇨🇳</span>
              <Badge variant="chinese" className="font-semibold text-xs">
                HSK Legacy 1–6 | TOCFL Band A
              </Badge>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Tiếng Trung HSK & TOCFL</h2>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Lộ trình HSK hiện dùng nội dung theo khung truyền thống 2.0 cho các cấp đầu; HSK 3.0 chưa được xuất bản. TOCFL có một số nội dung Band A, hỗ trợ chữ Phồn thể, Giản thể và Pinyin.
            </p>

            <div className="mt-6 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>HSK truyền thống 2.0: nội dung hiện có còn giới hạn; HSK 3.0 đang phát triển</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>TOCFL Band A: một số bài nhập môn; Band B/C đang phát triển</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Tùy biến hiển thị Giản thể / Phồn thể / Pinyin</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-red-200/60 pt-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-red-800">Khung HSK Legacy 2.0 & TOCFL</span>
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

