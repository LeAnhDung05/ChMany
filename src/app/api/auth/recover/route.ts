import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { authUnavailableMessage, isSupabaseConfigured, getSiteUrl } from "@/lib/supabase/config";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

const RecoverySchema = z.object({ email: z.string().email().max(254) });

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimitAsync(request, {
    namespace: "auth:recover",
    limit: 5,
    windowMs: 15 * 60 * 1000,
    failClosed: true,
  });
  if (limited) return limited;

  const parsed = RecoverySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Địa chỉ email không hợp lệ." }, { status: 400 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }

  try {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email.trim().toLowerCase(),
      {
        redirectTo: new URL("/auth/callback?type=recovery", getSiteUrl()).toString(),
      }
    );
    if (error) {
      return NextResponse.json(
        { error: "Chưa thể gửi hướng dẫn khôi phục. Hãy thử lại sau." },
        { status: 502 }
      );
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: authUnavailableMessage }, { status: 503 });
  }
}
