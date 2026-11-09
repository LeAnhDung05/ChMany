import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, authUnavailableMessage, getSiteUrl } from "@/lib/supabase/config";
import { getProfileForAuthUser, getUserEnrollments } from "@/lib/auth/server-auth";

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2, "Họ và tên tối thiểu 2 ký tự").max(100),
  email: z.string().email("Địa chỉ email không hợp lệ").max(254),
  password: z.string().min(8, "Mật khẩu phải chứa ít nhất 8 ký tự").max(128),
  role: z.enum(["student", "teacher"]).default("student"),
  language: z.enum(["de", "zh"]).default("de"),
});

export async function POST(request: NextRequest) {
  const rawBody = await request.json().catch(() => ({}));
  const parsed = RegisterSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu đăng ký không hợp lệ", details: parsed.error.issues },
      { status: 400 }
    );
  }
  if (parsed.data.role === "teacher") {
    return NextResponse.json(
      { error: "Không thể tự đăng ký vai trò giảng viên. Vai trò này cần được đơn vị vận hành cấp." },
      { status: 403 }
    );
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
  try {
    const supabase = createClient();
    const { data: existingSession } = await supabase.auth.getUser();
    if (existingSession.user) {
      return NextResponse.json({ error: "Hãy đăng xuất trước khi đăng ký tài khoản mới." }, { status: 409 });
    }
    const emailRedirectTo = new URL("/auth/callback", getSiteUrl()).toString();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email.trim().toLowerCase(),
      password: parsed.data.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: parsed.data.fullName,
          language: parsed.data.language,
        },
      },
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Không thể tạo tài khoản lúc này." },
        { status: error ? 400 : 502 }
      );
    }

    if (!data.session || !data.user.email_confirmed_at) {
      if (data.session) await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: true,
          requiresEmailVerification: true,
          message: "Hãy mở email xác minh để kích hoạt tài khoản trước khi đăng nhập.",
        },
        { status: 202 }
      );
    }

    const user = await getProfileForAuthUser(supabase, data.user);
    if (!user) return NextResponse.json({ error: "Tài khoản đã tạo nhưng hồ sơ chưa sẵn sàng." }, { status: 503 });
    const enrollments = await getUserEnrollments(supabase, user.id);
    return NextResponse.json({ success: true, user, enrollments }, { status: 201 });
  } catch {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
}
