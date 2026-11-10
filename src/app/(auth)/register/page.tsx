"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  Clock3,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export type RegisterRole = "student" | "teacher";

function RegisterForm() {
  const router = useRouter();
  const { register } = useAuthStore();
  const selectedRole: RegisterRole = "student";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [primaryLanguage, setPrimaryLanguage] = useState<"de" | "zh">("de");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [authAvailable, setAuthAvailable] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  useEffect(() => {
    fetch("/api/auth/status")
      .then((response) => response.json())
      .then((data: unknown) => {
        const isDataObj = typeof data === "object" && data !== null;
        const checks = isDataObj && "checks" in data ? (data as any).checks : null;
        const isReady = Boolean(
          isDataObj &&
          ("overall_available" in data
            ? (data as any).overall_available === true
            : (data as any).available === true) &&
          checks?.auth_service_ready !== false
        );
        setAuthAvailable(isReady);
      })
      .catch(() => setAuthAvailable(false));
  }, []);

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { label: "", score: 0, color: "bg-slate-200" };
    if (password.length < 6) return { label: "Quá ngắn", score: 1, color: "bg-red-500" };
    const hasNum = /\d/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    if (password.length >= 8 && hasNum && hasSpecial) {
      return { label: "Rất mạnh", score: 4, color: "bg-emerald-500" };
    }
    if (password.length >= 6 && hasNum) {
      return { label: "Trung bình", score: 2, color: "bg-amber-500" };
    }
    return { label: "Yếu", score: 1, color: "bg-orange-500" };
  };

  const passwordStrength = getPasswordStrength();
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Vui lòng điền đầy đủ các thông tin bắt buộc.");
      return;
    }
    if (password.length < 8) {
      setError("Mật khẩu phải chứa ít nhất 8 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không trùng khớp.");
      return;
    }
    if (!agreeTerms) {
      setError("Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");

    try {
      const targetLang = primaryLanguage;
      const registeredUser = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role: selectedRole,
        language: targetLang,
      });

      if (!registeredUser) {
        setRegisteredEmail(email.trim());
        setSuccessMessage("Đã gửi hướng dẫn xác minh đến email của bạn. Hãy xác minh email trước khi đăng nhập.");
        return;
      }

      router.push("/onboarding");
    } catch (err: any) {
      setError(err?.message || "Đăng ký tài khoản thất bại. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!registeredEmail) return;
    setIsResending(true);
    setResendMessage("");
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: registeredEmail }),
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
        {/* HEADER */}
        <div className="text-center space-y-2">
          <Link
            href="/"
            className="inline-block transition-opacity hover:opacity-90 mb-1"
            title={siteConfig.name}
          >
            <img
              src={siteConfig.logo || "/images/logo.png"}
              alt={siteConfig.name}
              className="h-10 sm:h-11 w-auto object-contain mx-auto"
            />
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Đăng Ký Tài Khoản Phân Quyền
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Hiện chỉ nhận đăng ký học viên khi dịch vụ xác thực đã được cấu hình. Vai trò giảng viên cần được cấp riêng.
          </p>
        </div>

        {!authAvailable ? (
          <Card className="border-amber-200 shadow-sm bg-white overflow-hidden">
            <div className="p-6 sm:p-8 text-center space-y-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                <Lock className="h-7 w-7" />
              </div>

              <div className="space-y-2">
                <Badge variant="warning" className="text-xs px-3 py-1 font-bold">
                  Tính năng đang tạm dừng
                </Badge>
                <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Đăng Ký Tài Khoản Học Viên Đang Tạm Dừng
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Hệ thống xác thực người dùng đang hoàn tất thiết lập hạ tầng bảo mật dữ liệu và phân quyền cơ sở dữ liệu.
                  Để bảo vệ quyền riêng tư và an toàn thông tin, tính năng tự đăng ký và biểu mẫu nhập mật khẩu hiện được ẩn hoàn toàn trên giao diện.
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 text-left space-y-2.5 max-w-md mx-auto">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Trạng thái bảo vệ an toàn thông tin:</span>
                </div>
                <ul className="space-y-1.5 text-slate-600 list-disc pl-4 leading-relaxed">
                  <li>
                    Biểu mẫu <strong>không tiếp nhận mật khẩu</strong> hoặc dữ liệu cá nhân tại trang này.
                  </li>
                  <li>
                    Tuyệt đối <strong>không gửi bất kỳ dữ liệu biểu mẫu nào</strong> lên máy chủ.
                  </li>
                  <li>
                    Học viên có thể trực tiếp trải nghiệm đầy đủ các bài học và bài tập công khai mà <strong>không cần tài khoản</strong>.
                  </li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link href="/courses" className="w-full sm:w-auto">
                  <Button className="w-full gap-2 text-xs font-bold py-2.5 shadow-sm">
                    <BookOpen className="h-4 w-4" />
                    <span>Khám phá các khóa học công khai</span>
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full gap-2 text-xs font-semibold py-2.5 border-slate-300">
                    <span>Đăng nhập tài khoản nội bộ</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>

              <div className="border-t border-slate-100 pt-4 text-xs text-slate-500">
                Tìm hiểu thêm tại{" "}
                <Link href="/features" className="text-primary hover:underline font-semibold">
                  Trạng thái tính năng
                </Link>{" "}
                hoặc{" "}
                <Link href="/privacy" className="text-primary hover:underline font-semibold">
                  Thông báo dữ liệu cá nhân
                </Link>
                .
              </div>
            </div>
          </Card>
        ) : registeredEmail ? (
          <Card className="border-indigo-200 shadow-md bg-white overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-6 sm:p-8 text-center space-y-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-100 text-primary shadow-inner">
                <Mail className="h-8 w-8" />
              </div>

              <div className="space-y-2">
                <Badge variant="default" className="text-xs px-3 py-1 font-bold bg-primary text-white">
                  Xác Thực Tài Khoản Email
                </Badge>
                <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Kiểm Tra Hộp Thư Email Của Bạn
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Chúng tôi đã gửi một liên kết xác thực kích hoạt tài khoản đến địa chỉ:
                </p>
                <div className="inline-block rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-xs font-mono font-bold text-primary">
                  {registeredEmail}
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-white p-5 text-xs text-left space-y-3 max-w-md mx-auto shadow-2xs">
                <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider">
                  📌 Các bước kích hoạt tài khoản để vào học:
                </span>
                <div className="space-y-2 text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold">1</span>
                    <p>Mở ứng dụng email hoặc hòm thư của bạn.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold">2</span>
                    <p>Tìm email từ <strong>ChMany</strong> hoặc <strong>Supabase</strong> với tiêu đề <em>&quot;Confirm your signup&quot;</em>.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white text-[10px] font-bold">3</span>
                    <p><strong>Lưu ý quan trọng:</strong> Nếu không thấy ở Hộp thư đến, vui lòng kiểm tra kỹ cả thư mục <strong>Thư rác / Spam / Quảng cáo</strong>.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white text-[10px] font-bold">4</span>
                    <p>Bấm vào liên kết xác nhận trong email để kích hoạt, sau đó đăng nhập và bắt đầu học tập.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 max-w-md mx-auto">
                <Link href="/login" className="block w-full">
                  <Button className="w-full gap-2 text-xs font-bold py-5 shadow-sm">
                    <span>Tôi đã xác nhận xong → Đi đến Đăng nhập</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={isResending}
                    className="font-semibold text-primary hover:underline text-[11px] flex items-center gap-1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{isResending ? "Đang gửi lại..." : "Chưa nhận được? Gửi lại email"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegisteredEmail(null)}
                    className="text-[11px] text-slate-500 hover:text-slate-800"
                  >
                    Đổi địa chỉ email khác
                  </button>
                </div>

                {resendMessage && (
                  <p className="text-xs text-emerald-700 font-semibold bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                    {resendMessage}
                  </p>
                )}
              </div>
            </div>
          </Card>
        ) : (
          <>
        {/* 2 ROLE SELECTION TABS */}
        <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <button
            type="button"
            onClick={() => setError("")}
            className={`flex flex-col items-center justify-center py-3.5 px-3 rounded-xl text-xs font-bold transition-all ${
              selectedRole === "student"
                ? "bg-primary text-white shadow-sm ring-1 ring-primary/40"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className="text-xl mb-1">🎓</span>
            <span>Tài Khoản Học Viên</span>
            <span className="text-[10px] font-normal opacity-90 text-center mt-0.5">
              Đức A1-A2, HSK 1-2, TOCFL Level 1
            </span>
          </button>

          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex cursor-not-allowed flex-col items-center justify-center rounded-xl px-3 py-3.5 text-xs font-bold text-slate-400 opacity-70"
          >
            <span className="text-xl mb-1">👨‍🏫</span>
            <span>Giảng viên (chưa khả dụng)</span>
            <span className="text-[10px] font-normal opacity-90 text-center mt-0.5">
              Vai trò chỉ được cấp riêng
            </span>
          </button>
        </div>

        {/* REGISTRATION FORM CARD */}
        <Card className="border-slate-200 shadow-md bg-white overflow-hidden">
          <div
            className={`p-4 px-6 border-b border-slate-200/80 ${
              selectedRole === "student"
                ? "bg-gradient-to-r from-indigo-50 to-blue-50/40"
                : "bg-gradient-to-r from-emerald-50 to-teal-50/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  {selectedRole === "student" ? "Đăng ký học viên mới" : "Đăng ký giảng viên / trợ giảng"}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {selectedRole === "student"
                    ? "Tạo tài khoản học viên để chọn ngôn ngữ và xem nội dung hiện có."
                    : "Tạo tài khoản giáo viên để tham gia hội đồng chấm thi và hỗ trợ học viên."}
                </p>
              </div>
              <Badge
                className={
                  selectedRole === "student"
                    ? "bg-indigo-100 text-indigo-800 border-indigo-200 text-[10px]"
                    : "bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px]"
                }
              >
                {selectedRole === "student" ? "Học viên" : "Giảng viên"}
              </Badge>
            </div>
          </div>

          <CardContent className="p-6 pt-5">
            {!authAvailable && (
              <div role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                Đăng ký đang tạm dừng vì dịch vụ xác thực chưa được cấu hình. Không nhập mật khẩu ở trang này.
              </div>
            )}
            {successMessage && (
              <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                {successMessage}
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200 flex items-center gap-2 animate-in fade-in">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister}>
              <fieldset disabled={!authAvailable || isSubmitting} className="space-y-4 disabled:opacity-60">
              {/* Full Name */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Họ và tên đầy đủ
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    required
                    placeholder="Nguyễn Văn Đức"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-9 text-xs h-10"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Địa chỉ Email {"cá nhân"}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type="email"
                    required
                    placeholder={"hocvien@example.com"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 text-xs h-10"
                  />
                </div>
              </div>

              {/* Language Selection */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Ngôn ngữ {"mục tiêu học chính"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPrimaryLanguage("de")}
                    className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-semibold transition-all ${
                      primaryLanguage === "de"
                        ? "border-amber-400 bg-amber-50 text-amber-900 shadow-xs"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>🇩🇪</span>
                    <span>Tiếng Đức</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrimaryLanguage("zh")}
                    className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-semibold transition-all ${
                      primaryLanguage === "zh"
                        ? "border-red-400 bg-red-50 text-red-900 shadow-xs"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>🇨🇳</span>
                    <span>Tiếng Trung</span>
                  </button>

                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Mật khẩu bảo mật
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Tối thiểu 8 ký tự..."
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

                {/* Password strength indicator */}
                {password.length > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden flex gap-1">
                      <div
                        className={`h-full flex-1 rounded-full ${
                          passwordStrength.score >= 1 ? passwordStrength.color : "bg-slate-200"
                        }`}
                      />
                      <div
                        className={`h-full flex-1 rounded-full ${
                          passwordStrength.score >= 2 ? passwordStrength.color : "bg-slate-200"
                        }`}
                      />
                      <div
                        className={`h-full flex-1 rounded-full ${
                          passwordStrength.score >= 4 ? passwordStrength.color : "bg-slate-200"
                        }`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium whitespace-nowrap">
                      {passwordStrength.label}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Xác nhận lại mật khẩu
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Nhập lại mật khẩu..."
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-9 pr-10 text-xs h-10 font-mono"
                  />
                  {confirmPassword.length > 0 && (
                    <div className="absolute right-3 top-3">
                      {passwordsMatch ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-500" />
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="pt-1">
                <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 mt-0.5 shrink-0"
                  />
                  <span className="leading-relaxed">
                    Tôi đồng ý với{" "}
                    <Link href="/terms" className="text-primary hover:underline font-semibold">
                      Điều khoản dịch vụ
                    </Link>{" "}
                    và{" "}
                    <Link href="/privacy" className="text-primary hover:underline font-semibold">
                      Chính sách bảo mật
                    </Link>{" "}
                    của {siteConfig.name}.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full gap-2 text-xs font-bold py-5 shadow-sm transition-all bg-primary hover:bg-primary/90 text-white"
              >
                <span>
                  {isSubmitting ? "Đang khởi tạo tài khoản..." : "Đăng Ký Học Viên → Thiết Lập Lộ Trình"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              </fieldset>
            </form>
          </CardContent>

          <CardFooter className="flex justify-center border-t border-slate-100 pt-4 pb-4 text-xs text-slate-500 bg-white">
            Đã có tài khoản {"Học viên"}?
            <Link
              href={`/login?role=${selectedRole}`}
              className="ml-1 font-bold text-primary hover:underline"
            >
              Đăng nhập ngay
            </Link>
          </CardFooter>
        </Card>
        </>
        )}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Đang tải trang đăng ký...</p>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
