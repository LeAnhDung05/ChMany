import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, authUnavailableMessage } from "@/lib/supabase/config";
import { getProfileForAuthUser, getUserEnrollments } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

const LoginSchema = z.object({
  email: z.string().email("Địa chỉ email không hợp lệ").max(254),
  password: z.string().min(1, "Vui lòng nhập mật khẩu").max(128),
});

export async function POST(request: NextRequest) {
  const ipLimited = await enforceRateLimitAsync(request, {
    namespace: "auth:login:ip",
    limit: 20,
    windowMs: 5 * 60 * 1000,
    failClosed: true,
  });
  if (ipLimited) return ipLimited;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = LoginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin đăng nhập không hợp lệ", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const emailLimited = await enforceRateLimitAsync(
    request,
    { namespace: "auth:login:email", limit: 10, windowMs: 15 * 60 * 1000, failClosed: true },
    normalizedEmail
  );
  if (emailLimited) return emailLimited;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: parsed.data.password,
    });
    if (error || !data.user) {
      // Uniform error code & message prevent account/confirmation enumeration
      return NextResponse.json(
        {
          error:
            "Email hoặc mật khẩu không chính xác, hoặc tài khoản chưa được kích hoạt qua email xác nhận.",
          code: "INVALID_CREDENTIALS",
        },
        { status: 401 }
      );
    }

    const user = await getProfileForAuthUser(supabase, data.user);
    if (!user) {
      return NextResponse.json({ error: "Tài khoản chưa có hồ sơ hợp lệ." }, { status: 403 });
    }

    const enrollments = await getUserEnrollments(supabase, user.id);
    return NextResponse.json({
      success: true,
      message: `Chào mừng trở lại, ${user.fullName}!`,
      user,
      enrollments,
    });
  } catch {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
}
