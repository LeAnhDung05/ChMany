import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, authUnavailableMessage, getSiteUrl } from "@/lib/supabase/config";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

const ResendSchema = z.object({
  email: z.string().email("Địa chỉ email không hợp lệ").max(254),
});

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimitAsync(request, {
    namespace: "auth:resend-verification",
    limit: 5,
    windowMs: 15 * 60 * 1000,
    failClosed: true,
  });
  if (limited) return limited;

  const rawBody = await request.json().catch(() => ({}));
  const parsed = ResendSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Vui lòng cung cấp địa chỉ email hợp lệ", details: parsed.error.issues },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }

  try {
    const supabase = createClient();
    const emailRedirectTo = new URL("/auth/callback", getSiteUrl()).toString();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: parsed.data.email.trim().toLowerCase(),
      options: {
        emailRedirectTo,
      },
    });

    if (error) {
      return NextResponse.json(
        { error: "Không thể gửi lại email xác nhận lúc này. Vui lòng thử lại sau." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Nếu email hợp lệ và chưa được kích hoạt, liên kết xác nhận đã được gửi lại. Vui lòng kiểm tra hộp thư đến và thư mục Spam.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
}
