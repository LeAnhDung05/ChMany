"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, Lock, Sparkles } from "lucide-react";

export default function ProgressPage() {
  const { user } = useAuthStore();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Tiến độ học tập</h1>
        <p className="mt-1 text-sm text-slate-600">Chuỗi ngày học, XP và huy hiệu sẽ hiển thị khi có lưu trữ tiến độ bền vững.</p>
      </div>
      <Card className="border-amber-200 bg-amber-50/60">
        <CardHeader>
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Lock className="h-5 w-5" />
          </div>
          <CardTitle>{user ? "Theo dõi tiến độ đang được hoàn thiện" : "Đăng nhập để chuẩn bị theo dõi tiến độ"}</CardTitle>
          <CardDescription>
            {user
              ? "Tài khoản đã xác thực, nhưng tiến độ học hiện vẫn nằm trong bộ nhớ tạm của ứng dụng và có thể mất khi máy chủ khởi động lại. Chưa có số liệu XP, streak hoặc huy hiệu đáng tin cậy để hiển thị."
              : "Chưa có phiên học viên đã xác thực. Chỉ số mẫu không được hiển thị như thành tích thật."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/courses" className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90">Xem khóa học</Link>
          <div className="flex items-center gap-2 text-sm text-slate-600"><Flame className="h-4 w-4" /><Sparkles className="h-4 w-4" /> XP và chuỗi học chưa khả dụng</div>
        </CardContent>
      </Card>
    </div>
  );
}
