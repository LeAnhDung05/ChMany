"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export type LoginRole = "student" | "admin";

function LoginForm() {
  const searchParams = useSearchParams();
  const rawRoleParam = searchParams.get("role");
  const rawNextParam = searchParams.get("next");
  const authRequiredReason = searchParams.get("reason") === "auth_required";
  const initialRole: LoginRole = rawRoleParam === "admin" ? "admin" : "student";

  const safeNextPath =
    rawNextParam &&
    rawNextParam.startsWith("/") &&
    !rawNextParam.startsWith("//") &&
    !rawNextParam.startsWith("/login") &&
    !rawNextParam.startsWith("/register")
      ? rawNextParam
      : null;

  const { user, login, checkAuth } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState<LoginRole>(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [authAvailable, setAuthAvailable] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailUnconfirmed, setIsEmailUnconfirmed] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    checkAuth().catch(() => {});
  }, [checkAuth]);

  useEffect(() => {
    if (!user || rawRoleParam === "admin" || isSubmitting) return;
    const isPrivileged =
      user.roles?.includes("admin") || user.roles?.includes("super_admin");
    const destination = safeNextPath || (isPrivileged ? "/admin/dashboard" : "/dashboard");
    window.location.assign(destination);
  }, [user, rawRoleParam, safeNextPath, isSubmitting]);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((response) => response.json())
      .then((data: unknown) => {
        const isDataObj = typeof data === "object" && data !== null;
        const dataRec = isDataObj ? (data as Record<string, unknown>) : {};
        if (isDataObj && dataRec.status === "unconfigured") {
          setAuthAvailable(false);
        } else {
          setAuthAvailable(true);
        }
      })
      .catch(() => setAuthAvailable(true));
  }, []);

  const roleConfigs = {
    student: {
      title: "Cổng Đăng Nhập Học Viên",
      badge: "Tài khoản Học viên",
      badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
      accentBg: "bg-gradient-to-r from-indigo-50 to-blue-50/40 border-indigo-200",
      icon: GraduationCap,
      iconColor: "text-primary bg-primary/10",
      description: "Truy cập lộ trình học Tiếng Đức & Tiếng Trung, kho từ vựng SRS và phòng thi thử.",
      buttonText: "Đăng nhập Học Viên → Vào Bàn Học",
    },
    admin: {
      title: "Cổng Quản Trị Hệ Thống (Admin CMS)",
      badge: "Tài khoản cấp riêng",
      badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
      accentBg: "bg-gradient-to-r from-purple-50 to-violet-50/40 border-purple-200",
      icon: ShieldCheck,
      iconColor: "text-purple-700 bg-purple-100",
      description: "Dành riêng cho Quản trị viên được cấp tài khoản nội bộ (Không tự đăng ký).",
      buttonText: "Đăng nhập Quản Trị → Mở Cổng CMS",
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
      const isPrivileged =
        loggedUser.roles?.includes("admin") || loggedUser.roles?.includes("super_admin");
      const destination = safeNextPath || (isPrivileged ? "/admin/dashboard" : "/dashboard");
      // Full browser navigation ensures fresh session cookies bypass Next.js client router prefetch cache
      window.location.assign(destination);
      return;
    } catch (err: unknown) {
      const errObj = err as { code?: string; message?: string } | null;
      const msg = errObj?.message || "Email hoặc mật khẩu không chính xác.";
      const isUnconfirmed =
        errObj?.code === "EMAIL_NOT_CONFIRMED" ||
        msg.toLowerCase().includes("chưa được kích hoạt") ||
        msg.toLowerCase().includes("email not confirmed");

      if (isUnconfirmed) {
        setIsEmailUnconfirmed(true);
      }
      setError(msg);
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
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Không thể gửi lại email xác nhận.");
      setResendMessage("✓ Đã gửi lại email! Hãy kiểm tra cả mục Spam / Thư rác.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gửi lại thất bại. Vui lòng thử lại sau.";
      setResendMessage(msg);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10 bg-slate-50/70">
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
            {selectedRole === "admin" ? "Đăng Nhập Quản Trị" : `Đăng Nhập ${siteConfig.name}`}
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {selectedRole === "admin"
              ? "Tài khoản Quản trị viên (Admin) được cấp định danh riêng bởi hệ thống."
              : "Truy cập bàn học, đồng bộ tiến độ bài học, thẻ từ vựng SRS và lịch sử bài luyện của bạn."}
          </p>
        </div>

        {authRequiredReason && selectedRole === "student" && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-xs text-indigo-900 flex items-start gap-2.5 shadow-sm">
            <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">Yêu cầu tài khoản để vào học:</strong> Vui lòng đăng
              nhập hoặc{" "}
              <Link href="/register" className="underline font-bold text-primary">
                đăng ký tài khoản miễn phí
              </Link>{" "}
              để truy cập giáo trình, từ vựng và phòng thi thử.
            </div>
          </div>
        )}

        {/* PORTAL TABS: Only surface Admin portal switch when accessed via /login?role=admin */}
        {rawRoleParam === "admin" && (
          <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <button
              type="button"
              onClick={() => handleRoleTabChange("student")}
              className={`flex items-center justify-center gap-2.5 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedRole === "student"
                  ? "bg-primary text-white shadow-sm ring-1 ring-primary/40"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <div className="text-left">
                <div>Học Viên</div>
                <div className="text-[10px] font-normal opacity-85 hidden sm:block">
                  Vào bàn học & Luyện thi
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleTabChange("admin")}
              className={`flex items-center justify-center gap-2.5 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedRole === "admin"
                  ? "bg-purple-700 text-white shadow-sm ring-1 ring-purple-700/40"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <div className="text-left">
                <div>Quản Trị Viên (Admin)</div>
                <div className="text-[10px] font-normal opacity-85 hidden sm:block">
                  Tài khoản cấp riêng nội bộ
                </div>
              </div>
            </button>
          </div>
        )}

        {/* MAIN LOGIN CARD */}
        <Card className="border-slate-200 shadow-md bg-white overflow-hidden">
          {/* Active Role Info Header */}
          <div className={`p-4 px-6 border-b border-slate-200/80 ${currentConfig.accentBg}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${currentConfig.iconColor}`}
                >
                  <IconComponent className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    {currentConfig.title}
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">{currentConfig.description}</p>
                </div>
              </div>
              <Badge className={`text-[10px] shrink-0 hidden sm:inline-flex ${currentConfig.badgeColor}`}>
                {currentConfig.badge}
              </Badge>
            </div>
          </div>

          <CardContent className="p-6 pt-5">
            {selectedRole === "admin" && (
              <div className="mb-4 rounded-xl border border-purple-200 bg-purple-50/60 p-3 text-[11px] text-purple-950 flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-purple-700 shrink-0 mt-0.5" />
                <div>
                  <strong>Chính sách bảo mật Quản trị:</strong> Tài khoản Admin không mở đăng ký công khai. Hệ thống sẽ xác thực quyền hạn trực tiếp từ bảng phân quyền máy chủ (RBAC) sau khi đăng nhập.
                </div>
              </div>
            )}

            {!authAvailable && (
              <div
                role="status"
                className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950"
              >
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
                  Vui lòng mở hòm thư email của bạn (<strong>kiểm tra kỹ cả mục Spam / Thư rác</strong>) và bấm vào liên kết để kích hoạt tài khoản.
                </p>
                <div className="pt-1 flex items-center gap-2 flex-wrap">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleResendVerification()}
                    disabled={isResending}
                    className="h-8 text-[11px] font-bold border-amber-300 bg-white hover:bg-amber-100 text-amber-900"
                  >
                    {isResending ? "Đang gửi..." : "Gửi lại email xác nhận"}
                  </Button>
                  {resendMessage && (
                    <span className="text-[11px] text-emerald-700 font-semibold">{resendMessage}</span>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200 flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleLogin(e)}>
              <fieldset
                disabled={!authAvailable || isSubmitting}
                className="space-y-4 disabled:opacity-60"
              >
                {/* Email Input */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Địa chỉ Email {selectedRole === "admin" ? "Quản trị viên" : "Học viên"}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={
                        selectedRole === "admin"
                          ? "admin@chmany.edu.vn"
                          : "nhap-email-cua-ban@gmail.com"
                      }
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
                    <Link
                      href="/forgot-password"
                      className="text-[11px] text-primary hover:underline font-medium"
                    >
                      Quên mật khẩu?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9 pr-10 text-xs h-10 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                      title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 pt-0.5 text-[11px] text-slate-500">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>Phiên đăng nhập được mã hóa và bảo vệ bởi Supabase Auth & Row Level Security.</span>
                </div>

                {/* Main Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full gap-2 text-xs font-bold py-5 shadow-sm transition-all ${
                    selectedRole === "admin"
                      ? "bg-purple-700 hover:bg-purple-800 text-white"
                      : "bg-primary hover:bg-primary/90 text-white"
                  }`}
                >
                  <span>
                    {isSubmitting ? "Đang xác thực thông tin..." : currentConfig.buttonText}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </fieldset>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col sm:flex-row items-center justify-center gap-1 border-t border-slate-100 pt-4 pb-4 text-xs text-slate-500 bg-slate-50/50">
            {selectedRole === "student" ? (
              <div>
                Chưa có tài khoản Học viên?
                <Link href="/register" className="ml-1.5 font-bold text-primary hover:underline">
                  Đăng ký tài khoản Học viên mới →
                </Link>
              </div>
            ) : (
              <div className="text-center text-[11px] text-slate-600">
                🔒 Tài khoản Quản trị (Admin) được cấp riêng nội bộ. Nếu bạn là người học, hãy{" "}
                <Link href="/register" className="font-bold text-primary hover:underline">
                  Đăng ký tài khoản Học viên tại đây
                </Link>
                .
              </div>
            )}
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
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Đang tải trang đăng nhập...</p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
