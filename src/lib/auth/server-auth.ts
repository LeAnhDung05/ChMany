import { NextRequest, NextResponse } from "next/server";
import { Profile, UserLanguageEnrollment, UserRole, ExamAttempt } from "@/types";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { z } from "zod";

export interface AuthError {
  status: number;
  message: string;
}

const UserRoleSchema = z.enum(["student", "content_editor", "teacher", "admin", "super_admin"]);
const ProfileRowSchema = z.object({
  full_name: z.string().min(1),
  avatar_url: z.string().nullable().optional(),
  preferred_locale: z.string().nullable().optional(),
  preferred_chinese_script: z.enum(["simplified", "traditional"]).nullable().optional(),
  timezone: z.string().nullable().optional(),
  is_premium: z.boolean().nullable().optional(),
  subscription_tier: z.enum(["free", "pro", "vip"]).nullable().optional(),
  subscription_expires_at: z.string().nullable().optional(),
  billing_cycle: z.enum(["monthly", "yearly", "lifetime"]).nullable().optional(),
  created_at: z.string().nullable().optional(),
});
const EnrollmentRowsSchema = z.array(
  z.object({
    id: z.string(),
    user_id: z.string(),
    language_code: z.enum(["de", "zh"]),
    target_framework: z.string(),
    target_level: z.string(),
    learning_goal: z.string().nullable().optional(),
    is_active: z.boolean().optional(),
    created_at: z.string().nullable().optional(),
  })
);

type ServerSupabaseClient = ReturnType<typeof createClient>;

export async function ensureStudentProfile(
  supabase: ServerSupabaseClient,
  authUser: { id: string; email?: string | null; user_metadata?: Record<string, unknown> }
): Promise<void> {
  if (!authUser.id || !authUser.email) return;

  const rawFullName = authUser.user_metadata?.full_name;
  const fullName =
    typeof rawFullName === "string" && rawFullName.trim() ? rawFullName.trim() : "Học viên";
  const rawLang = authUser.user_metadata?.language;
  const language = rawLang === "zh" ? "zh" : "de";
  const framework = language === "zh" ? "hsk_legacy" : "cefr";
  const level = language === "zh" ? "HSK 1" : "A1";

  // Prefer elevated admin client when configured so profile/role provisioning never fails RLS.
  const writer = hasAdminSecretConfigured() ? createAdminClient() : supabase;

  const { error: profileError } = await writer.from("profiles").upsert(
    {
      id: authUser.id,
      email: authUser.email.trim().toLowerCase(),
      full_name: fullName,
      preferred_locale: "vi-VN",
      preferred_chinese_script: "simplified",
      timezone: "Asia/Ho_Chi_Minh",
    },
    { onConflict: "id" }
  );
  if (profileError && profileError.code !== "23505" && profileError.code !== "42501") {
    console.warn("[auth] ensureStudentProfile(profiles):", profileError.code, profileError.message);
  }

  const { error: roleError } = await writer
    .from("user_roles")
    .upsert({ user_id: authUser.id, role: "student" }, { onConflict: "user_id,role" });
  if (roleError && roleError.code !== "23505" && roleError.code !== "42501") {
    console.warn("[auth] ensureStudentProfile(user_roles):", roleError.code, roleError.message);
  }

  const { error: enrollmentError } = await writer.from("user_language_enrollments").upsert(
    {
      user_id: authUser.id,
      language_code: language,
      target_framework: framework,
      target_level: level,
      learning_goal: "exam_prep",
      is_active: true,
    },
    { onConflict: "user_id,language_code" }
  );
  if (enrollmentError && enrollmentError.code !== "23505" && enrollmentError.code !== "42501") {
    console.warn(
      "[auth] ensureStudentProfile(user_language_enrollments):",
      enrollmentError.code,
      enrollmentError.message
    );
  }
}

/**
 * Checks whether an email is explicitly listed in the server-only ADMIN_EMAILS env variable.
 * Hardcoded default admin emails have been removed to prevent unverified account takeover.
 * Also requires a verified email timestamp when an auth user object is provided.
 */
export function isConfiguredAdminEmail(
  email?: string | null,
  emailConfirmedAt?: string | null
): boolean {
  if (!email) return false;
  if (emailConfirmedAt === null) return false;
  const normalized = email.trim().toLowerCase();
  const envList = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return envList.includes(normalized);
}

