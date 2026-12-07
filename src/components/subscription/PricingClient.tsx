"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Sparkles,
  ShieldCheck,
  Infinity as InfinityIcon,
  ArrowRight,
  Clock3,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { useAuthStore } from "@/stores/auth-store";
import {
  formatVnd,
  isUserLifetimePro,
  isUserPro,
  LIFETIME_PRO_PRICE_VND,
  SUBSCRIPTION_PLANS,
} from "@/lib/subscription";
import { siteConfig } from "@/config/site";

interface PaymentStatusInfo {
  status: "available" | "not_available";
  mode: "payos_webhook" | "manual_vietqr" | "unconfigured";
  paymentsLocked?: boolean;
  message: string;
}

const FAQS = [
  {
    q: `Gói ${formatVnd(LIFETIME_PRO_PRICE_VND)} có phải gia hạn hàng tháng hay hàng năm không?`,
    a: `Không. Bạn chỉ thanh toán một lần duy nhất ${formatVnd(LIFETIME_PRO_PRICE_VND)} và sở hữu quyền truy cập Pro vĩnh viễn (trọn đời), không tự động trừ tiền định kỳ.`,
  },
  {
    q: "Nâng cấp một lần có mở khóa cả Tiếng Đức và Tiếng Trung không?",
    a: "Có. Một tài khoản Pro Vĩnh Viễn mở khóa toàn bộ nội dung nâng cao của cả hai hệ Tiếng Đức (CEFR B1–B2, Goethe/telc) và Tiếng Trung (HSK 3–4, TOCFL Band B), với tiến độ tách biệt hoàn toàn.",
  },
  {
    q: "Sau khi thanh toán bao lâu thì tài khoản được mở khóa?",
    a: "Khi cổng thanh toán tự động VietQR/PayOS được bật, hệ thống xác nhận webhook và kích hoạt Pro ngay trong vài giây. Với chế độ chuyển khoản đối soát thủ công, quản trị viên sẽ kích hoạt trực tiếp trên tài khoản của bạn sau khi kiểm tra giao dịch.",
  },
];

