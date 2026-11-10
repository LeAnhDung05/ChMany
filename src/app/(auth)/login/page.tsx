"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  User,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
} from "lucide-react";

export type LoginRole = "student" | "teacher" | "admin";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = (searchParams.get("role") as LoginRole) || "student";

  const { login } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState<LoginRole>(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [authAvailable, setAuthAvailable] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailUnconfirmed, setIsEmailUnconfirmed] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((response) => response.json())
      .then((data: unknown) => {
        setAuthAvailable(typeof data === "object" && data !== null && "available" in data && data.available === true);
      })
      .catch(() => setAuthAvailable(false));
  }, []);

  // Role metadata configurations
  const roleConfigs = {
    student: {
      title: "Học Viên (Student)",
      badge: "Dành cho người học",
      badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
      accentBg: "bg-gradient-to-r from-indigo-50 to-blue-50/40 border-indigo-200",
      icon: GraduationCap,
      iconColor: "text-primary bg-primary/10",
      description: "Đăng nhập vào tài khoản học viên đã xác minh.",
      redirectPath: "/dashboard",
      buttonText: "Đăng nhập Học Viên → Bàn học",
    },
    teacher: {
      title: "Giáo Viên / Giảng Viên (Teacher)",
      badge: "Dành cho chuyên môn sư phạm",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      accentBg: "bg-gradient-to-r from-emerald-50 to-teal-50/40 border-emerald-200",
      icon: User,
      iconColor: "text-emerald-700 bg-emerald-100",
      description: "Chỉ tài khoản được cấp vai trò giảng viên mới có quyền truy cập.",
      redirectPath: "/dashboard",
      buttonText: "Đăng nhập Giảng Viên → Bàn làm việc",
    },
    admin: {
      title: "Quản Trị Viên (Admin / CMS)",
      badge: "Toàn quyền quản trị hệ thống",
      badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
      accentBg: "bg-gradient-to-r from-purple-50 to-violet-50/40 border-purple-200",
      icon: ShieldCheck,
      iconColor: "text-purple-700 bg-purple-100",
      description: "Quyền quản trị phải được cấp riêng; chọn tab không cấp quyền.",
      redirectPath: "/admin/dashboard",
      buttonText: "Đăng nhập Quản Trị → Cổng CMS",
    },
  };

  const currentConfig = roleConfigs[selectedRole];
  const IconComponent = currentConfig.icon;

  const handleRoleTabChange = (role: LoginRole) => {
    setSelectedRole(role);
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ địa chỉ email và mật khẩu.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setIsEmailUnconfirmed(false);
    setResendMessage("");

    try {
      const loggedUser = await login(email.trim(), password);
      const isPrivileged = loggedUser.roles?.includes("admin") || loggedUser.roles?.includes("super_admin");
      router.push(isPrivileged ? "/admin/dashboard" : "/dashboard");
    } catch (err: any) {
      const isUnconfirmed =
        err?.code === "EMAIL_NOT_CONFIRMED" ||
        (typeof err?.message === "string" &&
          (err.message.toLowerCase().includes("chưa được kích hoạt") ||
            err.message.toLowerCase().includes("email not confirmed")));

      if (isUnconfirmed) {
        setIsEmailUnconfirmed(true);
      }
      setError(err.message || "Email hoặc mật khẩu không chính xác.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim()) return;
    setIsResending(true);
    setResendMessage("");
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể gửi lại email xác nhận.");
      setResendMessage("✓ Đã gửi lại email! Hãy kiểm tra cả mục Spam / Thư rác.");
    } catch (err: any) {
      setResendMessage(err.message || "Gửi lại thất bại. Vui lòng thử lại sau.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12 bg-slate-50/70">
      <div className="w-full max-w-xl space-y-6">
        {/* BRAND & HEADER BANNER */}
        <div className="text-center space-y-2">
          <Link
            href="/"
            className="inline-block transition-opacity hover:opacity-90 mb-1"
            title={siteConfig.name}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.logo || "/images/logo.png"}
              alt={siteConfig.name}
              className="h-10 sm:h-11 w-auto object-contain mx-auto"
            />
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Đăng Nhập Tài Khoản
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Vai trò được xác định bởi máy chủ sau khi đăng nhập. Chọn tab chỉ đổi mô tả, không cấp quyền.
          </p>
        </div>

        {/* 3 ROLE SELECTOR TABS */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <button
            type="button"
            onClick={() => handleRoleTabChange("student")}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl text-xs font-bold transition-all ${
              selectedRole === "student"
                ? "bg-primary text-white shadow-xs ring-1 ring-primary/40"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className="text-lg mb-1">🎓</span>
            <span>Học Viên</span>
            <span className="text-[10px] font-normal opacity-90 hidden sm:inline">Lộ trình & Thi thử</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleTabChange("teacher")}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl text-xs font-bold transition-all ${
              selectedRole === "teacher"
                ? "bg-emerald-600 text-white shadow-xs ring-1 ring-emerald-600/40"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className="text-lg mb-1">👨‍🏫</span>
            <span>Giáo Viên</span>
            <span className="text-[10px] font-normal opacity-90 hidden sm:inline">Cần được cấp quyền</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleTabChange("admin")}
            className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl text-xs font-bold transition-all ${
              selectedRole === "admin"
                ? "bg-purple-700 text-white shadow-xs ring-1 ring-purple-700/40"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className="text-lg mb-1">🛡️</span>
            <span>Quản Trị (Admin)</span>
            <span className="text-[10px] font-normal opacity-90 hidden sm:inline">Cần được cấp quyền</span>
          </button>
        </div>

        {/* MAIN LOGIN CARD */}
        <Card className="border-slate-200 shadow-md bg-white overflow-hidden">
          {/* Active Role Info Header */}
          <div className={`p-4 px-6 border-b border-slate-200/80 ${currentConfig.accentBg}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${currentConfig.iconColor}`}>
                  <IconComponent className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    {currentConfig.title}
                  </h3>
                  <p className="text-[11px] text-slate-500">{currentConfig.description}</p>
                </div>
              </div>
              <Badge className={`text-[10px] hidden sm:inline-flex ${currentConfig.badgeColor}`}>
                {currentConfig.badge}
              </Badge>
            </div>
          </div>

          <CardContent className="p-6 pt-5">
            {!authAvailable && (
              <div role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                Đăng nhập đang tạm dừng vì dịch vụ xác thực chưa được cấu hình. Không nhập mật khẩu ở trang này.
              </div>
            )}
            {isEmailUnconfirmed && (
              <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-950 space-y-2 animate-in fade-in">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <Mail className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Tài khoản của bạn chưa được kích hoạt qua email</span>
                </div>
                <p className="leading-relaxed text-slate-700 text-[11px]">
                  Hệ thống đã gửi một liên kết xác nhận đến địa chỉ <strong>{email}</strong> khi bạn đăng ký.
                  Vui lòng mở hòm thư email của bạn (<strong>lưu ý kiểm tra kỹ cả thư mục Spam / Thư rác / Quảng cáo</strong>) và bấm vào liên kết để kích hoạt tài khoản.
                </p>
                <div className="pt-1 flex items-center gap-2 flex-wrap">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleResendVerification}
                    disabled={isResending}
                    className="h-8 text-[11px] font-bold border-amber-300 bg-white hover:bg-amber-100 text-amber-900"
                  >
                    {isResending ? "Đang gửi..." : "Gửi lại email xác nhận"}
                  </Button>
                  {resendMessage && <span className="text-[11px] text-emerald-700 font-semibold">{resendMessage}</span>}
                </div>
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200 flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <fieldset disabled={!authAvailable || isSubmitting} className="space-y-4 disabled:opacity-60">
              {/* Email Input */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Địa chỉ Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type="email"
                    required
                    placeholder="nhap-email-cua-ban@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 text-xs h-10"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Mật khẩu</label>
                  <Link href="/forgot-password" className="text-[11px] text-primary hover:underline font-medium">
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 pr-10 text-xs h-10 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                    title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <p className="pt-1 text-[11px] text-slate-500">Phiên đăng nhập được xác minh bởi nhà cung cấp xác thực.</p>

              {/* Main Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className={`w-full gap-2 text-xs font-bold py-5 shadow-xs transition-all ${
                  selectedRole === "admin"
                    ? "bg-purple-700 hover:bg-purple-800 text-white"
                    : selectedRole === "teacher"
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-primary hover:bg-primary/90 text-white"
                }`}
              >
                <span>{isSubmitting ? "Đang xác thực thông tin..." : currentConfig.buttonText}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              </fieldset>
            </form>
          </CardContent>

          <CardFooter className="flex justify-center border-t border-slate-100 pt-4 pb-4 text-xs text-slate-500 bg-white">
            Chưa có tài khoản {selectedRole === "admin" ? "Quản trị" : selectedRole === "teacher" ? "Giảng viên" : "Học viên"}?
            <Link
              href={`/register?role=${selectedRole}`}
              className="ml-1 font-bold text-primary hover:underline"
            >
              Đăng ký ngay
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Đang tải trang đăng nhập...</p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
