"use client";

import { useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { isUserPro } from "@/lib/subscription";
import {
  Check,
  Sparkles,
  Crown,
  HelpCircle,
  Zap,
  Flame,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Headphones,
  Award,
} from "lucide-react";

export default function PricingPage() {
  const { user } = useAuthStore();
  const [selectedCycle, setSelectedCycle] = useState<"monthly" | "yearly">("yearly");
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  const hasPro = isUserPro(user);

  return (
    <div className="container max-w-5xl px-4 py-12 sm:px-8 space-y-12">
      {/* HEADER */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />
          <span>Bảng Giá Minh Bạch & Tiết Kiệm</span>
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Nâng Cấp Gói Học VIP Pro
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Đầu tư hiệu quả cho kỳ thi chứng chỉ quốc tế. Một tài khoản mở khóa trọn vẹn cả hai ngôn ngữ Tiếng Đức (A1-C2) & Tiếng Trung (HSK & TOCFL).
        </p>

        {/* BILLING TOGGLE */}
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 mt-2">
          <button
            onClick={() => setSelectedCycle("monthly")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              selectedCycle === "monthly"
                ? "bg-white text-primary shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Theo Tháng
          </button>
          <button
            onClick={() => setSelectedCycle("yearly")}
            className={`relative px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              selectedCycle === "yearly"
                ? "bg-primary text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Theo Năm</span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-red-600 text-[10px] font-black text-white px-2 py-0.5">
              <Flame className="h-2.5 w-2.5 fill-white" />
              -38%
            </span>
          </button>
        </div>
      </div>

      {/* PRICING CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* FREE TIER */}
        <Card className="border-slate-200 shadow-xs flex flex-col justify-between rounded-2xl bg-white">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl font-bold">Gói Cơ Bản (Free)</CardTitle>
              <Badge variant="outline" className="text-xs">Mặc định</Badge>
            </div>
            <CardDescription className="text-xs text-slate-500">
              Khởi động làm quen với phương pháp học của {siteConfig.name}.
            </CardDescription>
            <div className="mt-4 pt-2 border-t border-slate-100">
              <span className="text-4xl font-black text-slate-900">0đ</span>
              <span className="text-xs text-slate-500 ml-1">/ vĩnh viễn</span>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 text-xs text-slate-700">
            <div className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Toàn bộ bài học nhập môn (Tiếng Đức A1.1 & HSK 1)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Ôn tập từ vựng SRS thông minh tối đa 30 từ/ngày</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>01 đề thi thử Goethe A1 & HSK 1 tiêu chuẩn</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Trải nghiệm phát âm bản xứ chuẩn giọng đọc</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-400">
              <span className="text-slate-300">✕</span>
              <span>Khóa học nâng cao B1-B2 & HSK 3-4 (Cần Pro)</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-400">
              <span className="text-slate-300">✕</span>
              <span>Trợ lý AI chữa bài viết và bài nói (Cần Pro)</span>
            </div>
          </CardContent>

          <CardFooter className="pt-4 border-t border-slate-100">
            {user ? (
              <Button
                variant="outline"
                disabled
                className="w-full text-xs font-semibold text-slate-500"
              >
                Gói tài khoản cơ bản của bạn
              </Button>
            ) : (
              <Link href="/register" className="w-full">
                <Button variant="outline" className="w-full text-xs font-bold">
                  Đăng ký miễn phí ngay
                </Button>
              </Link>
            )}
          </CardFooter>
        </Card>

        {/* PREMIUM PRO TIER */}
        <Card className="border-2 border-primary shadow-lg relative flex flex-col justify-between bg-gradient-to-b from-indigo-50/30 via-white to-white rounded-2xl overflow-hidden">
          <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-amber-600 text-white font-extrabold text-[11px] px-3.5 py-1 rounded-bl-xl shadow-xs flex items-center gap-1">
            <Crown className="h-3.5 w-3.5 fill-white" />
            <span>KHUYÊN DÙNG NHẤT</span>
          </div>

          <CardHeader>
            <div className="flex justify-between items-center pr-28">
              <CardTitle className="text-xl font-black text-primary">Gói Chuyên Sâu Pro</CardTitle>
            </div>
            <CardDescription className="text-xs text-slate-600">
              Mở khóa toàn quyền truy cập lộ trình học, đề thi thử 4 kỹ năng và công cụ thông minh.
            </CardDescription>

            <div className="mt-4 pt-2 border-t border-slate-100">
              {selectedCycle === "yearly" ? (
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-slate-900">1.490.000đ</span>
                    <span className="text-xs text-slate-500">/ năm (~124.000đ/tháng)</span>
                  </div>
                  <span className="text-xs text-slate-400 line-through">Giá gốc: 2.388.000đ/năm</span>
                </div>
              ) : (
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-slate-900">199.000đ</span>
                    <span className="text-xs text-slate-500">/ tháng</span>
                  </div>
                  <span className="text-xs text-slate-400">Linh hoạt gia hạn hàng tháng</span>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-3 text-xs text-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              <span className="font-semibold text-indigo-950">Mở khóa toàn diện bài học Đức A1-A2 (đang mở rộng B1-B2), HSK 1-2 & TOCFL Band A</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              <span>Luyện thi thử không giới hạn Goethe A1/B1, telc A2/B2, HSK 1-4, TOCFL Band A/B</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              <span>Ôn tập từ vựng SRS thông minh KHÔNG GIỚI HẠN số từ/ngày</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              <span>Độc quyền: Thử Thách Phản Xạ 60s & Luyện Âm Shadowing Bản Xứ</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              <span>Trợ lý AI chữa chi tiết bài viết (Schreiben/写作) và bài nói</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              <span>Tải xuống trọn bộ tài liệu PDF bài giảng & audio offline</span>
            </div>
          </CardContent>

          <CardFooter className="pt-4 border-t border-slate-100">
            {hasPro ? (
              <Button
                variant="outline"
                onClick={() => setUpgradeModalOpen(true)}
                className="w-full font-bold text-xs border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              >
                <Check className="h-4 w-4 mr-1.5 text-emerald-600" />
                Bạn đang sử dụng gói Pro (Quản lý gói)
              </Button>
            ) : (
              <Button
                onClick={() => setUpgradeModalOpen(true)}
                className="w-full font-extrabold text-sm h-11 bg-primary hover:bg-primary/95 text-white shadow-md flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>Nâng cấp Gói Pro ngay</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>

      {/* FEATURE COMPARISON TABLE */}
      <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="text-lg font-bold text-slate-900 text-center">
          Bảng So Sánh Quyền Lợi Chi Tiết
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3 px-4 font-bold text-slate-900">Tính năng & Nội dung</th>
                <th className="py-3 px-4 font-semibold text-center w-36">Gói Cơ Bản (Free)</th>
                <th className="py-3 px-4 font-bold text-center text-primary w-44">Gói Chuyên Sâu Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3 px-4 font-medium flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-slate-400" />
                  <span>Lộ trình Tiếng Đức CEFR</span>
                </td>
                <td className="py-3 px-4 text-center">Cấp độ A1</td>
                <td className="py-3 px-4 text-center font-bold text-emerald-600">Trọn bộ A1, A2, B1, B2, C1, C2</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-slate-400" />
                  <span>Lộ trình Tiếng Trung HSK & TOCFL</span>
                </td>
                <td className="py-3 px-4 text-center">HSK 1, TOCFL A1</td>
                <td className="py-3 px-4 text-center font-bold text-emerald-600">Toàn bộ HSK 1-9 & TOCFL Band A, B, C</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium flex items-center gap-2">
                  <Award className="h-4 w-4 text-slate-400" />
                  <span>Kho đề thi thử Mock Exam</span>
                </td>
                <td className="py-3 px-4 text-center">01 đề cơ bản / tháng</td>
                <td className="py-3 px-4 text-center font-bold text-emerald-600">Không giới hạn tất cả các đề</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-slate-400" />
                  <span>Ôn tập từ vựng ngắt quãng SRS</span>
                </td>
                <td className="py-3 px-4 text-center">Tối đa 30 từ / ngày</td>
                <td className="py-3 px-4 text-center font-bold text-emerald-600">Không giới hạn</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium flex items-center gap-2">
                  <Zap className="h-4 w-4 text-slate-400" />
                  <span>Thử Thách Phản Xạ 60s & Luyện Shadowing</span>
                </td>
                <td className="py-3 px-4 text-center">3 lượt chơi / ngày</td>
                <td className="py-3 px-4 text-center font-bold text-emerald-600">Không giới hạn</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium flex items-center gap-2">
                  <Headphones className="h-4 w-4 text-slate-400" />
                  <span>Trợ lý AI chữa bài viết & bài nói</span>
                </td>
                <td className="py-3 px-4 text-center text-slate-400">Không hỗ trợ</td>
                <td className="py-3 px-4 text-center font-bold text-emerald-600">Chấm điểm & chữa lỗi chi tiết</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <div className="max-w-3xl mx-auto space-y-4">
        <h3 className="text-xl font-bold text-slate-900 text-center flex items-center justify-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          <span>Câu Hỏi Thường Gặp</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1">
            <h4 className="font-bold text-slate-900">Nâng cấp Pro có học được cả Tiếng Đức và Tiếng Trung không?</h4>
            <p className="text-slate-600">
              Có! Gói Pro mở khóa toàn bộ nội dung của cả hai hệ thống độc lập: Tiếng Đức CEFR và Tiếng Trung HSK/TOCFL trên cùng 1 tài khoản.
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1">
            <h4 className="font-bold text-slate-900">Hệ thống hỗ trợ các phương thức thanh toán nào?</h4>
            <p className="text-slate-600">
              Chúng tôi hỗ trợ chuyển khoản ngân hàng qua mã VietQR kích hoạt tức thì, thẻ ATM nội địa và các loại thẻ tín dụng Visa/MasterCard.
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1">
            <h4 className="font-bold text-slate-900">Đề thi thử có sát với đề thi thật không?</h4>
            <p className="text-slate-600">
              Toàn bộ đề thi được chuyên gia sư phạm biên soạn theo đúng quy chuẩn thời gian, cấu trúc 4 kỹ năng và barem chấm điểm của Viện Goethe, telc, CLEC và SC-TOP.
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-1">
            <h4 className="font-bold text-slate-900">Tôi có thể hủy gói hoặc đổi gói không?</h4>
            <p className="text-slate-600">
              Bạn có thể dễ dàng quản lý gói học, nâng cấp từ gói tháng lên gói năm bất kỳ lúc nào ngay trong phần cài đặt hồ sơ cá nhân.
            </p>
          </div>
        </div>
      </div>

      {/* UPGRADE MODAL */}
      <UpgradeModal
        open={upgradeModalOpen}
        onOpenChange={setUpgradeModalOpen}
        reasonMessage="Nâng cấp Gói Chuyên Sâu Pro để mở khóa toàn bộ bài học và đề thi 4 kỹ năng."
      />
    </div>
  );
}
