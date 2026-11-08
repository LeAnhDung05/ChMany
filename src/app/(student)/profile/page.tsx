"use client";

import { useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  Mail,
  Languages,
  CheckCircle2,
  ShieldCheck,
  Save,
  Globe2,
  Crown,
  Sparkles,
  Zap,
  Flame,
  FileDown,
  Trash2,
  AlertTriangle,
  Lock,
} from "lucide-react";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { isUserPro } from "@/lib/subscription";

export default function ProfilePage() {
  const { user, setUser, enrollments } = useAuthStore();
  const [fullName, setFullName] = useState(user?.fullName || "Nguyễn Văn Đức");
  const [chineseScript, setChineseScript] = useState<"simplified" | "traditional">(
    user?.preferredChineseScript || "simplified"
  );
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [isDeletingVoice, setIsDeletingVoice] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const hasPro = isUserPro(user);

  const handleDeleteVoiceRecordings = async () => {
    if (!confirm("Bạn có chắc chắn muốn xóa toàn bộ các bản ghi âm phát âm giọng nói của mình không? Hành động này không thể hoàn tác.")) {
      return;
    }
    setIsDeletingVoice(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/user/delete-voice-recordings", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setActionMessage({ text: data.message, type: "success" });
    } catch (err: any) {
      setActionMessage({ text: err.message || "Lỗi khi xóa ghi âm", type: "error" });
    } finally {
      setIsDeletingVoice(false);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/user/export-data");
      if (!res.ok) throw new Error("Không thể tải tệp dữ liệu");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chmany_data_export_${user?.id || "student"}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setActionMessage({ text: "Đã xuất dữ liệu cá nhân thành công theo chuẩn Nghị định 13/2023.", type: "success" });
    } catch (err: any) {
      setActionMessage({ text: err.message || "Lỗi khi xuất dữ liệu", type: "error" });
    } finally {
      setIsExporting(false);
    }
  };

  const handleRequestDeletion = async () => {
    if (!confirm("CẢNH BÁO: Bạn có chắc chắn muốn yêu cầu xóa vĩnh viễn tài khoản và toàn bộ lịch sử học tập? Sau 30 ngày dữ liệu sẽ bị xóa hoàn toàn khỏi máy chủ.")) {
      return;
    }
    try {
      const res = await fetch("/api/user/request-deletion", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      alert(data.message);
    } catch (err: any) {
      alert(err.message || "Không thể gửi yêu cầu lúc này.");
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setUser({
      ...user,
      fullName,
      preferredChineseScript: chineseScript,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Cài Đặt Hồ Sơ & Tùy Chọn Học Tập
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Quản lý thông tin tài khoản và cấu hình hệ thống chữ viết hiển thị.
        </p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-6 border-b border-slate-100 flex flex-row items-center gap-4">
          <Avatar className="h-16 w-16 text-lg">
            <AvatarFallback className="font-extrabold text-primary">
              {fullName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg font-bold text-slate-900">{fullName}</CardTitle>
              {user?.roles.map((r) => (
                <Badge key={r} variant="secondary" className="capitalize text-[10px]">
                  {r}
                </Badge>
              ))}
            </div>
            <CardDescription className="text-xs text-slate-500 mt-1">
              {user?.email}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {savedSuccess && (
            <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Cập nhật tùy chọn hồ sơ thành công!</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Họ và tên hiển thị
              </label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Địa chỉ Email (Định danh)
              </label>
              <Input
                value={user?.email || ""}
                disabled
                className="text-xs bg-slate-50 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                Tùy chọn chữ viết tiếng Trung:
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Hệ thống hỗ trợ chuyển đổi tự động toàn bộ từ vựng và bài đọc sang kiểu chữ bạn mong muốn.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setChineseScript("simplified")}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${
                    chineseScript === "simplified"
                      ? "border-red-500 bg-red-50/50 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="font-bold text-xs text-slate-900 block">Chữ Giản thể (简体)</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    Phổ biến tại Trung Quốc đại lục & các kỳ thi HSK
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setChineseScript("traditional")}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${
                    chineseScript === "traditional"
                      ? "border-red-500 bg-red-50/50 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="font-bold text-xs text-slate-900 block">Chữ Phồn thể (繁體)</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    Phổ biến tại Đài Loan & các kỳ thi TOCFL
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <Button type="submit" size="sm" className="gap-2 text-xs font-semibold">
                <Save className="h-3.5 w-3.5" />
                <span>Lưu thay đổi</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* SUBSCRIPTION & VIP MEMBERSHIP STATUS CARD */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500 fill-amber-400" />
              <CardTitle className="text-base font-bold text-slate-900">
                Gói Tài Khoản & Quyền Lợi Học Tập
              </CardTitle>
            </div>
            {hasPro ? (
              <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-xs px-2.5 py-0.5 shadow-xs border-amber-300">
                👑 VIP PRO ACTIVE
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs text-slate-600 font-semibold">
                GÓI CƠ BẢN (FREE)
              </Badge>
            )}
          </div>
          <CardDescription className="text-xs text-slate-500 mt-1">
            Thông tin chi tiết về gói học, hạn sử dụng và quyền truy cập bài học chuyên sâu.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 block">Cấp bậc tài khoản</span>
              <span className="font-extrabold text-sm text-slate-900 block">
                {hasPro ? "Hội Viên Chuyên Sâu Pro" : "Học Viên Cơ Bản"}
              </span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 block">Chu kỳ thanh toán</span>
              <span className="font-bold text-sm text-slate-700 block">
                {user?.billingCycle === "yearly"
                  ? "Theo Năm (1.490.000đ)"
                  : user?.billingCycle === "monthly"
                  ? "Theo Tháng (199.000đ)"
                  : "Miễn phí vĩnh viễn"}
              </span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 block">Thời hạn sử dụng</span>
              <span className="font-bold text-sm text-primary block">
                {user?.subscriptionExpiresAt
                  ? new Date(user.subscriptionExpiresAt).toLocaleDateString("vi-VN")
                  : hasPro
                  ? "Không giới hạn"
                  : "Không áp dụng"}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h5 className="font-bold text-xs text-slate-900">
                {hasPro
                  ? "Tài khoản của bạn đã được mở khóa toàn bộ khóa học A1-C2, HSK 1-9 & TOCFL"
                  : "Nâng cấp gói Pro để học không giới hạn bài học B1-C2 và thi thử chuẩn quốc tế"}
              </h5>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {hasPro
                  ? "Bạn có thể tự do tham gia bất kỳ kỳ thi thử Goethe, telc, HSK, TOCFL nào mà không bị giới hạn số lượt."
                  : "Gói cơ bản chỉ cho phép học thử trình độ A1 & HSK 1 và ôn tập tối đa 30 từ/ngày."}
              </p>
            </div>
            <Button
              onClick={() => setUpgradeModalOpen(true)}
              className={`shrink-0 font-bold text-xs h-9 ${
                hasPro
                  ? "bg-slate-800 hover:bg-slate-900 text-white"
                  : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-xs"
              }`}
            >
              {hasPro ? (
                <span>Gia hạn / Nâng cấp gói</span>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 mr-1 text-amber-200" />
                  <span>Nâng Cấp VIP Pro Ngay</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* PRIVACY & DATA RIGHTS (DECREE 13/2023/ND-CP) */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-indigo-600" />
            <CardTitle className="text-base font-bold text-slate-900">
              Quyền Riêng Tư & Bảo Vệ Dữ Liệu Cá Nhân
            </CardTitle>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-1">
            Thực thi đầy đủ các quyền của chủ thể dữ liệu theo Nghị định số 13/2023/NĐ-CP của Chính phủ.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          {actionMessage && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                actionMessage.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{actionMessage.text}</span>
            </div>
          )}

          <div className="space-y-3">
            {/* Delete Voice Recordings */}
            <div className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h5 className="font-bold text-xs text-slate-900">
                  Xóa toàn bộ bản thu âm giọng nói (Voice Deletion)
                </h5>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Xóa vĩnh viễn các file audio phát âm của bạn trong phòng thi Nói và bài tập Speaking.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDeleteVoiceRecordings}
                disabled={isDeletingVoice}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                <span>{isDeletingVoice ? "Đang xóa..." : "Xóa bản ghi âm"}</span>
              </Button>
            </div>

            {/* Export Learning Data */}
            <div className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h5 className="font-bold text-xs text-slate-900">
                  Tải dữ liệu học tập cá nhân (Xuất JSON)
                </h5>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tải về bản sao lưu toàn bộ thông tin tài khoản, tiến độ bài học và kết quả thi theo Điều 9 Nghị định 13.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportData}
                disabled={isExporting}
                className="text-xs font-semibold text-primary hover:bg-indigo-50 border-indigo-200 shrink-0"
              >
                <FileDown className="h-3.5 w-3.5 mr-1" />
                <span>{isExporting ? "Đang tải..." : "Tải dữ liệu JSON"}</span>
              </Button>
            </div>

            {/* Account Deletion Request */}
            <div className="p-3.5 rounded-xl border border-rose-100 bg-rose-50/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h5 className="font-bold text-xs text-rose-900 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                  Yêu cầu xóa tài khoản vĩnh viễn
                </h5>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Hủy kích hoạt tài khoản và xóa bỏ toàn bộ lịch sử điểm số, từ vựng và tiến độ khỏi máy chủ.
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleRequestDeletion}
                className="text-xs font-semibold shrink-0"
              >
                Yêu cầu xóa tài khoản
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <UpgradeModal
        open={upgradeModalOpen}
        onOpenChange={setUpgradeModalOpen}
        reasonMessage="Nâng cấp gói Pro để truy cập đầy đủ bài học, kho từ vựng và đề thi nâng cao."
      />
    </div>
  );
}

