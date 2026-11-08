"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { KeyRound, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Không thể gửi email khôi phục.");
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi email khôi phục.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border-slate-200 shadow-md">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-3">
            <KeyRound className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">Quên Mật Khẩu</CardTitle>
          <CardDescription className="text-xs">
            Nhập email tài khoản của bạn để nhận hướng dẫn khôi phục mật khẩu.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="rounded-xl bg-emerald-50 p-6 text-center text-emerald-800">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-2" />
              <h4 className="font-bold text-sm">Đã gửi email khôi phục!</h4>
              <p className="text-xs text-emerald-700 mt-1">
                Vui lòng kiểm tra hộp thư đến của <strong>{email}</strong> để tạo lại mật khẩu mới.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Địa chỉ Email tài khoản
                </label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full text-xs font-semibold">
                {loading ? "Đang gửi..." : "Gửi liên kết khôi phục"}
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="flex justify-center border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Link href="/login" className="flex items-center gap-1 font-semibold text-primary hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại đăng nhập</span>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

