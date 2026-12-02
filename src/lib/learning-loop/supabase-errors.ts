import { NextResponse } from "next/server";

export interface PostgrestErrorLike {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
}

export const GUIDED_SESSIONS_MIGRATION_FILE =
  "supabase/migrations/020_guided_learning_loop.sql";

export const GUIDED_SESSIONS_SCHEMA_WARNING_VI =
  "Hệ thống chưa đồng bộ bảng phiên học hôm nay (public.guided_learning_sessions) trên cơ sở dữ liệu. Quản trị viên cần chạy Migration 020 và tải lại PostgREST schema cache.";

/**
 * Detects Supabase PostgREST schema-cache errors (PGRST205) and PostgreSQL
 * missing-relation errors (42P01) for `public.guided_learning_sessions`.
 */
export function isGuidedSessionsSchemaMissingError(
  error: PostgrestErrorLike | null | undefined
): boolean {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  const message = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`.toLowerCase();

  if (code === "PGRST205" && message.includes("guided_learning_sessions")) {
    return true;
  }
  if (code === "42P01" && message.includes("guided_learning_sessions")) {
    return true;
  }
  if (
    message.includes("guided_learning_sessions") &&
    (message.includes("schema cache") ||
      message.includes("could not find the table") ||
      message.includes("does not exist"))
  ) {
    return true;
  }
  return false;
}

/**
 * Detects missing atomic RPC `public.complete_guided_learning_session` (42883 / PGRST202).
 */
export function isGuidedSessionsRpcMissingError(
  error: PostgrestErrorLike | null | undefined
): boolean {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  const message = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`.toLowerCase();

  if (code === "42883" || code === "PGRST202") {
    return true;
  }
  if (
    message.includes("complete_guided_learning_session") &&
    (message.includes("could not find the function") ||
      message.includes("does not exist") ||
      message.includes("schema cache"))
  ) {
    return true;
  }
  return false;
}

/**
 * Returns a clean, actionable 503 response instead of leaking a raw 500 when
 * Migration 020 has not been applied or PostgREST schema cache is stale.
 */
export function buildMigration020RequiredResponse(
  error?: PostgrestErrorLike | null
): NextResponse {
  return NextResponse.json(
    {
      error: GUIDED_SESSIONS_SCHEMA_WARNING_VI,
      code: "MIGRATION_020_REQUIRED",
      migrationFile: GUIDED_SESSIONS_MIGRATION_FILE,
      remediation:
        "Áp dụng supabase/migrations/020_guided_learning_loop.sql và thực thi NOTIFY pgrst, 'reload schema';",
      details: error?.message ?? undefined,
    },
    { status: 503 }
  );
}
