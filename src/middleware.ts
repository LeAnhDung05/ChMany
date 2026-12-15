import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, getSupabaseUrl, getSupabaseAnonKey } from "@/lib/supabase/config";
import { isConfiguredAdminEmail } from "@/lib/auth/server-auth";
import { isPublicGuestLearningPath } from "@/lib/auth/public-learning-routes";

const IS_DEV = process.env.NODE_ENV === "development" && !process.env.VERCEL;

const CUSTOM_SUPABASE_HOST = (() => {
  try {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    if (!raw) return null;
    const host = new URL(raw).hostname;
    return host && !host.endsWith(".supabase.co") ? host : null;
  } catch {
    return null;
  }
})();

const CUSTOM_SUPABASE_HTTPS = CUSTOM_SUPABASE_HOST ? ` https://${CUSTOM_SUPABASE_HOST}` : "";
const CUSTOM_SUPABASE_WSS = CUSTOM_SUPABASE_HOST ? ` wss://${CUSTOM_SUPABASE_HOST}` : "";

const CSP_HEADER = [
  "default-src 'self'",
  IS_DEV
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: https://*.supabase.co${CUSTOM_SUPABASE_HTTPS} https://img.vietqr.io`,
  `media-src 'self' blob: data: https://*.supabase.co${CUSTOM_SUPABASE_HTTPS}`,
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co${CUSTOM_SUPABASE_HTTPS}${CUSTOM_SUPABASE_WSS} https://generativelanguage.googleapis.com`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(IS_DEV ? [] : ["upgrade-insecure-requests"]),
].join("; ");

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(self), geolocation=(), payment=()"
  );
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  response.headers.set("Content-Security-Policy", CSP_HEADER);
  return response;
}

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"));
}

const STUDENT_LEARNING_PATHS = [
  "/dashboard",
  "/learning-loop",
  "/roleplay",
  "/beginner",
  "/learn",
  "/courses",
  "/lessons",
  "/vocabulary",
  "/grammar",
  "/listening",
  "/reading",
  "/writing",
  "/speaking",
  "/shadowing",
  "/speed-quiz",
  "/practice",
  "/stories",
  "/tools",
  "/exams",
  "/exam-attempts",
  "/exam-history",
  "/gamezone",
  "/leaderboard",
  "/study-plan",
  "/progress",
  "/analytics",
  "/profile",
  "/onboarding",
];

function isStudentLearningPath(path: string): boolean {
  if (isPublicGuestLearningPath(path)) return false;
  return STUDENT_LEARNING_PATHS.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

function getAllowedRolesForProtectedPath(path: string): string[] | null {
  if (path.startsWith("/api/admin/privacy/")) {
    return ["admin", "super_admin"];
  }
  if (path.startsWith("/api/admin/support/")) {
    return ["admin", "super_admin", "teacher", "content_editor"];
  }
  if (
    path.startsWith("/api/admin/ai-research/review/") ||
    path.startsWith("/api/admin/ai-research/publish/") ||
    path.startsWith("/api/admin/vocabulary/")
  ) {
    return ["admin", "super_admin", "content_editor"];
  }
  if (path.startsWith("/api/admin/")) {
    return ["admin", "super_admin", "content_editor", "teacher"];
  }
  if (path.startsWith("/api/curriculum/")) {
    return ["admin", "super_admin", "teacher", "content_editor"];
  }
  if (path === "/admin" || path.startsWith("/admin/")) {
    return ["admin", "super_admin", "teacher", "content_editor"];
  }
  return null;
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const requiredRoles = getAllowedRolesForProtectedPath(path);
  const isProtectedApi = path.startsWith("/api/admin/") || path.startsWith("/api/curriculum/");
  const isProtectedAdminPage = path === "/admin" || path.startsWith("/admin/");
  const isProtectedStudentPage = isStudentLearningPath(path);
  let response = NextResponse.next({ request });

  const isNonAdminApi = path.startsWith("/api/") && !requiredRoles;
  // Non-admin API routes perform their own server-authoritative auth/RBAC checks;
  // skipping duplicate supabase.auth.getUser() in middleware avoids a ~350ms extra RTT on every API call.
  const shouldRefreshSession =
    Boolean(requiredRoles) ||
    isProtectedStudentPage ||
    (!isNonAdminApi && hasSupabaseAuthCookie(request));

  if (!shouldRefreshSession) {
    return addSecurityHeaders(response);
  }

  if (isSupabaseConfigured()) {
    const url = getSupabaseUrl()!;
    const key = getSupabaseAnonKey()!;
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (isProtectedStudentPage && (error || !user)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("reason", "auth_required");
      const nextTarget = `${path}${request.nextUrl.search || ""}`;
      loginUrl.searchParams.set("next", nextTarget);
      const redirectRes = NextResponse.redirect(loginUrl);
      redirectRes.headers.set("Cache-Control", "no-store, max-age=0");
      return addSecurityHeaders(redirectRes);
    }

    if (requiredRoles) {
      if (error || !user) {
        if (isProtectedApi) {
          return addSecurityHeaders(
            NextResponse.json(
              { error: "Yêu cầu đăng nhập.", code: "UNAUTHORIZED" },
              { status: 401 }
            )
          );
        }
        if (isProtectedAdminPage) {
          const loginUrl = new URL("/login", request.url);
          loginUrl.searchParams.set("role", "admin");
          loginUrl.searchParams.set("next", path);
          const redirectRes = NextResponse.redirect(loginUrl);
          redirectRes.headers.set("Cache-Control", "no-store, max-age=0");
          return addSecurityHeaders(redirectRes);
        }
      }

      if (user) {
        const { data: roleRows, error: roleError } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id);
        const dbRoles = roleRows?.map((row) => row.role) ?? [];
        const isEnvAdmin = isConfiguredAdminEmail(user.email, user.email_confirmed_at ?? null);
        const roles = isEnvAdmin
          ? [...new Set([...dbRoles, "admin", "super_admin"])]
          : dbRoles;

        const authorized = roles.some((role) => requiredRoles.includes(role));
        if ((roleError && !isEnvAdmin) || !authorized) {
          if (isProtectedApi) {
            return addSecurityHeaders(
              NextResponse.json(
                { error: "Yêu cầu quyền quản trị.", code: "FORBIDDEN" },
                { status: 403 }
              )
            );
          }
          if (isProtectedAdminPage) {
            const dashboardUrl = new URL("/dashboard", request.url);
            dashboardUrl.searchParams.set("error", "admin_forbidden");
            return addSecurityHeaders(NextResponse.redirect(dashboardUrl));
          }
        }
      }
    }
  } else if (isProtectedApi) {
    return addSecurityHeaders(
      NextResponse.json(
        { error: "Dịch vụ xác thực chưa được cấu hình.", code: "AUTH_UNAVAILABLE" },
        { status: 503 }
      )
    );
  } else if (isProtectedAdminPage) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("role", "admin");
    return addSecurityHeaders(NextResponse.redirect(loginUrl));
  } else if (isProtectedStudentPage) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("reason", "auth_required");
    loginUrl.searchParams.set("next", `${path}${request.nextUrl.search || ""}`);
    return addSecurityHeaders(NextResponse.redirect(loginUrl));
  }

  return addSecurityHeaders(response);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$).*)",
  ],
};
