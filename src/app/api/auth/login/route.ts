import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, authUnavailableMessage } from "@/lib/supabase/config";
import { getProfileForAuthUser, getUserEnrollments } from "@/lib/auth/server-auth";

const LoginSchema = z.object({
  email: z.string().email("Địa chỉ email không hợp lệ").max(254),
  password: z.string().min(1, "Vui lòng nhập mật khẩu").max(128),
});

export async function POST(request: NextRequest) {
  const rawBody = await request.json().catch(() => ({}));
  const parsed = LoginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin đăng nhập không hợp lệ", details: parsed.error.issues },
      { status: 400 }
    );
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error || !data.user) {
      const isEmailNotConfirmed = error?.message?.toLowerCase().includes("email not confirmed");
      const errorMsg = isEmailNotConfirmed
        ? "Tài khoản chưa được kích hoạt. Hãy kiểm tra hộp thư email và nhấn liên kết xác nhận trước khi đăng nhập."
        : "Email hoặc mật khẩu không chính xác, hoặc tài khoản chưa đăng ký.";
      return NextResponse.json(
        { error: errorMsg, code: isEmailNotConfirmed ? "EMAIL_NOT_CONFIRMED" : "INVALID_CREDENTIALS" },
        { status: 401 }
      );
    }

    const user = await getProfileForAuthUser(supabase, data.user);
    if (!user) return NextResponse.json({ error: "Tài khoản chưa có hồ sơ hợp lệ." }, { status: 403 });

    const enrollments = await getUserEnrollments(supabase, user.id);
    return NextResponse.json({ success: true, message: `Chào mừng trở lại, ${user.fullName}!`, user, enrollments });
  } catch {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
}
