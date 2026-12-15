"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useAuthStore } from "@/stores/auth-store";
import { CURRENT_PRIVACY_VERSION, CURRENT_TERMS_VERSION } from "@/lib/legal/versions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  ArrowRight,
  ShieldCheck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  BookOpen,
  RotateCcw,
  GraduationCap,
} from "lucide-react";

function RegisterForm() {
  const { register } = useAuthStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [primaryLanguage, setPrimaryLanguage] = useState<"de" | "zh">("de");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [authAvailable, setAuthAvailable] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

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
      .catch(() => {
        // Keep registration form open even if background diagnostic ping times out
        setAuthAvailable(true);
      });
  }, []);

  const hasMinLen = password.length >= 8;
  const hasLetterAndNumber = /[A-Za-z]/.test(password) && /\d/.test(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const getPasswordStrength = () => {
    if (!password) return { label: "", score: 0, color: "bg-slate-200" };
    if (password.length < 8) return { label: "Chưa đủ 8 ký tự", score: 1, color: "bg-red-500" };
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    if (hasMinLen && hasLetterAndNumber && hasSpecial) {
      return { label: "Rất mạnh", score: 4, color: "bg-emerald-500" };
    }
    if (hasMinLen && hasLetterAndNumber) {
      return { label: "Mạnh (Đạt chuẩn)", score: 3, color: "bg-emerald-500" };
    }
    return { label: "Trung bình", score: 2, color: "bg-amber-500" };
  };

  const passwordStrength = getPasswordStrength();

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
      const registeredUser = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role: "student",
        language: primaryLanguage,
        termsAccepted: agreeTerms,
        termsVersion: CURRENT_TERMS_VERSION,
        privacyVersion: CURRENT_PRIVACY_VERSION,
      });

      if (!registeredUser) {
        setRegisteredEmail(email.trim());
        setSuccessMessage(
          "Đã gửi hướng dẫn xác minh đến email của bạn. Hãy xác minh email trước khi đăng nhập."
        );
        return;
      }

      window.location.assign("/onboarding");
      return;
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Đăng ký tài khoản thất bại. Vui lòng thử lại.";
      setError(msg);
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
        {/* HEADER */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <Link
            href="/"
            className="inline-block transition-opacity hover:opacity-90"
            title={siteConfig.name}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.logo || "/images/logo.png"}
              alt={siteConfig.name}
              className="h-10 sm:h-11 w-auto object-contain mx-auto"
            />
          </Link>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-primary">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Dành Riêng Cho Học Viên Mới</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Đăng Ký Tài Khoản Học Viên
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Khởi tạo hồ sơ học viên để lưu tiến độ bài học, thẻ nhớ từ vựng SRS và lịch sử thi thử.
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
                  Hệ thống xác thực người dùng đang hoàn tất thiết lập hạ tầng bảo mật dữ liệu.
                  Học viên vẫn có thể trải nghiệm trực tiếp các khóa học và bài tập công khai.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link href="/courses" className="w-full sm:w-auto">
                  <Button className="w-full gap-2 text-xs font-bold py-2.5 shadow-sm">
                    <BookOpen className="h-4 w-4" />
                    <span>Khám phá các khóa học công khai</span>
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    className="w-full gap-2 text-xs font-semibold py-2.5 border-slate-300"
                  >
                    <span>Đi tới trang Đăng nhập</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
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
                  Chúng tôi đã gửi một liên kết xác thực kích hoạt tài khoản Học viên đến địa chỉ:
                </p>
                <div className="inline-block rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-xs font-mono font-bold text-primary">
                  {registeredEmail}
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-white p-5 text-xs text-left space-y-3 max-w-md mx-auto shadow-sm">
                <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider">
                  📌 4 bước kích hoạt nhanh:
                </span>
                <div className="space-y-2 text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold">
                      1
                    </span>
                    <p>Mở ứng dụng email hoặc hòm thư của bạn.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold">
                      2
                    </span>
                    <p>
                      Tìm email xác nhận từ <strong>{siteConfig.name}</strong> hoặc{" "}
                      <strong>Supabase</strong>.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white text-[10px] font-bold">
                      3
                    </span>
                    <p>
                      <strong>Lưu ý:</strong> Kiểm tra cả thư mục{" "}
                      <strong>Thư rác / Spam / Quảng cáo</strong> nếu chưa thấy trong Hộp thư đến.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                      4
                    </span>
                    <p>Bấm vào liên kết xác nhận trong email, sau đó đăng nhập để bắt đầu học.</p>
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
                    onClick={() => void handleResendVerification()}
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
          <Card className="border-slate-200 shadow-md bg-white overflow-hidden">
            <div className="p-4 px-6 border-b border-slate-200/80 bg-gradient-to-r from-indigo-50 to-blue-50/40">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Hồ Sơ Học Viên Mới (Student Account)
                    </h3>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Miễn phí truy cập lộ trình Tiếng Đức (CEFR) & Tiếng Trung (HSK / TOCFL).
                    </p>
                  </div>
                </div>
                <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200 text-[10px] shrink-0">
                  Học viên
                </Badge>
              </div>
            </div>

            <CardContent className="p-6 pt-5">
              {successMessage && (
                <div
                  role="status"
                  className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
                >
                  {successMessage}
                </div>
              )}
              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200 flex items-center gap-2 animate-in fade-in"
                >
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={(e) => void handleRegister(e)}>
                <fieldset
                  disabled={!authAvailable || isSubmitting}
                  className="min-w-0 space-y-4 disabled:opacity-60"
                >
                  {/* Full Name */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Họ và tên học viên
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input
                        required
                        autoComplete="name"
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
                      Địa chỉ Email cá nhân
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="hocvien@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-9 text-xs h-10"
                      />
                    </div>
                  </div>

                  {/* Language Selection */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Ngôn ngữ mục tiêu muốn bắt đầu trước
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPrimaryLanguage("de")}
                        className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                          primaryLanguage === "de"
                            ? "border-amber-500 bg-amber-50 text-amber-950 shadow-sm ring-1 ring-amber-400"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-base">🇩🇪</span>
                        <div className="text-left">
                          <div>Tiếng Đức</div>
                          <div className="text-[10px] font-normal text-slate-500">CEFR A1 – B2</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPrimaryLanguage("zh")}
                        className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                          primaryLanguage === "zh"
                            ? "border-red-500 bg-red-50 text-red-950 shadow-sm ring-1 ring-red-400"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-base">🇨🇳</span>
                        <div className="text-left">
                          <div>Tiếng Trung</div>
                          <div className="text-[10px] font-normal text-slate-500">HSK & TOCFL</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Mật khẩu bảo mật (Tối thiểu 8 ký tự)
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="Nhập ít nhất 8 ký tự..."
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

                    {password.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        <div className="flex items-center gap-2">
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
                                passwordStrength.score >= 3 ? passwordStrength.color : "bg-slate-200"
                              }`}
                            />
                          </div>
                          <span className="text-[10px] text-slate-600 font-semibold whitespace-nowrap">
                            {passwordStrength.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
                          <span className={hasMinLen ? "text-emerald-700 font-semibold" : ""}>
                            {hasMinLen ? "✓" : "○"} Ít nhất 8 ký tự
                          </span>
                          <span className={hasLetterAndNumber ? "text-emerald-700 font-semibold" : ""}>
                            {hasLetterAndNumber ? "✓" : "○"} Có cả chữ và số
                          </span>
                        </div>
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
                        autoComplete="new-password"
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
                    {confirmPassword.length > 0 && !passwordsMatch && (
                      <p role="alert" className="mt-1 text-[11px] font-semibold text-rose-600">
                        Mật khẩu xác nhận chưa trùng khớp.
                      </p>
                    )}
                  </div>

                  {/* Role Boundary Notice */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>
                      Biểu mẫu này chỉ tạo <strong>Tài khoản Học viên</strong>. Tài khoản Quản trị viên (Admin) được cấp riêng bởi hệ thống.
                    </span>
                  </div>

                  {/* Terms Checkbox */}
                  <div className="pt-0.5">
                    <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        required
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
                      {isSubmitting
                        ? "Đang khởi tạo tài khoản..."
                        : "Đăng Ký Học Viên → Thiết Lập Lộ Trình Học"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </fieldset>
              </form>
            </CardContent>

            <CardFooter className="flex justify-center border-t border-slate-100 pt-4 pb-4 text-xs text-slate-500 bg-slate-50/50">
              Đã có tài khoản?
              <Link href="/login" className="ml-1.5 font-bold text-primary hover:underline">
                Đăng nhập ngay
              </Link>
            </CardFooter>
          </Card>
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
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Đang tải trang đăng ký...</p>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
