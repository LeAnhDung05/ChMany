import { NextRequest, NextResponse } from "next/server";
import { getProfileForAuthUser, getUserEnrollments } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET(_request: NextRequest) {
  void _request;
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ authenticated: false, user: null, enrollments: [] });
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return NextResponse.json({ authenticated: false, user: null, enrollments: [] });
    }
    const user = await getProfileForAuthUser(supabase, data.user);
    if (!user) return NextResponse.json({ authenticated: false, user: null, enrollments: [] });
    const enrollments = await getUserEnrollments(supabase, user.id);

    return NextResponse.json({
      authenticated: true,
      user,
      enrollments,
    });
  } catch {
    return NextResponse.json({ authenticated: false, user: null, enrollments: [] });
  }
}

