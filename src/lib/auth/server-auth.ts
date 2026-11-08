import { NextRequest } from "next/server";
import { Profile, UserLanguageEnrollment, UserRole, ExamAttempt } from "@/types";
import { createClient } from "@/lib/supabase/server";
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
  created_at: z.string().nullable().optional(),
});
const EnrollmentRowsSchema = z.array(z.object({
  id: z.string(),
  user_id: z.string(),
  language_code: z.enum(["de", "zh"]),
  target_framework: z.string(),
  target_level: z.string(),
  learning_goal: z.string().nullable().optional(),
  is_active: z.boolean().optional(),
  created_at: z.string().nullable().optional(),
}));

type ServerSupabaseClient = ReturnType<typeof createClient>;

export async function getProfileForAuthUser(
  supabase: ServerSupabaseClient,
  authUser: { id: string; email?: string | null; created_at?: string; user_metadata?: Record<string, unknown> }
): Promise<Profile | null> {
  if (!authUser.email) return null;

  const [profileResult, rolesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, avatar_url, preferred_locale, preferred_chinese_script, timezone, created_at")
      .eq("id", authUser.id)
      .maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", authUser.id),
  ]);

  const profileRow = ProfileRowSchema.safeParse(profileResult.data);
  const rolesRows = z.array(z.object({ role: UserRoleSchema })).safeParse(rolesResult.data);
  const metadataName = authUser.user_metadata?.full_name;
  const roles: UserRole[] = rolesRows.success && rolesRows.data.length
    ? [...new Set(rolesRows.data.map((row) => row.role))]
    : ["student"];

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
    preferredChineseScript: profileRow.success ? profileRow.data.preferred_chinese_script || "simplified" : "simplified",
    timezone: profileRow.success ? profileRow.data.timezone || "Asia/Ho_Chi_Minh" : "Asia/Ho_Chi_Minh",
    roles,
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
    .select("id, user_id, language_code, target_framework, target_level, learning_goal, is_active, created_at")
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
export async function getAuthenticatedUser(_request: NextRequest): Promise<Profile | null> {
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
    const error: AuthError & Error = Object.assign(new Error("Yêu cầu đăng nhập để truy cập tài nguyên này (Unauthorized)"), { status: 401 });
    throw error;
  }
  return user;
}

export async function requireRole(request: NextRequest, allowedRoles: UserRole[]): Promise<Profile> {
  const user = await requireAuth(request);
  if (!user.roles.some((role) => allowedRoles.includes(role))) {
    const error: AuthError & Error = Object.assign(
      new Error(`Từ chối truy cập: Bạn không có quyền hạn yêu cầu (Yêu cầu vai trò: ${allowedRoles.join(" hoặc ")})`),
      { status: 403 }
    );
    throw error;
  }
  return user;
}

export function canAccessAttempt(user: Profile, attempt: ExamAttempt): boolean {
  if (user.roles.includes("admin") || user.roles.includes("super_admin") || user.roles.includes("teacher")) return true;
  return attempt.userId === user.id;
}

export function isAdmin(user: Profile): boolean {
  return user.roles.includes("admin") || user.roles.includes("super_admin");
}

export function isTeacher(user: Profile): boolean {
  return user.roles.includes("teacher") || isAdmin(user);
}
