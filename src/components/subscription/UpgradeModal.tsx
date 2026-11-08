"use client";

import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { SUBSCRIPTION_PLANS } from "@/lib/subscription";
import { SubscriptionOrder } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  Crown,
  Sparkles,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Flame,
  Copy,
  Clock,
  RefreshCw,
  AlertCircle,
  ArrowLeft,
  Smartphone,
  ExternalLink,
} from "lucide-react";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reasonMessage?: string;
  suggestedLevel?: string;
}

export function UpgradeModal({
  open,
  onOpenChange,
  reasonMessage,
  suggestedLevel,
}: UpgradeModalProps) {
  const { user, setUser, isPro } = useAuthStore();
  const [selectedCycle, setSelectedCycle] = useState<"monthly" | "yearly">("yearly");
  const [step, setStep] = useState<"select_plan" | "checkout_qr" | "completed">("select_plan");

  const [activeOrder, setActiveOrder] = useState<SubscriptionOrder | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(1800); // 30 minutes in seconds

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const monthlyPlan = SUBSCRIPTION_PLANS.find((p) => p.id === "plan_pro_monthly");
  const yearlyPlan = SUBSCRIPTION_PLANS.find((p) => p.id === "plan_pro_yearly");
  const activePlan = selectedCycle === "yearly" ? yearlyPlan : monthlyPlan;

  // Reset state when modal is opened or closed
  useEffect(() => {
    if (!open) {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      setStep("select_plan");
      setActiveOrder(null);
      setErrorMsg(null);
    }
  }, [open]);

  // Countdown timer when on QR step
  useEffect(() => {
    if (step !== "checkout_qr" || !activeOrder) return;

    setTimeLeft(1800);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [step, activeOrder]);

  // Automatic order status polling every 3 seconds
  useEffect(() => {
    if (step !== "checkout_qr" || !activeOrder) return;

    const checkOrderStatus = async () => {
      try {
        const res = await fetch(`/api/payment/order/${activeOrder.orderCode}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.order?.status === "completed") {
          handlePaymentSuccess(data.order);
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    };

    pollIntervalRef.current = setInterval(checkOrderStatus, 3000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [step, activeOrder]);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCreateOrder = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: "pro",
          billingCycle: selectedCycle,
          paymentMethod: "vietqr_payos",
          userId: user?.id,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Không thể tạo mã thanh toán.");
      }

      setActiveOrder(data.order);
      setQrImageUrl(data.qrImageUrl);
      setStep("checkout_qr");
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi khi tạo mã đơn hàng. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualCheck = async () => {
    if (!activeOrder) return;
    setIsCheckingStatus(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/payment/order/${activeOrder.orderCode}`);
      const data = await res.json();
      if (data.order?.status === "completed") {
        handlePaymentSuccess(data.order);
      } else {
        setErrorMsg("Hệ thống chưa ghi nhận tiền về tài khoản. Vui lòng đợi trong 10-30 giây.");
      }
    } catch (err) {
      setErrorMsg("Không thể kiểm tra giao dịch lúc này. Xin thử lại sau.");
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleSimulateSandboxSuccess = async () => {
    if (!activeOrder) return;
    setIsCheckingStatus(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/payment/simulate-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode: activeOrder.orderCode }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Mô phỏng thất bại");
      }
      handlePaymentSuccess(data.order);
    } catch (err: any) {
      setErrorMsg(err.message || "Lỗi mô phỏng sandbox");
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handlePaymentSuccess = (completedOrder: SubscriptionOrder) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    setStep("completed");

    // Authoritatively update auth store state
    if (user) {
      const durationDays = completedOrder.billingCycle === "yearly" ? 365 : 30;
      const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();
      setUser({
        ...user,
        isPremium: true,
        subscriptionTier: completedOrder.tier,
        billingCycle: completedOrder.billingCycle,
        subscriptionExpiresAt: expiresAt,
      });
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const hasPro = isPro();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden bg-white sm:rounded-2xl border-slate-200">
        {/* TOP ACCENT BANNER */}
        <div className="bg-gradient-to-r from-indigo-700 via-primary to-purple-700 px-6 py-5 text-white text-center relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-400/20 rounded-full blur-xl pointer-events-none" />

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-bold text-amber-300 border border-white/20 mb-2">
            <Crown className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
            <span>ĐẶC QUYỀN HỘI VIÊN CHUYÊN SÂU PRO</span>
          </div>

          <DialogTitle className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {step === "completed"
              ? "Chúc Mừng Hội Viên VIP!"
              : step === "checkout_qr"
              ? "Thanh Toán VietQR Napas 24/7"
              : "Nâng Cấp Gói VIP Pro"}
          </DialogTitle>
          <DialogDescription className="text-indigo-100 text-xs sm:text-sm mt-1 max-w-md mx-auto">
            {step === "completed"
              ? "Tài khoản của bạn đã được kích hoạt Pro thành công."
              : step === "checkout_qr"
              ? "Quét mã QR bằng ứng dụng ngân hàng bất kỳ để kích hoạt tự động tức thì."
              : reasonMessage ||
                (suggestedLevel
                  ? `Mở khóa toàn bộ bài học và đề thi cấp độ ${suggestedLevel} cùng toàn bộ nội dung chuyên sâu!`
                  : "Mở khóa toàn bộ lộ trình Tiếng Đức B1-C2, Tiếng Trung HSK 3-9 & TOCFL và kho đề thi 4 kỹ năng không giới hạn.")}
          </DialogDescription>
        </div>

        {/* MODAL BODY */}
        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 3: SUCCESS */}
          {step === "completed" ? (
            <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-slate-900">
                  Kích Hoạt Bản Quyền Thành Công!
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Toàn bộ đặc quyền của gói{" "}
                  <span className="font-bold text-primary">
                    Chuyên Sâu Pro ({activeOrder?.billingCycle === "yearly" ? "1 Năm" : "1 Tháng"})
                  </span>{" "}
                  đã sẵn sàng. Chúc bạn bứt phá điểm thi và học tập hiệu quả!
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs max-w-md mx-auto space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Mã đơn hàng:</span>
                  <span className="font-mono font-bold text-slate-900">#{activeOrder?.orderCode}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Thời hạn sử dụng:</span>
                  <span className="font-semibold text-emerald-700">
                    {activeOrder?.billingCycle === "yearly" ? "12 Tháng" : "30 Ngày"}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Trạng thái:</span>
                  <span className="font-bold text-emerald-600">Đã kích hoạt</span>
                </div>
              </div>

              <Button
                onClick={() => onOpenChange(false)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 text-sm shadow-md"
              >
                Vào Học Ngay Bây Giờ
              </Button>
            </div>
          ) : step === "checkout_qr" && activeOrder ? (
            /* STEP 2: VIETQR CHECKOUT */
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep("select_plan")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Chọn gói khác</span>
                </button>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-mono font-bold">
                  <Clock className="h-3 w-3" />
                  <span>Hết hạn: {formatTimer(timeLeft)}</span>
                </div>
              </div>

              {/* QR & Bank Transfer Card */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-slate-50/80 p-4 rounded-xl border border-slate-200">
                {/* QR Image Box */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrImageUrl || activeOrder.qrCodeData}
                      alt="VietQR Napas"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-primary mt-2">
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Mở App Ngân Hàng Quét Mã</span>
                  </div>
                </div>

                {/* Account Details */}
                <div className="sm:col-span-7 space-y-2 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Ngân hàng thụ hưởng:</span>
                    <span className="font-bold text-slate-900 text-xs">
                      {activeOrder.bankAccount.bankName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Số tài khoản:</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {activeOrder.bankAccount.accountNo}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(activeOrder.bankAccount.accountNo, "acc")}
                      className="h-7 px-2 text-xs font-semibold text-primary"
                    >
                      {copiedField === "acc" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span className="ml-1 text-[11px]">
                        {copiedField === "acc" ? "Đã chép" : "Sao chép"}
                      </span>
                    </Button>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-500 block">Chủ tài khoản:</span>
                    <span className="font-bold text-slate-800 text-xs">
                      {activeOrder.bankAccount.accountName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Số tiền thanh toán:</span>
                      <span className="font-black text-rose-600 text-sm">
                        {activeOrder.amountVnd.toLocaleString("vi-VN")} đ
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(String(activeOrder.amountVnd), "amount")}
                      className="h-7 px-2 text-xs font-semibold text-primary"
                    >
                      {copiedField === "amount" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span className="ml-1 text-[11px]">
                        {copiedField === "amount" ? "Đã chép" : "Sao chép"}
                      </span>
                    </Button>
                  </div>

                  {/* Payment Memo (CRITICAL) */}
                  <div className="bg-amber-50/80 border border-amber-300 p-2.5 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-amber-900 block">
                          Nội dung chuyển khoản (BẮT BUỘC):
                        </span>
                        <span className="font-mono font-black text-primary text-sm">
                          {activeOrder.paymentMemo}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => handleCopy(activeOrder.paymentMemo, "memo")}
                        className="h-7 px-2.5 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white"
                      >
                        {copiedField === "memo" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span className="ml-1 text-[11px]">
                          {copiedField === "memo" ? "Đã chép" : "Chép mã"}
                        </span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Waiting status pill */}
              <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-indigo-50/80 text-primary text-xs font-semibold">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                <span>Đang chờ hệ thống ngân hàng xác nhận chuyển khoản...</span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={handleManualCheck}
                  disabled={isCheckingStatus}
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${isCheckingStatus ? "animate-spin" : ""}`} />
                  <span>Tôi Đã Chuyển Khoản - Kiểm Tra Ngay</span>
                </Button>

                {/* Sandbox Instant Simulation for Demo/Testing */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Chế độ kiểm thử (Sandbox):</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSimulateSandboxSuccess}
                    disabled={isCheckingStatus}
                    className="text-xs h-7 text-indigo-700 border-indigo-200 hover:bg-indigo-50"
                  >
                    <Sparkles className="h-3 w-3 mr-1 text-amber-500" />
                    <span>Mô phỏng thanh toán thành công</span>
                  </Button>
                </div>
              </div>
            </div>
          ) : hasPro ? (
            /* USER IS ALREADY PRO */
            <div className="p-5 rounded-xl bg-indigo-50/80 border border-indigo-200 text-center space-y-3">
              <div className="inline-flex p-3 bg-amber-100 text-amber-700 rounded-full">
                <Crown className="h-8 w-8 text-amber-600 fill-amber-500" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">Bạn đang sử dụng gói Pro VIP!</h4>
                <p className="text-xs text-slate-600 mt-1">
                  Thời hạn gói của bạn:{" "}
                  <span className="font-semibold text-primary">
                    {user?.subscriptionExpiresAt
                      ? new Date(user.subscriptionExpiresAt).toLocaleDateString("vi-VN")
                      : "Vĩnh viễn"}
                  </span>
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="text-xs font-semibold"
              >
                Tiếp tục học ngay
              </Button>
            </div>
          ) : (
            /* STEP 1: SELECT PLAN */
            <>
              {/* BILLING CYCLE SELECTOR */}
              <div className="grid grid-cols-2 gap-3 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedCycle("yearly")}
                  className={`relative flex flex-col items-center justify-center py-2.5 px-3 rounded-lg text-xs font-bold transition-all ${
                    selectedCycle === "yearly"
                      ? "bg-white text-primary shadow-xs border border-slate-200/80"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span className="absolute -top-2.5 right-2 inline-flex items-center gap-0.5 rounded-full bg-red-600 text-[10px] font-black text-white px-2 py-0.5 shadow-xs">
                    <Flame className="h-2.5 w-2.5 fill-white" />
                    Tiết kiệm 38%
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">Gói 1 Năm</span>
                  <span className="text-primary font-black text-xs">1.490.000đ / năm</span>
                  <span className="text-[10px] text-slate-400 line-through">2.388.000đ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedCycle("monthly")}
                  className={`flex flex-col items-center justify-center py-2.5 px-3 rounded-lg text-xs font-bold transition-all ${
                    selectedCycle === "monthly"
                      ? "bg-white text-primary shadow-xs border border-slate-200/80"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span className="text-sm font-extrabold text-slate-900">Gói 1 Tháng</span>
                  <span className="text-primary font-black text-xs">199.000đ / tháng</span>
                  <span className="text-[10px] text-slate-500">Linh hoạt từng tháng</span>
                </button>
              </div>

              {/* CORE BENEFITS */}
              <div className="space-y-2 rounded-xl bg-slate-50/80 border border-slate-200/80 p-3.5 text-xs">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Đặc quyền bạn sẽ nhận được:
                </div>
                {activePlan?.features.slice(0, 5).map((feat, i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-700">
                    <div className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                    <span className="leading-tight">{feat}</span>
                  </div>
                ))}
              </div>

              {/* PROCEED BUTTON */}
              <div className="space-y-2 pt-1">
                <Button
                  onClick={handleCreateOrder}
                  disabled={isLoading}
                  className="w-full h-11 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/95 hover:to-indigo-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 group"
                >
                  {isLoading ? (
                    <span>Đang khởi tạo mã VietQR...</span>
                  ) : (
                    <>
                      <QrCode className="h-4 w-4 text-white" />
                      <span>Thanh Toán VietQR Napas 24/7 (Kích Hoạt Tự Động)</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </Button>
                <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Bảo mật chuẩn ngân hàng
                  </span>
                  <span>•</span>
                  <span>Kích hoạt tự động sau 10 giây</span>
                  <span>•</span>
                  <span>Hỗ trợ 24/7</span>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
