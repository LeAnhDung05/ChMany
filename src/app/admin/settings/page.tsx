"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { siteConfig } from "@/config/site";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Building2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  QrCode,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  KeyRound,
  CreditCard,
  ExternalLink,
  Loader2,
  Crown,
  Trash2,
} from "lucide-react";

interface PopularBank {
  bankId: string;
  bankName: string;
}

interface AdminOrderItem {
  id: string;
  orderCode: number;
  userId: string;
  userEmail?: string;
  userFullName?: string;
  tier: string;
  billingCycle: string;
  amountVnd: number;
  status: string;
  paymentMemo: string;
  createdAt: string;
  completedAt?: string;
}

interface SettingsPayload {
  payment: {
    bankId: string;
    bankName: string;
    accountNo: string;
    accountName: string;
    manualTransferEnabled: boolean;
    paymentsLocked?: boolean;
    paymentLockReason?: string;
    hasPayosChecksumKey: boolean;
    maskedPayosChecksumKey: string;
    lifetimePriceVnd: number;
    activationMode: "payos_webhook" | "manual_vietqr" | "unconfigured";
    status: "available" | "not_available";
    message: string;
    source: "database" | "env" | "unconfigured";
    updatedAt: string | null;
  };
  ai: {
    provider: "auto" | "gemini" | "openai";
    hasGeminiApiKey: boolean;
    maskedGeminiApiKey: string;
    geminiModel: string;
    hasOpenaiApiKey: boolean;
    maskedOpenaiApiKey: string;
    openaiModel: string;
    writingAvailable: boolean;
    speakingAvailable: boolean;
    tutorAiAvailable: boolean;
    activeDisplayName: string;
    source: "database" | "env" | "unconfigured";
    updatedAt: string | null;
  };
  popularBanks: PopularBank[];
  orders?: AdminOrderItem[];
}

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SettingsPayload | null>(null);
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Payment form state
  const [bankId, setBankId] = useState("MB");
  const [bankName, setBankName] = useState("MB Bank (Ngân hàng Quân đội)");
  const [accountNo, setAccountNo] = useState("");
  const [accountName, setAccountName] = useState("");
  const [lifetimePriceVnd, setLifetimePriceVnd] = useState(259000);
  const [manualTransferEnabled, setManualTransferEnabled] = useState(true);
  const [paymentsLocked, setPaymentsLocked] = useState(false);
  const [paymentLockReason, setPaymentLockReason] = useState(
    "Cổng thanh toán trực tuyến đang tạm khóa trong thời gian hoàn tất thủ tục thông báo với Bộ Công Thương."
  );
  const [payosChecksumKey, setPayosChecksumKey] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);

  // AI form state
  const [aiProvider, setAiProvider] = useState<"auto" | "gemini" | "openai">("gemini");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [geminiModel, setGeminiModel] = useState("gemini-4-hydrogen");
  const [openaiApiKey, setOpenaiApiKey] = useState("");
  const [openaiModel, setOpenaiModel] = useState("gpt-4o-mini");
  const [savingAi, setSavingAi] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Misc UI state
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [approvingOrderCode, setApprovingOrderCode] = useState<number | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "Không thể tải cài đặt hệ thống.");
      }
      const payload = json as SettingsPayload;
      setData(payload);
      setOrders(payload.orders ?? []);

      if (payload.payment.bankId) setBankId(payload.payment.bankId);
      if (payload.payment.bankName) setBankName(payload.payment.bankName);
      setAccountNo(payload.payment.accountNo || "");
      setAccountName(payload.payment.accountName || "");
      setLifetimePriceVnd(payload.payment.lifetimePriceVnd || 259000);
      setManualTransferEnabled(
        payload.payment.source === "unconfigured" ? true : payload.payment.manualTransferEnabled
      );
      setPaymentsLocked(Boolean(payload.payment.paymentsLocked));
      if (payload.payment.paymentLockReason) {
        setPaymentLockReason(payload.payment.paymentLockReason);
      }

      setAiProvider(payload.ai.provider || "gemini");
      setGeminiModel(payload.ai.geminiModel || "gemini-4-hydrogen");
      setOpenaiModel(payload.ai.openaiModel || "gpt-4o-mini");
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Lỗi tải cài đặt hệ thống.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const webhookUrl = useMemo(() => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/api/payment/webhook`;
    }
    return `${siteConfig.url}/api/payment/webhook`;
  }, []);

  const previewQrUrl = useMemo(() => {
    const cleanBank = bankId.trim().toUpperCase();
    const cleanNo = accountNo.trim().replace(/\s+/g, "");
    const cleanName = accountName.trim().toUpperCase();
    if (!cleanBank || cleanNo.length < 4 || !cleanName) return "";
    return `https://img.vietqr.io/image/${encodeURIComponent(cleanBank)}-${encodeURIComponent(cleanNo)}-compact2.png?amount=${lifetimePriceVnd}&addInfo=${encodeURIComponent("CHMANY 259000")}&accountName=${encodeURIComponent(cleanName)}`;
  }, [bankId, accountNo, accountName, lifetimePriceVnd]);

  const handleSelectBank = (selectedId: string) => {
    setBankId(selectedId);
    const matched = data?.popularBanks.find((b) => b.bankId === selectedId);
    if (matched) {
      setBankName(matched.bankName);
    }
  };

  const handleSavePayment = async (clearPayosKey = false) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (!bankId.trim() || !accountNo.trim() || !accountName.trim()) {
      setErrorMessage("Vui lòng nhập đầy đủ Mã ngân hàng, Số tài khoản và Tên chủ tài khoản.");
      return;
    }

    setSavingPayment(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment: {
            bankId: bankId.trim().toUpperCase(),
            bankName: bankName.trim() || bankId.trim().toUpperCase(),
            accountNo: accountNo.trim().replace(/\s+/g, ""),
            accountName: accountName.trim().toUpperCase(),
            manualTransferEnabled,
            paymentsLocked,
            paymentLockReason: paymentLockReason.trim(),
            lifetimePriceVnd: Number(lifetimePriceVnd) || 259000,
            ...(payosChecksumKey.trim() ? { payosChecksumKey: payosChecksumKey.trim() } : {}),
            ...(clearPayosKey ? { clearPayosChecksumKey: true } : {}),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "Không thể lưu cấu hình ngân hàng.");
      }
      setData((prev) => (prev ? { ...prev, payment: json.payment, ai: json.ai } : json));
      setPayosChecksumKey("");
      setSuccessMessage(
        paymentsLocked
          ? "Đã khóa tạm thời cổng thanh toán trực tuyến trên toàn hệ thống!"
          : "Đã lưu thông tin ngân hàng & mở khóa VietQR ngay trên hệ thống!"
      );
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Lỗi khi lưu cấu hình thanh toán.");
    } finally {
      setSavingPayment(false);
    }
  };

  const handleSaveAi = async (options?: { clearGemini?: boolean; clearOpenai?: boolean }) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setAiTestResult(null);
    setSavingAi(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ai: {
            provider: aiProvider,
            geminiModel: geminiModel.trim() || "gemini-4-hydrogen",
            openaiModel: openaiModel.trim() || "gpt-4o-mini",
            ...(geminiApiKey.trim() ? { geminiApiKey: geminiApiKey.trim() } : {}),
            ...(options?.clearGemini ? { clearGeminiApiKey: true } : {}),
            ...(openaiApiKey.trim() ? { openaiApiKey: openaiApiKey.trim() } : {}),
            ...(options?.clearOpenai ? { clearOpenaiApiKey: true } : {}),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "Không thể lưu cấu hình AI.");
      }
      setData((prev) => (prev ? { ...prev, payment: json.payment, ai: json.ai } : json));
      setGeminiApiKey("");
      setOpenaiApiKey("");
      setSuccessMessage("Đã lưu cấu hình AI! Chấm bài Viết, Nói & Gia sư AI đã được cập nhật ngay.");
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Lỗi khi lưu cấu hình AI.");
    } finally {
      setSavingAi(false);
    }
  };

  const handleTestAi = async () => {
    setTestingAi(true);
    setAiTestResult(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "test_ai",
          ...(geminiApiKey.trim() ? { geminiApiKey: geminiApiKey.trim() } : {}),
          geminiModel: geminiModel.trim() || "gemini-4-hydrogen",
        }),
      });
      const json = await res.json();
      setAiTestResult({
        ok: Boolean(json?.ok),
        message: json?.message || (res.ok ? "Kết nối thành công!" : "Kiểm tra thất bại."),
      });
    } catch {
      setAiTestResult({
        ok: false,
        message: "Không thể gửi yêu cầu kiểm tra kết nối Gemini.",
      });
    } finally {
      setTestingAi(false);
    }
  };

  const handleApproveOrder = async (orderCode: number) => {
    setApprovingOrderCode(orderCode);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve_order",
          orderCode,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || json?.error || "Không thể xác nhận đơn hàng.");
      }
      setSuccessMessage(json.message);
      await loadSettings();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Lỗi khi kích hoạt đơn hàng.");
    } finally {
      setApprovingOrderCode(null);
    }
  };

  const copyWebhookUrl = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Cài đặt Thanh toán VietQR &amp; AI ({siteConfig.name})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Cấu hình trực tiếp tài khoản ngân hàng nhận gói 259.000đ vĩnh viễn và khóa Google Gemini
            AI — lưu trực tiếp vào Supabase và áp dụng ngay không cần deploy lại.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadSettings}
          disabled={loading}
          className="gap-1.5 text-xs shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Làm mới trạng thái</span>
        </Button>
      </div>

      {/* Feedback Alerts */}
      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Live Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">Thanh toán VietQR 259k</div>
              <div className="text-sm font-black text-slate-900">
                {data?.payment.status === "available"
                  ? data.payment.activationMode === "payos_webhook"
                    ? "Tự động (PayOS)"
                    : "Đang mở (VietQR)"
                  : "Chưa cấu hình STK"}
              </div>
              <div className="text-[11px] text-slate-500">
                {data?.payment.bankId && data?.payment.accountNo
                  ? `${data.payment.bankId} • ${data.payment.accountNo}`
                  : "Nhập STK bên dưới để bật ngay"}
              </div>
            </div>
            <Badge
              className={
                data?.payment.status === "available"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : "bg-amber-100 text-amber-800 border-amber-200"
              }
            >
              {data?.payment.status === "available" ? "Đang bật" : "Chưa bật"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">
                AI Chấm Viết / Nói &amp; Gia sư
              </div>
              <div className="text-sm font-black text-slate-900">
                {data?.ai.speakingAvailable ? "Google Gemini Sẵn sàng" : "Chưa gắn GEMINI_API_KEY"}
              </div>
              <div className="text-[11px] text-slate-500">
                {data?.ai.hasGeminiApiKey
                  ? `Model: ${data.ai.geminiModel}`
                  : "Dán API Key bên dưới để bật"}
              </div>
            </div>
            <Badge
              className={
                data?.ai.speakingAvailable
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : "bg-slate-100 text-slate-700 border-slate-200"
              }
            >
              {data?.ai.speakingAvailable ? "Đang bật" : "Chưa bật"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">Đơn 259k chờ đối soát</div>
              <div className="text-sm font-black text-slate-900">
                {pendingOrdersCount} đơn đang chờ
              </div>
              <div className="text-[11px] text-slate-500">Tổng {orders.length} đơn gần nhất</div>
            </div>
            <Badge
              className={
                pendingOrdersCount > 0
                  ? "bg-indigo-100 text-indigo-800 border-indigo-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }
            >
              {pendingOrdersCount > 0 ? "Cần duyệt" : "Ổn định"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Section 1: Bank & VietQR Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-slate-200 bg-white shadow-sm">
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 text-primary flex items-center justify-center">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-extrabold text-slate-900">
                    1. Cấu hình Ngân hàng &amp; Gói 259.000đ Vĩnh viễn
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Thông tin này dùng để tạo mã VietQR tự động điền đúng số tiền &amp; nội dung
                    chuyển khoản cho học viên.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                Nguồn: {data?.payment.source ?? "unconfigured"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700" htmlFor="bank-select">
                  Chọn nhanh ngân hàng (Napas)
                </label>
                <select
                  id="bank-select"
                  value={bankId}
                  onChange={(e) => handleSelectBank(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {(data?.popularBanks ?? []).map((b) => (
                    <option key={b.bankId} value={b.bankId}>
                      {b.bankId} — {b.bankName}
                    </option>
                  ))}
                  {!(data?.popularBanks ?? []).some((b) => b.bankId === bankId) && bankId && (
                    <option value={bankId}>{bankId} (Tùy chỉnh)</option>
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700" htmlFor="bank-id-input">
                  Mã ngân hàng VietQR (VD: MB, VCB, TCB)
                </label>
                <Input
                  id="bank-id-input"
                  value={bankId}
                  onChange={(e) => setBankId(e.target.value.toUpperCase())}
                  placeholder="MB"
                  className="text-xs font-mono uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700" htmlFor="bank-name-input">
                  Tên ngân hàng hiển thị
                </label>
                <Input
                  id="bank-name-input"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="MB Bank"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700" htmlFor="account-no-input">
                  Số tài khoản nhận tiền *
                </label>
                <Input
                  id="account-no-input"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  placeholder="VD: 0987654321"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700" htmlFor="account-name-input">
                  Tên chủ tài khoản (IN HOA KHÔNG DẤU) *
                </label>
                <Input
                  id="account-name-input"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                  placeholder="VD: LE ANH DUNG"
                  className="text-xs font-semibold uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700" htmlFor="lifetime-price-input">
                  Giá gói Nâng cấp Vĩnh viễn (VNĐ)
                </label>
                <Input
                  id="lifetime-price-input"
                  type="number"
                  min={1000}
                  step={1000}
                  value={lifetimePriceVnd}
                  onChange={(e) => setLifetimePriceVnd(Number(e.target.value) || 259000)}
                  className="text-xs font-mono"
                />
              </div>
            </div>

            {/* Temporary Compliance / Maintenance Payment Lock */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={paymentsLocked}
                  onChange={(e) => setPaymentsLocked(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-amber-950">
                    Tạm khóa cổng thanh toán trực tuyến (Chờ khai báo Bộ Công Thương / Bảo trì)
                  </div>
                  <p className="text-[11px] text-amber-900 leading-relaxed">
                    Khi bật, toàn bộ API tạo đơn hàng và nút thanh toán trên trang Bảng giá sẽ bị khóa
                    nhưng vẫn giữ nguyên thông tin ngân hàng để mở lại ngay trong 1 chạm.
                  </p>
                </div>
              </label>
              {paymentsLocked && (
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-amber-950" htmlFor="payment-lock-reason">
                    Thông báo hiển thị cho người dùng
                  </label>
                  <Input
                    id="payment-lock-reason"
                    value={paymentLockReason}
                    onChange={(e) => setPaymentLockReason(e.target.value)}
                    className="text-xs bg-white"
                  />
                </div>
              )}
            </div>

            {/* Activation mode toggle */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={manualTransferEnabled}
                  onChange={(e) => setManualTransferEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-900">
                    Bật thanh toán chuyển khoản VietQR (đối soát thủ công trong trang này)
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Khuyến nghị bật ngay: Học viên quét QR chuyển 259.000đ trực tiếp vào tài khoản
                    của bạn, đơn hiện ngay ở mục <strong>Đơn hàng chờ duyệt</strong> bên dưới để bạn
                    bấm mở khóa Pro 1 chạm.
                  </p>
                </div>
              </label>

              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-slate-700" htmlFor="payos-key-input">
                    PayOS Checksum Key (Tùy chọn — nếu muốn tự động mở Pro 24/7 qua Webhook)
                  </label>
                  {data?.payment.hasPayosChecksumKey && (
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px] font-mono">
                        Đã lưu: {data.payment.maskedPayosChecksumKey}
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSavePayment(true)}
                        disabled={savingPayment}
                        className="h-6 px-2 text-[11px] text-red-600 hover:text-red-700 hover:bg-red-50 gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Xóa</span>
                      </Button>
                    </div>
                  )}
                </div>
                <Input
                  id="payos-key-input"
                  type="password"
                  value={payosChecksumKey}
                  onChange={(e) => setPayosChecksumKey(e.target.value)}
                  placeholder={
                    data?.payment.hasPayosChecksumKey
                      ? "Để trống nếu giữ nguyên key cũ, hoặc dán key mới để thay thế"
                      : "Để trống nếu dùng VietQR đối soát thủ công"
                  }
                  className="text-xs font-mono"
                />
                <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-[11px]">
                  <span className="text-slate-500 truncate">
                    Webhook URL: <strong className="text-slate-800 font-mono">{webhookUrl}</strong>
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={copyWebhookUrl}
                    className="h-6 px-2 text-[11px] gap-1 shrink-0"
                  >
                    {copiedWebhook ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span>Đã chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Chép</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                onClick={() => handleSavePayment(false)}
                disabled={savingPayment}
                className="bg-primary hover:bg-primary/90 text-white font-bold text-xs gap-2"
              >
                {savingPayment ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                <span>Lưu cấu hình Ngân hàng &amp; Bật VietQR</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Live VietQR Preview */}
        <Card className="border-slate-200 bg-white shadow-sm flex flex-col">
          <CardHeader className="pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-extrabold text-slate-900">
                Xem trước mã VietQR
              </CardTitle>
            </div>
            <CardDescription className="text-[11px]">
              Dùng app ngân hàng quét thử để chắc chắn hiển thị đúng tên &amp; STK trước khi lưu.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 flex-1 flex flex-col items-center justify-center text-center space-y-3">
            {previewQrUrl ? (
              <>
                <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewQrUrl}
                    alt="Xem trước mã VietQR"
                    className="w-56 h-auto rounded-lg object-contain"
                  />
                </div>
                <div className="text-xs space-y-0.5">
                  <div className="font-bold text-slate-900">{accountName.toUpperCase()}</div>
                  <div className="font-mono text-slate-600">
                    {bankId.toUpperCase()} · {accountNo}
                  </div>
                  <div className="font-extrabold text-primary">
                    {Number(lifetimePriceVnd || 259000).toLocaleString("vi-VN")}đ
                  </div>
                </div>
              </>
            ) : (
              <div className="py-10 px-4 text-xs text-slate-400 space-y-2">
                <QrCode className="h-10 w-10 mx-auto text-slate-300" />
                <p>Nhập Số tài khoản &amp; Tên chủ tài khoản bên trái để xem trước mã VietQR.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section 2: Pending & Recent Orders Reconciliation */}
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base font-extrabold text-slate-900">
                  2. Đơn hàng Nâng cấp Vĩnh viễn (Đối soát &amp; Kích hoạt 1 chạm)
                </CardTitle>
                <CardDescription className="text-xs">
                  Khi học viên tạo mã QR chuyển khoản, đơn hàng hiện tại đây. Đối chiếu đúng mã{" "}
                  <code className="font-mono">CHMANY ...</code> trong biến động số dư rồi bấm duyệt.
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Chưa có đơn hàng nâng cấp nào. Sau khi lưu tài khoản ngân hàng ở mục 1, học viên bấm
              nâng cấp trên trang <strong>/pricing</strong> sẽ xuất hiện ngay tại đây.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4 font-bold">Nội dung CK</th>
                    <th className="py-2.5 px-4 font-bold">Học viên</th>
                    <th className="py-2.5 px-4 font-bold">Số tiền</th>
                    <th className="py-2.5 px-4 font-bold">Trạng thái</th>
                    <th className="py-2.5 px-4 font-bold">Thời gian</th>
                    <th className="py-2.5 px-4 font-bold text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {order.paymentMemo || `CHMANY ${order.orderCode}`}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">
                          {order.userFullName || "Học viên"}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {order.userEmail || order.userId.slice(0, 8)}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-bold text-primary">
                        {order.amountVnd.toLocaleString("vi-VN")}đ
                      </td>
                      <td className="py-3 px-4">
                        {order.status === "completed" ? (
                          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px]">
                            Đã kích hoạt Pro
                          </Badge>
                        ) : order.status === "pending" ? (
                          <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-[10px]">
                            Chờ chuyển khoản
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] text-slate-500">
                            {order.status}
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-[11px]">
                        {new Date(order.createdAt).toLocaleString("vi-VN")}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {order.status !== "completed" ? (
                          <Button
                            size="sm"
                            onClick={() => handleApproveOrder(order.orderCode)}
                            disabled={approvingOrderCode === order.orderCode}
                            className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-1"
                          >
                            {approvingOrderCode === order.orderCode ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            <span>Xác nhận &amp; Mở Pro</span>
                          </Button>
                        ) : (
                          <span className="text-[11px] text-emerald-700 font-semibold">
                            Hoàn tất
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 3: AI Configuration (Google Gemini) */}
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base font-extrabold text-slate-900">
                  3. Cấu hình AI — Chấm bài Viết, Chấm bài Nói &amp; Gia sư AI (Google Gemini)
                </CardTitle>
                <CardDescription className="text-xs">
                  Chỉ cần dán 1 khóa <strong>GEMINI_API_KEY</strong> để mở khóa đồng thời Chấm Viết
                  AI, Chấm Nói AI (nghe file ghi âm) và Gia sư AI thông minh.
                </CardDescription>
              </div>
            </div>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>Lấy Gemini API Key tại Google AI Studio</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          {/* Feature status pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: "Chấm bài Viết AI", ok: data?.ai.writingAvailable },
              { label: "Chấm bài Nói AI (Audio)", ok: data?.ai.speakingAvailable },
              { label: "Gia sư AI (Gemini + RAG)", ok: data?.ai.tutorAiAvailable },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between text-xs ${
                  item.ok
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              >
                <span className="font-semibold">{item.label}</span>
                <span className="font-extrabold">{item.ok ? "Sẵn sàng" : "Chưa bật"}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-xs font-bold text-slate-700" htmlFor="gemini-key-input">
                  Google Gemini API Key (GEMINI_API_KEY)
                </label>
                {data?.ai.hasGeminiApiKey && (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px] font-mono">
                      Đã lưu: {data.ai.maskedGeminiApiKey}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSaveAi({ clearGemini: true })}
                      disabled={savingAi}
                      className="h-6 px-2 text-[11px] text-red-600 hover:text-red-700 hover:bg-red-50 gap-1"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Xóa key</span>
                    </Button>
                  </div>
                )}
              </div>
              <Input
                id="gemini-key-input"
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder={
                  data?.ai.hasGeminiApiKey
                    ? "Để trống để giữ key hiện tại, hoặc dán key AIza... mới để cập nhật"
                    : "Dán Gemini API Key (bắt đầu bằng AIza...)"
                }
                className="text-xs font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700" htmlFor="gemini-model-select">
                Model Gemini sử dụng
              </label>
              <select
                id="gemini-model-select"
                value={geminiModel}
                onChange={(e) => setGeminiModel(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="gemini-4-hydrogen">gemini-4-hydrogen (Khuyến nghị — nhanh, đa phương thức &amp; hỗ trợ Audio)</option>
                <option value="gemini-4-neon">gemini-4-neon (Cân bằng phân tích sâu &amp; tốc độ)</option>
                <option value="gemini-4-carbon">gemini-4-carbon (Năng lực suy luận cao nhất)</option>
                <option value="gemini-3.8-flash">gemini-3.8-flash (Nhanh, miễn phí Free Tier)</option>
                <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ổn định nhất giờ cao điểm, Free Tier)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700" htmlFor="ai-provider-select">
                Chế độ chọn nhà cung cấp AI
              </label>
              <select
                id="ai-provider-select"
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value as "auto" | "gemini" | "openai")}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="gemini">Ưu tiên Google Gemini (Khuyến nghị)</option>
                <option value="auto">Tự động (Gemini → OpenAI dự phòng)</option>
                <option value="openai">OpenAI (chỉ hỗ trợ Chấm Viết)</option>
              </select>
            </div>
          </div>

          {/* Security assurance note */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 px-3.5 py-2.5 text-[11px] text-slate-700 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>
              Khóa API được lưu trong bảng <code className="font-mono">platform_settings</code> có
              bật bảo mật <strong>RLS chỉ dành riêng cho Admin &amp; Server</strong>, không bao giờ
              trả khóa gốc về trình duyệt của học viên.
            </span>
          </div>

          {aiTestResult && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                aiTestResult.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {aiTestResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{aiTestResult.message}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 flex-wrap pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={handleTestAi}
              disabled={testingAi || savingAi}
              className="text-xs font-bold gap-1.5"
            >
              {testingAi ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-purple-600" />
              )}
              <span>Kiểm tra kết nối Gemini ngay</span>
            </Button>

            <Button
              type="button"
              onClick={() => handleSaveAi()}
              disabled={savingAi}
              className="bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs gap-1.5"
            >
              {savingAi ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <KeyRound className="h-3.5 w-3.5" />
              )}
              <span>Lưu cấu hình AI</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
