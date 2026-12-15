"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { siteConfig } from "@/config/site";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import {
  CheckCircle2,
  Save,
  Crown,
  FileDown,
  AlertTriangle,
  Lock,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import {
  formatVnd,
  isUserLifetimePro,
  isUserPro,
  LIFETIME_PRO_PRICE_VND,
} from "@/lib/subscription";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, setEnrollments, logout, isLoggingOut } = useAuthStore();
  const [fullName, setFullName] = useState(user?.fullName || `Học viên ${siteConfig.name}`);
  const [chineseScript, setChineseScript] = useState<"simplified" | "traditional">(
    user?.preferredChineseScript || "simplified"
  );
  const [timezone, setTimezone] = useState(user?.timezone || "Asia/Ho_Chi_Minh");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<PersistenceStatusInfo>({ state: "idle" });
  const [actionMessage, setActionMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isRequestingDeletion, setIsRequestingDeletion] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setChineseScript(user.preferredChineseScript);
      if (user.timezone) setTimezone(user.timezone);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Cài Đặt Hồ Sơ &amp; Tùy Chọn Học Tập
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Đăng nhập để quản lý hồ sơ, chữ viết tiếng Trung (Giản thể / Phồn thể), múi giờ chuỗi ngày học và xuất dữ liệu cá nhân.
          </p>
        </div>
        <Card className="border-amber-200 bg-amber-50/60">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Lock className="h-5 w-5" />
            </div>
            <CardTitle>Yêu cầu đăng nhập tài khoản học viên</CardTitle>
            <CardDescription>
              Bạn chưa đăng nhập nên chưa thể xem hoặc chỉnh sửa cấu hình hồ sơ cá nhân.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/login">
              <Button>Đăng nhập ngay</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline">Tạo tài khoản mới</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const hasPro = isUserPro(user);
  const hasLifetimePro = isUserLifetimePro(user);

  const handleExportData = async () => {
    setIsExporting(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/user/export-data");
      if (!res.ok) throw new Error("Không thể tải tệp dữ liệu cá nhân lúc này.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${siteConfig.name.toLowerCase()}_data_export_${user.id}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setActionMessage({
        text: "Đã xuất dữ liệu cá nhân thành công theo quy định bảo vệ dữ liệu cá nhân (Luật số 91/2025/QH15 & Nghị định 13/2023/NĐ-CP).",
        type: "success",
      });
    } catch (err: unknown) {
      setActionMessage({
        text: err instanceof Error ? err.message : "Lỗi khi xuất dữ liệu cá nhân.",
        type: "error",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleRequestDeletion = async () => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn gửi yêu cầu xóa vĩnh viễn tài khoản (${user.email}) và toàn bộ dữ liệu học tập không?`
    );
    if (!confirmed) return;

    setIsRequestingDeletion(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/user/request-deletion", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: user.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Không thể gửi yêu cầu xóa tài khoản lúc này.");
      }
      setActionMessage({
        text:
          data?.message ||
          "Đã ghi nhận yêu cầu xóa tài khoản thành công. Hệ thống sẽ xử lý trong vòng 72 giờ.",
        type: "success",
      });
    } catch (err: unknown) {
      setActionMessage({
        text: err instanceof Error ? err.message : "Lỗi khi gửi yêu cầu xóa tài khoản.",
        type: "error",
      });
    } finally {
      setIsRequestingDeletion(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingProfile) return;

    setIsSavingProfile(true);
    setProfileStatus({ state: "saving", message: "Đang lưu cấu hình hồ sơ lên máy chủ..." });

    try {
      const result = await browserLearningClient.updateUserProfile({
        fullName,
        preferredChineseScript: chineseScript,
        timezone,
      });
      if (result.profile) {
        setUser(result.profile as unknown as typeof user);
      }
      if (Array.isArray(result.enrollments)) {
        setEnrollments(result.enrollments as unknown as Parameters<typeof setEnrollments>[0]);
      }
      setProfileStatus({
        state: "saved",
        message: "Đã lưu cấu hình hồ sơ và múi giờ lên cơ sở dữ liệu!",
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setProfileStatus(classifyPersistenceError(err));
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Cài Đặt Hồ Sơ &amp; Tùy Chọn Học Tập
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Quản lý thông tin tài khoản và cấu hình hệ thống chữ viết hiển thị.
        </p>
        <nav aria-label="Kết quả cá nhân" className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-primary">
          <Link href="/analytics">Tiến độ học</Link>
          <Link href="/exam-history">Lịch sử thi</Link>
          <Link href="/leaderboard">Bảng xếp hạng</Link>
        </nav>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-6 border-b border-slate-100 flex flex-row items-center gap-4">
          <UserAvatar
            fullName={fullName}
            email={user.email}
            avatarUrl={user.avatarUrl}
            className="h-16 w-16"
            fallbackClassName="text-lg"
          />
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg font-bold text-slate-900">{fullName}</CardTitle>
              {user.roles.map((r) => (
                <Badge key={r} variant="secondary" className="capitalize text-[10px]">
                  {r}
                </Badge>
              ))}
            </div>
            <CardDescription className="text-xs text-slate-500 mt-1">{user.email}</CardDescription>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {profileStatus.state !== "idle" && (
            <div className="mb-4">
              <PersistenceStatusBanner status={profileStatus} />
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label
                htmlFor="profile-full-name"
                className="text-xs font-semibold text-slate-700 block mb-1"
              >
                Họ và tên hiển thị
              </label>
              <Input
                id="profile-full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="text-xs font-semibold text-slate-700 block mb-1"
              >
                Địa chỉ Email (Định danh)
              </label>
              <Input
                id="profile-email"
                value={user.email}
                disabled
                className="text-xs bg-slate-50 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                Tùy chọn chữ viết tiếng Trung:
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Hệ thống ưu tiên hiển thị từ vựng, thẻ SRS và luyện phát âm theo hệ chữ bạn chọn.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setChineseScript("simplified")}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${
                    chineseScript === "simplified"
                      ? "border-red-500 bg-red-50/50 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="font-bold text-xs text-slate-900 block">Chữ Giản thể (简体)</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    Phổ biến tại Trung Quốc đại lục &amp; các kỳ thi HSK
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setChineseScript("traditional")}
                  className={`rounded-xl border-2 p-3 text-left transition-all ${
                    chineseScript === "traditional"
                      ? "border-red-500 bg-red-50/50 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="font-bold text-xs text-slate-900 block">Chữ Phồn thể (繁體)</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    Phổ biến tại Đài Loan &amp; các kỳ thi TOCFL
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-timezone"
                className="text-xs font-semibold text-slate-700 block mb-1"
              >
                Múi giờ tính chuỗi ngày học (Streak Timezone)
              </label>
              <select
                id="profile-timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-slate-800"
              >
                <option value="Asia/Ho_Chi_Minh">Asia/Ho_Chi_Minh (UTC+7 · Việt Nam)</option>
                <option value="Europe/Berlin">Europe/Berlin (CET/CEST · Đức)</option>
                <option value="Asia/Taipei">Asia/Taipei (UTC+8 · Đài Loan)</option>
                <option value="Asia/Shanghai">Asia/Shanghai (UTC+8 · Trung Quốc)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <Button
                type="submit"
                size="sm"
                disabled={isSavingProfile}
                className="gap-2 text-xs font-semibold"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSavingProfile ? "Đang lưu..." : "Lưu thay đổi"}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* SUBSCRIPTION & MEMBERSHIP STATUS CARD */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500 fill-amber-400" />
              <CardTitle className="text-base font-bold text-slate-900">
                Gói Tài Khoản &amp; Quyền Lợi Học Tập
              </CardTitle>
            </div>
            {hasPro ? (
              <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-xs px-2.5 py-0.5 shadow-sm border-amber-300">
                {hasLifetimePro ? "Pro Vĩnh Viễn" : "Quyền truy cập mở rộng"}
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs text-slate-600 font-semibold">
                GÓI CƠ BẢN (FREE)
              </Badge>
            )}
          </div>
          <CardDescription className="text-xs text-slate-500 mt-1">
            Thông tin chi tiết về gói học, hạn sử dụng và quyền truy cập học liệu.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 block">Cấp bậc tài khoản</span>
              <span className="font-extrabold text-sm text-slate-900 block">
                {hasLifetimePro
                  ? "Pro Vĩnh Viễn"
                  : hasPro
                  ? "Học viên Pro"
                  : "Học viên Cơ bản"}
              </span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 block">Phạm vi học liệu</span>
              <span className="font-bold text-sm text-emerald-700 block">
                {hasPro ? "Toàn bộ lộ trình & đề thi" : "Lộ trình nền tảng (A1–A2, HSK 1–2)"}
              </span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 block">Thời hạn sử dụng</span>
              <span className="font-bold text-sm text-primary block">
                {hasLifetimePro
                  ? "Vĩnh viễn (Trọn đời)"
                  : user.subscriptionExpiresAt
                  ? new Date(user.subscriptionExpiresAt).toLocaleDateString("vi-VN")
                  : "Không giới hạn"}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h5 className="font-bold text-xs text-slate-900">
                {hasPro
                  ? "Đồng bộ dữ liệu riêng biệt cho hệ Tiếng Đức (CEFR) & Tiếng Trung (HSK / TOCFL)."
                  : `Nâng cấp tài khoản vĩnh viễn chỉ ${formatVnd(LIFETIME_PRO_PRICE_VND)} — trả 1 lần, dùng trọn đời.`}
              </h5>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {hasPro
                  ? "Tiến độ bài học, thẻ nhớ từ vựng SRS và lịch sử thi thử được lưu theo tài khoản của bạn."
                  : "Mở khóa toàn bộ khóa học nâng cao Đức B1–B2, Trung HSK 3–4 / TOCFL Band B và toàn bộ đề thi thử."}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!hasPro && (
                <Button
                  type="button"
                  onClick={() => setUpgradeModalOpen(true)}
                  className="font-bold text-xs h-9 gap-1.5"
                >
                  <Crown className="h-3.5 w-3.5" />
                  <span>Nâng cấp {formatVnd(LIFETIME_PRO_PRICE_VND)}</span>
                </Button>
              )}
              <Link href="/pricing">
                <Button variant="outline" className="font-semibold text-xs h-9 bg-white">
                  Xem chi tiết gói học
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      <UpgradeModal open={upgradeModalOpen} onOpenChange={setUpgradeModalOpen} />

      {/* PRIVACY & DATA RIGHTS */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <CardTitle className="text-base font-bold text-slate-900">
              Quyền Riêng Tư &amp; Bảo Vệ Dữ Liệu Cá Nhân
            </CardTitle>
          </div>
          <CardDescription className="text-xs text-slate-500 mt-1">
            Thực thi quyền của chủ thể dữ liệu theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 13/2023/NĐ-CP.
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
            {/* Sign out of current session */}
            <div className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h5 className="font-bold text-xs text-slate-900">
                  Đăng xuất phiên hiện tại
                </h5>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Kết thúc phiên đăng nhập trên thiết bị này một cách an toàn và quay về trang đăng nhập.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid="profile-logout-btn"
                disabled={isLoggingOut}
                onClick={async () => {
                  await logout();
                  router.push("/login");
                  router.refresh();
                }}
                className="text-xs font-semibold text-rose-700 border-rose-200 bg-white hover:bg-rose-50 shrink-0 gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất tài khoản"}</span>
              </Button>
            </div>

            {/* Export Learning Data (Active & Functional) */}
            <div className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h5 className="font-bold text-xs text-slate-900">
                  Tải dữ liệu học tập cá nhân (Xuất JSON)
                </h5>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tải về bản sao lưu toàn bộ thông tin tài khoản, tiến độ bài học, thẻ SRS và kết quả thi của bạn.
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

            {/* Voice Storage Notice & Interactive Account Deletion Request */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 text-xs text-slate-600">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                <span>Bản ghi âm luyện nói &amp; Quyền yêu cầu xóa tài khoản</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                • Các bản ghi âm tại phòng Luyện nói &amp; Shadowing mặc định chỉ xử lý cục bộ trên trình duyệt của bạn và <strong>không được lưu trữ vĩnh viễn trên máy chủ</strong>.
                <br />• Bạn có thể gửi yêu cầu xóa vĩnh viễn tài khoản và dữ liệu cá nhân trực tiếp bên dưới theo Nghị định 13/2023/NĐ-CP &amp; Luật 91/2025/QH15.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isRequestingDeletion}
                  onClick={() => void handleRequestDeletion()}
                  className="text-xs font-semibold text-rose-700 border-rose-200 bg-white hover:bg-rose-50"
                >
                  {isRequestingDeletion ? "Đang gửi yêu cầu..." : "Gửi yêu cầu xóa tài khoản"}
                </Button>
                <Link href="/privacy" className="text-[11px] font-semibold text-primary underline">
                  Xem Chính sách bảo mật
                </Link>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