export async function getProfileForAuthUser(
  supabase: ServerSupabaseClient,
  authUser: {
    id: string;
    email?: string | null;
    email_confirmed_at?: string | null;
    created_at?: string;
    user_metadata?: Record<string, unknown>;
  }
): Promise<Profile | null> {
  if (!authUser.email) return null;

  const [profileResult, rolesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, avatar_url, preferred_locale, preferred_chinese_script, timezone, is_premium, subscription_tier, subscription_expires_at, billing_cycle, created_at"
      )
      .eq("id", authUser.id)
      .maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", authUser.id),
  ]);

  if (!profileResult.data) {
    await ensureStudentProfile(supabase, authUser).catch(() => null);
  }

  const profileRow = ProfileRowSchema.safeParse(profileResult.data);
  const rolesRows = z.array(z.object({ role: UserRoleSchema })).safeParse(rolesResult.data);
  const metadataName = authUser.user_metadata?.full_name;
  const dbRoles: UserRole[] =
    rolesRows.success && rolesRows.data.length
      ? [...new Set(rolesRows.data.map((row) => row.role))]
      : ["student"];
  const isBootstrapAdmin = isConfiguredAdminEmail(
    authUser.email,
    authUser.email_confirmed_at ?? null
  );
  const roles: UserRole[] = isBootstrapAdmin
    ? [...new Set<UserRole>([...dbRoles, "admin", "super_admin"])]
    : dbRoles;

  return {
    id: authUser.id,
    email: authUser.email,
    fullName: profileRow.success
      ? profileRow.data.full_name
      : typeof metadataName === "string" && metadataName.trim()
        ? metadataName.trim()
        : authUser.email,
    avatarUrl: profileRow.success ? profileRow.data.avatar_url ?? undefined : undefined,
    preferredLocale: profileRow.success ? profileRow.data.preferred_locale || "vi-VN" : "vi-VN",
    preferredChineseScript: profileRow.success
      ? profileRow.data.preferred_chinese_script || "simplified"
      : "simplified",
    timezone: profileRow.success ? profileRow.data.timezone || "Asia/Ho_Chi_Minh" : "Asia/Ho_Chi_Minh",
    roles,
    isPremium: profileRow.success ? Boolean(profileRow.data.is_premium) : false,
    subscriptionTier: profileRow.success ? profileRow.data.subscription_tier || "free" : "free",
    subscriptionExpiresAt: profileRow.success
      ? profileRow.data.subscription_expires_at ?? undefined
      : undefined,
    billingCycle: profileRow.success ? profileRow.data.billing_cycle ?? undefined : undefined,
    createdAt: profileRow.success
      ? profileRow.data.created_at || authUser.created_at || new Date().toISOString()
      : authUser.created_at || new Date().toISOString(),
  };
}

export async function getUserEnrollments(
  supabase: ServerSupabaseClient,
  userId: string
): Promise<UserLanguageEnrollment[]> {
  const { data, error } = await supabase
    .from("user_language_enrollments")
    .select(
      "id, user_id, language_code, target_framework, target_level, learning_goal, is_active, created_at"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) return [];

  const rows = EnrollmentRowsSchema.safeParse(data);
  if (!rows.success) return [];
  return rows.data.map((row) => ({
    id: row.id,
    userId: row.user_id,
    languageCode: row.language_code,
    targetFramework: row.target_framework,
    targetLevel: row.target_level,
    learningGoal: row.learning_goal || undefined,
    isActive: row.is_active ?? true,
    createdAt: row.created_at || new Date().toISOString(),
  }));
}

/** Verify the cookie-backed Supabase session. Client-supplied IDs and unsigned cookies are never identities. */
export async function getAuthenticatedUser(_request?: NextRequest): Promise<Profile | null> {
  void _request;
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return getProfileForAuthUser(supabase, data.user);
  } catch {
    return null;
  }
}

export async function requireAuth(request: NextRequest): Promise<Profile> {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    const error: AuthError & Error = Object.assign(
      new Error("Yêu cầu đăng nhập để truy cập tài nguyên này (Unauthorized)"),
      { status: 401 }
    );
    throw error;
  }
  return user;
}

export async function requireRole(
  request: NextRequest,
  allowedRoles: UserRole[]
): Promise<Profile> {
  const user = await requireAuth(request);
  if (!user.roles.some((role) => allowedRoles.includes(role))) {
    const error: AuthError & Error = Object.assign(
      new Error(
        `Từ chối truy cập: Bạn không có quyền hạn yêu cầu (Yêu cầu vai trò: ${allowedRoles.join(" hoặc ")})`
      ),
      { status: 403 }
    );
    throw error;
  }
  return user;
}

/**
 * Route-handler helper returning either the verified Profile or a ready HTTP 401/403 NextResponse.
 */
export async function authorizeRoute(
  request: NextRequest,
  allowedRoles: UserRole[]
): Promise<{ user: Profile; response: null } | { user: null; response: NextResponse }> {
  try {
    const user = await requireRole(request, allowedRoles);
    return { user, response: null };
  } catch (err: unknown) {
    const status =
      typeof err === "object" && err !== null && "status" in err && typeof (err as AuthError).status === "number"
        ? (err as AuthError).status
        : 401;
    const message =
      err instanceof Error ? err.message : "Yêu cầu đăng nhập hoặc không đủ quyền truy cập.";
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          error: message,
          code: status === 403 ? "FORBIDDEN" : "UNAUTHORIZED",
        },
        { status }
      ),
    };
  }
}

export function canAccessAttempt(user: Profile, attempt: ExamAttempt): boolean {
  if (
    user.roles.includes("admin") ||
    user.roles.includes("super_admin") ||
    user.roles.includes("teacher")
  ) {
    return true;
  }
  return attempt.userId === user.id;
}

/** Strict ownership guard for mutating (autosave / submit) an active exam attempt. */
export function canMutateAttempt(user: Profile, attempt: ExamAttempt): boolean {
  return attempt.userId === user.id;
}

export function isAdmin(user: Profile): boolean {
  return user.roles.includes("admin") || user.roles.includes("super_admin");
}

export function isTeacher(user: Profile): boolean {
  return user.roles.includes("teacher") || isAdmin(user);
}