export function PricingClient() {
  const { user } = useAuthStore();
  const hasPro = isUserPro(user);
  const hasLifetime = isUserLifetimePro(user);

  const [modalOpen, setModalOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusInfo | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/payment/status", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: PaymentStatusInfo) => {
        if (active) setPaymentStatus(data);
      })
      .catch(() => {
        // Ignore transient status fetch failure
      });
    return () => {
      active = false;
    };
  }, []);

  const freePlan = SUBSCRIPTION_PLANS.find((p) => p.tier === "free")!;
  const lifetimePlan = SUBSCRIPTION_PLANS.find((p) => p.id === "plan_pro_lifetime")!;

  return (
    <div className="container max-w-5xl px-4 py-12 sm:px-8 space-y-10">
      {/* Header */}
      <header className="mx-auto max-w-2xl space-y-3 text-center">
        <Badge className="bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold gap-1.5 px-3 py-1">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Bảng giá minh bạch · Không gia hạn hàng tháng</span>
        </Badge>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          Nâng cấp tài khoản {siteConfig.name} Vĩnh Viễn
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Học miễn phí lộ trình nền tảng, hoặc nâng cấp một lần duy nhất với{" "}
          <strong className="text-slate-900">{formatVnd(LIFETIME_PRO_PRICE_VND)}</strong> để mở
          khóa trọn đời toàn bộ khóa học nâng cao và đề thi thử cho cả Tiếng Đức &amp; Tiếng Trung.
        </p>
      </header>

      {/* Live Payment Readiness / Lock Notice */}
      {paymentStatus?.status === "not_available" && (
        <div
          className="mx-auto max-w-3xl flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-950"
          data-testid="payment-locked-banner"
        >
          <Clock3 aria-hidden="true" className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">
              {paymentStatus.paymentsLocked
                ? "Cổng thanh toán trực tuyến đang tạm khóa"
                : "Cổng thanh toán VietQR tự động đang chờ cấu hình ngân hàng"}
            </p>
            <p className="leading-relaxed">
              {paymentStatus.paymentsLocked
                ? paymentStatus.message
                : `Gói Nâng cấp vĩnh viễn ${formatVnd(LIFETIME_PRO_PRICE_VND)} đã được tích hợp sẵn. Cổng thanh toán trực tuyến sẽ tự động mở ngay khi quản trị viên hoàn tất cấu hình.`}
            </p>
          </div>
        </div>
      )}

      {/* Two-Column Plan Comparison */}
      <div className="grid gap-6 md:grid-cols-2 items-stretch">
        {/* Free Plan */}
        <Card className="border-slate-200 bg-white shadow-sm flex flex-col justify-between">
          <CardHeader className="space-y-3 pb-4">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-xs font-semibold text-slate-600">
                Bắt đầu ngay
              </Badge>
              {user && !hasPro && (
                <Badge variant="secondary" className="text-[11px] font-bold">
                  Gói hiện tại
                </Badge>
              )}
            </div>
            <div>
              <CardTitle className="text-xl font-black text-slate-900">{freePlan.name}</CardTitle>
              <CardDescription className="text-xs mt-1">{freePlan.tagline}</CardDescription>
            </div>
            <div className="pt-2 flex items-baseline gap-1.5">
              <span className="text-4xl font-black tracking-tight text-slate-900">0đ</span>
              <span className="text-xs font-medium text-slate-500">/ miễn phí mãi mãi</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between space-y-6">
            <ul className="space-y-3 text-sm text-slate-700">
              {freePlan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link
              href={user ? "/courses" : "/register"}
              className={buttonVariants({ variant: "outline", className: "w-full font-bold gap-2" })}
            >
              <BookOpen className="h-4 w-4" />
              <span>{user ? "Tiếp tục học miễn phí" : "Đăng ký tài khoản miễn phí"}</span>
            </Link>
          </CardContent>
        </Card>

        {/* 259k Lifetime Pro Plan */}
        <Card className="relative border-2 border-primary bg-gradient-to-b from-indigo-50/50 via-white to-white shadow-lg flex flex-col justify-between overflow-hidden">
          <CardHeader className="space-y-3 pb-4">
            <div className="flex items-center justify-between gap-2">
              <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-xs px-2.5 py-0.5 gap-1 shadow-sm">
                <Crown className="h-3.5 w-3.5 fill-white" />
                <span>Phổ biến nhất</span>
              </Badge>
              <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200 font-bold text-[11px] gap-1">
                <InfinityIcon className="h-3.5 w-3.5" />
                <span>{lifetimePlan.discountBadge}</span>
              </Badge>
            </div>
            <div>
              <CardTitle className="text-xl font-black text-slate-900">
                {lifetimePlan.name}
              </CardTitle>
              <CardDescription className="text-xs mt-1">{lifetimePlan.tagline}</CardDescription>
            </div>
            <div className="pt-2 flex items-baseline gap-2">
              <span className="text-4xl font-black tracking-tight text-primary">
                {formatVnd(lifetimePlan.priceVnd)}
              </span>
              <span className="text-xs font-bold text-slate-600">
                / thanh toán 1 lần · dùng vĩnh viễn
              </span>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between space-y-6">
            <ul className="space-y-3 text-sm text-slate-800">
              {lifetimePlan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5">
              {hasPro ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-xs font-bold text-emerald-800 flex items-center justify-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>
                    {hasLifetime
                      ? "Tài khoản đã kích hoạt Pro Vĩnh Viễn"
                      : "Tài khoản hiện đang có quyền Pro"}
                  </span>
                </div>
              ) : paymentStatus?.status === "not_available" ? (
                <Button
                  type="button"
                  disabled
                  variant="secondary"
                  className="w-full h-11 font-extrabold text-sm gap-2 opacity-80 cursor-not-allowed"
                  data-testid="pricing-payment-locked-btn"
                >
                  <Clock3 className="h-4 w-4" />
                  <span>
                    {paymentStatus.paymentsLocked
                      ? "Tạm khóa thanh toán trực tuyến"
                      : "Thanh toán chưa mở"}
                  </span>
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="w-full h-11 font-extrabold text-sm gap-2 shadow-md shadow-primary/20"
                >
                  <Crown className="h-4 w-4" />
                  <span>Nâng cấp vĩnh viễn — {formatVnd(LIFETIME_PRO_PRICE_VND)}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
              <p className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Chuyển khoản VietQR 24/7 · Quyền lợi gắn vĩnh viễn với tài khoản</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FAQ Section */}
      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-black text-slate-900 text-center">
          Câu hỏi thường gặp về gói Nâng cấp vĩnh viễn
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FAQS.map((item) => (
            <Card key={item.q} className="border-slate-200 bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-slate-900 leading-snug">
                  {item.q}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs leading-relaxed text-slate-600">{item.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <UpgradeModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
