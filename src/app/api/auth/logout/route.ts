import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(_request: NextRequest) {
  void _request;
  if (isSupabaseConfigured()) {
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) return NextResponse.json({ success: false, error: "Không thể kết thúc phiên đăng nhập." }, { status: 502 });
    } catch {
      return NextResponse.json({ success: false, error: "Không thể kết thúc phiên đăng nhập." }, { status: 503 });
    }
  }
  return NextResponse.json({ success: true, message: "Đăng xuất thành công" });
}

