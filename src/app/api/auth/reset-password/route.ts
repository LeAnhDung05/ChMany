import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { authUnavailableMessage, isSupabaseConfigured } from "@/lib/supabase/config";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import { validatePasswordSecurity } from "@/lib/security/password-policy";

const ResetSchema = z.object({ password: z.string().min(8).max(128) });

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimitAsync(request, {
    namespace: "auth:reset-password",
    limit: 10,
    windowMs: 15 * 60 * 1000,
    failClosed: true,
  });
  if (limited) return limited;

  const parsed = ResetSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Mật khẩu phải có ít nhất 8 ký tự." }, { status: 400 });
  }

  const passwordCheck = await validatePasswordSecurity(parsed.data.password);
  if (!passwordCheck.allowed) {
    return NextResponse.json(
      {
        error: passwordCheck.error || "Mật khẩu chưa đạt yêu cầu bảo mật.",
        code: passwordCheck.code || "WEAK_PASSWORD",
      },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
      error: sessionError,
    } = await supabase.auth.getUser();
    if (sessionError || !user) {
      return NextResponse.json(
        { error: "Liên kết khôi phục không hợp lệ hoặc đã hết hạn." },
        { status: 401 }
      );
    }
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) {
      return NextResponse.json(
        { error: "Không thể cập nhật mật khẩu. Hãy yêu cầu liên kết mới." },
        { status: 400 }
      );
    }
    // Revoke all other active sessions after password change
    await supabase.auth.signOut({ scope: "others" }).catch(() => null);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
}
