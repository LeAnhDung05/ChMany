import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=(), payment=()");
  return response;
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAdminApi = path.startsWith("/api/admin/");
  const isCurriculumApi = path.startsWith("/api/curriculum/");
  let response = NextResponse.next({ request });

  if (isSupabaseConfigured()) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });

    // getUser validates the session with Supabase and refreshes expiring cookies.
    const { data: { user }, error } = await supabase.auth.getUser();
    if (isAdminApi || isCurriculumApi) {
      if (error || !user) {
        return addSecurityHeaders(NextResponse.json({ error: "Yêu cầu đăng nhập.", code: "UNAUTHORIZED" }, { status: 401 }));
      }
      const { data: roleRows, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      const roles = roleRows?.map((row) => row.role) ?? [];
      const authorized = isAdminApi
        ? roles.some((role) => role === "admin" || role === "super_admin")
        : roles.some((role) => ["admin", "super_admin", "teacher", "content_editor"].includes(role));
      if (roleError || !authorized) {
        return addSecurityHeaders(NextResponse.json({ error: "Yêu cầu quyền quản trị.", code: "FORBIDDEN" }, { status: 403 }));
      }
    }
  } else if (isAdminApi || isCurriculumApi) {
    return addSecurityHeaders(NextResponse.json({ error: "Dịch vụ xác thực chưa được cấu hình.", code: "AUTH_UNAVAILABLE" }, { status: 503 }));
  }

  return addSecurityHeaders(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
