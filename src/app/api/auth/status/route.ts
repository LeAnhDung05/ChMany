import { NextResponse } from "next/server";
import { authUnavailableMessage, isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  const available = isSupabaseConfigured();
  return NextResponse.json({
    available,
    message: available
      ? "Thông số Supabase đã có; cần xác minh dự án, migration và gửi email trước khi mở đăng ký."
      : authUnavailableMessage,
  });
}
