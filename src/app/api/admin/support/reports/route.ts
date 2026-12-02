import { NextRequest, NextResponse } from "next/server";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ContentIssueReport, IssueCategory, IssueContextType, IssueStatus, LanguageCode } from "@/types";

const SUPPORT_STAFF_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

function mapReportRow(row: Record<string, unknown>): ContentIssueReport {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    userEmail: String(row.user_email ?? ""),
    userName: String(row.user_name ?? ""),
    category: (row.category as IssueCategory) || "feedback",
    language: (row.language === "zh" ? "zh" : "de") as LanguageCode,
    targetLevel: row.target_level ? String(row.target_level) : undefined,
    contextType: (row.context_type as IssueContextType) || "general",
    contextId: row.context_id ? String(row.context_id) : undefined,
    contextTitle: row.context_title ? String(row.context_title) : undefined,
    pageUrl: row.page_url ? String(row.page_url) : undefined,
    description: String(row.description ?? ""),
    status: (row.status as IssueStatus) || "pending",
    adminNote: row.admin_note ? String(row.admin_note) : undefined,
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
    resolvedAt: row.resolved_at ? String(row.resolved_at) : undefined,
  };
}

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, [...SUPPORT_STAFF_ROLES]);
  if (auth.response) return auth.response;

  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") as IssueStatus | null;
    const language = searchParams.get("language") as LanguageCode | null;

    if (shouldUseInMemoryRepository() || !isSupabaseConfigured()) {
      const reports = await repository.listIssueReports({
        status: status || undefined,
        language: language || undefined,
      });
      return NextResponse.json({ success: true, reports });
    }

    const supabase = createClient();
    let query = supabase
      .from("content_issue_reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (status) query = query.eq("status", status);
    if (language) query = query.eq("language", language);

    const { data, error } = await query;
    if (error) {
      return NextResponse.json(
        { error: error.message || "Không thể truy vấn bảng content_issue_reports." },
        { status: 500 }
      );
    }

    const reports = (data ?? []).map((row) => mapReportRow(row as Record<string, unknown>));
    return NextResponse.json({ success: true, reports });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể tải danh sách báo cáo lỗi." },
      { status: 500 }
    );
  }
}
