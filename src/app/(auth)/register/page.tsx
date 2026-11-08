"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
} from "lucide-react";

export type RegisterRole = "student" | "teacher";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = (searchParams.get("role") as RegisterRole) || "student";

  const { register } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState<RegisterRole>(
    initialRole === "teacher" ? "teacher" : "student"
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [primaryLanguage, setPrimaryLanguage] = useState<"de" | "zh" | "both">("de");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    if (password.length < 6) {
      setError("Mật khẩu phải chứa ít nhất 6 ký tự.");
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

    try {
      const targetLang = primaryLanguage === "zh" ? "zh" : "de";
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role: selectedRole,
        language: targetLang,
      });

      if (selectedRole === "teacher") {
        router.push("/dashboard");
      } else {
        router.push("/onboarding");
      }
    } catch (err: any) {
      setError(err?.message || "Đăng ký tài khoản thất bại. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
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
            Chọn đúng vai trò đăng ký để hệ thống tối ưu hóa quyền hạn và giao diện dành riêng cho bạn.
          </p>
        </div>

        {/* 2 ROLE SELECTION TABS */}
        <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <button
            type="button"
            onClick={() => {
              setSelectedRole("student");
              setError("");
            }}
            className={`flex flex-col items-center justify-center py-3.5 px-3 rounded-xl text-xs font-bold transition-all ${
              selectedRole === "student"
                ? "bg-primary text-white shadow-sm ring-1 ring-primary/40"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className="text-xl mb-1">🎓</span>
            <span>Tài Khoản Học Viên</span>
            <span className="text-[10px] font-normal opacity-90 text-center mt-0.5">
              Học A1-C2, HSK, ôn từ vựng & thi thử
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedRole("teacher");
              setError("");
            }}
            className={`flex flex-col items-center justify-center py-3.5 px-3 rounded-xl text-xs font-bold transition-all ${
              selectedRole === "teacher"
                ? "bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-600/40"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className="text-xl mb-1">👨‍🏫</span>
            <span>Tài Khoản Giảng Viên</span>
            <span className="text-[10px] font-normal opacity-90 text-center mt-0.5">
              Chấm bài luận viết, nhận xét bài nói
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
                    ? "Tạo tài khoản học viên để nhận lộ trình cá nhân hóa và 150+ từ vựng miễn phí."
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
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200 flex items-center gap-2 animate-in fade-in">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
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
                  Địa chỉ Email {selectedRole === "teacher" ? "công tác / trường học" : "cá nhân"}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type="email"
                    required
                    placeholder={selectedRole === "teacher" ? "giangvien@university.edu.vn" : "hocvien@example.com"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 text-xs h-10"
                  />
                </div>
              </div>

              {/* Language Selection */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Ngôn ngữ {selectedRole === "teacher" ? "chuyên môn giảng dạy" : "mục tiêu học chính"}
                </label>
                <div className="grid grid-cols-3 gap-2">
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

                  <button
                    type="button"
                    onClick={() => setPrimaryLanguage("both")}
                    className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-semibold transition-all ${
                      primaryLanguage === "both"
                        ? "border-primary bg-indigo-50 text-primary shadow-xs"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>🌍</span>
                    <span>Cả hai</span>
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
                    minLength={6}
                    placeholder="Tối thiểu 6 ký tự..."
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
                className={`w-full gap-2 text-xs font-bold py-5 shadow-sm transition-all ${
                  selectedRole === "teacher"
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-primary hover:bg-primary/90 text-white"
                }`}
              >
                <span>
                  {isSubmitting
                    ? "Đang khởi tạo tài khoản..."
                    : selectedRole === "teacher"
                    ? "Đăng Ký Tài Khoản Giảng Viên"
                    : "Đăng Ký Học Viên → Thiết Lập Lộ Trình"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex justify-center border-t border-slate-100 pt-4 pb-4 text-xs text-slate-500 bg-white">
            Đã có tài khoản {selectedRole === "teacher" ? "Giảng viên" : "Học viên"}?
            <Link
              href={`/login?role=${selectedRole}`}
              className="ml-1 font-bold text-primary hover:underline"
            >
              Đăng nhập ngay
            </Link>
          </CardFooter>
        </Card>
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
