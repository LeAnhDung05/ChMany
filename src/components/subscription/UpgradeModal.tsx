"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  Copy,
  Crown,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth-store";
import {
  formatVnd,
  isUserLifetimePro,
  isUserPro,
  LIFETIME_PRO_PRICE_VND,
  SUBSCRIPTION_PLANS,
} from "@/lib/subscription";
import { siteConfig } from "@/config/site";
import type { CreateOrderResponse, SubscriptionOrder } from "@/types";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reasonMessage?: string;
  suggestedLevel?: string;
}

interface PaymentStatusInfo {
  status: "available" | "not_available";
  mode: "payos_webhook" | "manual_vietqr" | "unconfigured";
  paymentsLocked?: boolean;
  priceVnd: number;
  message: string;
}

function formatCountdown(expiresAtIso: string, nowMs: number): string {
  const remainingSec = Math.max(0, Math.floor((new Date(expiresAtIso).getTime() - nowMs) / 1000));
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function UpgradeModal({
  open,
  onOpenChange,
  reasonMessage,
  suggestedLevel,
}: UpgradeModalProps) {
  const { user, setUser, setEnrollments } = useAuthStore();
  const lifetimePlan = SUBSCRIPTION_PLANS.find((p) => p.id === "plan_pro_lifetime");
  const hasPro = isUserPro(user);
  const hasLifetime = isUserLifetimePro(user);

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusInfo | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [checkingOrder, setCheckingOrder] = useState(false);
  const [order, setOrder] = useState<SubscriptionOrder | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [activationMode, setActivationMode] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<"account" | "memo" | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const refreshAuthProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.user) {
        setUser(data.user);
      }
      if (Array.isArray(data?.enrollments)) {
        setEnrollments(data.enrollments);
      }
    } catch {
      // Non-fatal UI refresh failure
    }
  }, [setEnrollments, setUser]);

  // Load live payment gateway readiness whenever modal opens
  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoadingStatus(true);
    setErrorMessage(null);

    fetch("/api/payment/status", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: PaymentStatusInfo) => {
        if (!active) return;
        setPaymentStatus(data);
      })
      .catch(() => {
        if (!active) return;
        setPaymentStatus(null);
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  // Countdown tick while pending order is active
  useEffect(() => {
    if (!open || !order || order.status !== "pending") return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [open, order]);

  const checkOrderStatus = useCallback(
    async (orderCode: number, silent = false) => {
      if (!silent) setCheckingOrder(true);
      try {
        const res = await fetch(`/api/payment/order/${orderCode}`, {
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (!silent) {
            setErrorMessage(data?.error || "Không thể kiểm tra trạng thái đơn hàng.");
          }
          return;
        }
        if (data?.order) {
          setOrder(data.order as SubscriptionOrder);
          if (data.order.status === "completed") {
            await refreshAuthProfile();
          }
        }
      } catch {
        if (!silent) {
          setErrorMessage("Lỗi kết nối khi kiểm tra trạng thái thanh toán.");
        }
      } finally {
        if (!silent) setCheckingOrder(false);
      }
    },
    [refreshAuthProfile]
  );

  // Poll pending order every 5 seconds
  useEffect(() => {
    if (!open || !order || order.status !== "pending") return;
    const poller = window.setInterval(() => {
      void checkOrderStatus(order.orderCode, true);
    }, 5000);
    return () => window.clearInterval(poller);
  }, [open, order, checkOrderStatus]);

  const handleCreateOrder = async () => {
    setCreatingOrder(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: "pro",
          billingCycle: "lifetime",
          paymentMethod: "vietqr_payos",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<CreateOrderResponse> & {
        error?: string;
        activationMode?: string;
      };
      if (!res.ok || !data.order) {
        setErrorMessage(data.error || "Không thể khởi tạo mã thanh toán lúc này.");
        return;
      }
      setOrder(data.order);
      setQrImageUrl(data.qrImageUrl || data.order.qrCodeData || null);
      setActivationMode(data.activationMode || paymentStatus?.mode || null);
      setNowMs(Date.now());
    } catch {
      setErrorMessage("Không thể kết nối máy chủ thanh toán. Vui lòng thử lại.");
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleCopy = async (value: string, field: "account" | "memo") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  const resetOrderView = () => {
    setOrder(null);
    setQrImageUrl(null);
    setErrorMessage(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-amber-500 text-white font-extrabold text-[11px] px-2.5 py-0.5 gap-1">
              <Crown className="h-3.5 w-3.5 fill-white" />
              <span>Nâng cấp vĩnh viễn · {formatVnd(LIFETIME_PRO_PRICE_VND)}</span>
            </Badge>
            {suggestedLevel && (
              <Badge variant="outline" className="text-[11px]">
                {suggestedLevel}
              </Badge>
            )}
          </div>
          <DialogTitle className="text-xl font-black text-slate-900">
            Mở khóa {siteConfig.name} Pro Trọn Đời
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            {reasonMessage ||
              "Thanh toán một lần duy nhất 259.000đ để sử dụng toàn bộ khóa học nâng cao và đề thi thử trọn đời — không gia hạn hàng tháng."}
          </DialogDescription>
        </DialogHeader>

        {/* Case 1: Already Pro / Lifetime Pro */}
        {hasPro && order?.status !== "completed" ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-emerald-950">
                <p className="font-bold text-sm">
                  {hasLifetime
                    ? "Tài khoản đã kích hoạt Nâng cấp vĩnh viễn!"
                    : "Tài khoản đang có quyền truy cập Pro!"}
                </p>
                <p>
                  Bạn đã có toàn quyền mở khóa khóa học nâng cao (Đức B1–B2, Trung HSK 3–4 &amp;
                  TOCFL Band B) và toàn bộ kho đề thi thử trên {siteConfig.name}.
                </p>
              </div>
            </div>
            <Button onClick={() => onOpenChange(false)} className="w-full">
              Tiếp tục học ngay
            </Button>
          </div>
        ) : order?.status === "completed" ? (
          /* Case 2: Just completed payment */
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-2">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-base font-black text-emerald-950">
                Nâng cấp vĩnh viễn thành công!
              </h3>
              <p className="text-xs text-emerald-900 leading-relaxed">
                Đơn hàng <strong>#{order.orderCode}</strong> ({formatVnd(order.amountVnd)}) đã được
                xác nhận. Toàn bộ khóa học và đề thi Pro đã mở khóa vĩnh viễn cho tài khoản của bạn.
              </p>
            </div>
            <Button
              onClick={() => {
                resetOrderView();
                onOpenChange(false);
              }}
              className="w-full font-bold"
            >
              Bắt đầu học với quyền Pro Vĩnh Viễn
            </Button>
          </div>
        ) : order ? (
          /* Case 3: Pending / Expired / Failed VietQR Checkout */
          <div className="space-y-4">
            {order.status === "pending" ? (
              <>
                <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs">
                  <span className="font-semibold text-indigo-950">
                    Mã đơn hàng: <strong className="font-mono">#{order.orderCode}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-indigo-700">
                    <Clock3 className="h-3.5 w-3.5" />
                    <span>Còn {formatCountdown(order.expiresAt, nowMs)}</span>
                  </span>
                </div>

                {qrImageUrl && (
                  <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrImageUrl}
                      alt={`Mã VietQR thanh toán đơn hàng ${order.orderCode}`}
                      className="h-56 w-56 object-contain rounded-lg border border-slate-100"
                    />
                    <p className="mt-2 text-[11px] text-slate-500 text-center">
                      Mở ứng dụng ngân hàng bất kỳ và quét mã VietQR để điền tự động số tiền &amp; nội dung
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Ngân hàng:</span>
                    <span className="font-bold text-slate-900">
                      {order.bankAccount.bankName || order.bankAccount.bankId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Số tài khoản:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900">
                        {order.bankAccount.accountNo}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(order.bankAccount.accountNo, "account")}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedField === "account" ? "Đã chép" : "Chép"}</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Chủ tài khoản:</span>
                    <span className="font-bold text-slate-900">{order.bankAccount.accountName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Số tiền chính xác:</span>
                    <span className="font-black text-sm text-primary">
                      {formatVnd(order.amountVnd)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200">
                    <span className="text-slate-500">Nội dung CK:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        {order.paymentMemo}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(order.paymentMemo, "memo")}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedField === "memo" ? "Đã chép" : "Chép"}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {activationMode === "payos_webhook"
                    ? "Hệ thống tự động kiểm tra giao dịch mỗi 5 giây và kích hoạt gói Pro Vĩnh Viễn ngay khi ngân hàng xác nhận."
                    : "Sau khi chuyển khoản đúng nội dung, đơn hàng sẽ được đối soát và kích hoạt gói Pro Vĩnh Viễn cho tài khoản của bạn."}
                </p>

                {errorMessage && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                    {errorMessage}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => void checkOrderStatus(order.orderCode)}
                    disabled={checkingOrder}
                    className="flex-1 gap-1.5 text-xs font-bold"
                  >
                    {checkingOrder ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    <span>Tôi đã chuyển khoản — Kiểm tra</span>
                  </Button>
                  <Button type="button" variant="outline" onClick={resetOrderView} className="text-xs">
                    Quay lại
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900 flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Đơn hàng #{order.orderCode} không còn hiệu lực</p>
                    <p className="mt-0.5">
                      Trạng thái: <strong>{order.status}</strong>. Vui lòng tạo mã QR mới để tiến hành nâng cấp.
                    </p>
                  </div>
                </div>
                <Button type="button" onClick={resetOrderView} className="w-full">
                  Tạo đơn hàng mới
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Case 4: Plan Overview & Checkout Trigger */
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-amber-50/50 p-4 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    Thanh toán 1 lần · Dùng mãi mãi
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-black tracking-tight text-slate-900">
                      {formatVnd(LIFETIME_PRO_PRICE_VND)}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">/ vĩnh viễn</span>
                  </div>
                </div>
                <Badge variant="outline" className="bg-white border-indigo-200 text-indigo-800 text-[11px] font-bold">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Đức + Trung
                </Badge>
              </div>

              <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-indigo-100">
                {(lifetimePlan?.features ?? []).map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {!loadingStatus && paymentStatus?.status === "not_available" && (
              <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                <Clock3 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div className="space-y-1">
                  <p className="font-bold">
                    {paymentStatus.paymentsLocked
                      ? "Cổng thanh toán trực tuyến đang tạm khóa"
                      : "Cổng thanh toán VietQR chưa được gắn tài khoản nhận tiền"}
                  </p>
                  <p className="leading-relaxed">
                    {paymentStatus.paymentsLocked
                      ? paymentStatus.message
                      : `Gói Nâng cấp vĩnh viễn ${formatVnd(LIFETIME_PRO_PRICE_VND)} đã sẵn sàng trên hệ thống. Không chuyển khoản ngoài hệ thống khi cổng thanh toán đang đóng.`}
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {!user ? (
              <div className="space-y-2">
                <Link href="/login?next=/pricing" className="block" onClick={() => onOpenChange(false)}>
                  <Button className="w-full font-bold gap-2">
                    <Crown className="h-4 w-4" />
                    <span>Đăng nhập để nâng cấp ({formatVnd(LIFETIME_PRO_PRICE_VND)})</span>
                  </Button>
                </Link>
                <p className="text-center text-[11px] text-slate-500">
                  Chưa có tài khoản?{" "}
                  <Link
                    href="/register"
                    onClick={() => onOpenChange(false)}
                    className="font-semibold text-primary underline"
                  >
                    Đăng ký miễn phí ngay
                  </Link>
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Button
                  type="button"
                  onClick={() => void handleCreateOrder()}
                  disabled={creatingOrder || loadingStatus || paymentStatus?.status === "not_available"}
                  className="w-full font-bold gap-2 bg-primary hover:bg-primary/90"
                >
                  {creatingOrder ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <QrCode className="h-4 w-4" />
                  )}
                  <span>
                    {creatingOrder
                      ? "Đang tạo mã VietQR..."
                      : paymentStatus?.paymentsLocked
                        ? "Tạm khóa thanh toán trực tuyến"
                        : `Tạo mã VietQR thanh toán ${formatVnd(LIFETIME_PRO_PRICE_VND)}`}
                  </span>
                </Button>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Xác thực server-side · Kích hoạt trực tiếp vào tài khoản {user.email}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
