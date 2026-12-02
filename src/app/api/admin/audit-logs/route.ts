import { NextRequest, NextResponse } from "next/server";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { shouldUseInMemoryRepository } from "@/lib/db/repository";

export interface AuditLogRow {
  id: string;
  action: string;
  actorId: string | null;
  actorEmail: string | null;
  targetType: string | null;
  targetId: string | null;
  ipAddress: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  if (shouldUseInMemoryRepository() || !hasAdminSecretConfigured()) {
    return NextResponse.json({
      logs: [] as AuditLogRow[],
      persistenceAvailable: false,
      message:
        "Cần cấu hình SUPABASE_SECRET_KEY và đồng bộ bảng public.audit_logs trên Supabase để truy vấn nhật ký kiểm toán thật.",
    });
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("audit_logs")
      .select("id, user_id, action, target_type, target_id, ip_address, metadata, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({
        logs: [] as AuditLogRow[],
        persistenceAvailable: false,
        message: "Chưa thể truy vấn bảng audit_logs trên Supabase (hãy kiểm tra migration 015).",
      });
    }

    const userIds = Array.from(
      new Set((data ?? []).map((row) => row.user_id).filter((id): id is string => Boolean(id)))
    );
    const emailById = new Map<string, string>();
    if (userIds.length > 0) {
      const { data: profiles } = await admin
        .from("profiles")
        .select("id, email")
        .in("id", userIds);
      for (const p of profiles ?? []) {
        if (p.id && p.email) emailById.set(p.id, p.email);
      }
    }

    const logs: AuditLogRow[] = (data ?? []).map((row) => ({
      id: String(row.id),
      action: String(row.action ?? ""),
      actorId: row.user_id ? String(row.user_id) : null,
      actorEmail: row.user_id ? (emailById.get(String(row.user_id)) ?? String(row.user_id)) : "system",
      targetType: row.target_type ? String(row.target_type) : null,
      targetId: row.target_id ? String(row.target_id) : null,
      ipAddress: row.ip_address ? String(row.ip_address) : null,
      details:
        row.metadata && typeof row.metadata === "object"
          ? (row.metadata as Record<string, unknown>)
          : null,
      createdAt: String(row.created_at ?? new Date().toISOString()),
    }));

    return NextResponse.json({
      logs,
      persistenceAvailable: true,
    });
  } catch (error: unknown) {
    console.error("Admin audit logs API error:", error);
    return NextResponse.json(
      { error: "Không thể tải nhật ký kiểm toán hệ thống." },
      { status: 500 }
    );
  }
}
