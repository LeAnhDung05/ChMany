import { NextRequest, NextResponse } from "next/server";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ContentIssueReport, IssueCategory, IssueContextType, IssueStatus, LanguageCode } from "@/types";
import { z } from "zod";

const SUPPORT_STAFF_ROLES = ["admin", "super_admin", "teacher", "content_editor"] as const;

const UpdateReportSchema = z
  .object({
    status: z.enum(["pending", "in_review", "resolved", "rejected"]),
    adminNote: z.string().trim().max(2000).optional(),
  })
  .strict();

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authorizeRoute(request, [...SUPPORT_STAFF_ROLES]);
  if (auth.response) return auth.response;

  try {
    const params = await context.params;
    const rawBody = await request.json().catch(() => ({}));
    const parsed = UpdateReportSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    if (shouldUseInMemoryRepository() || !isSupabaseConfigured()) {
      const updated = await repository.updateIssueReportStatus(
        params.id,
        parsed.data.status as IssueStatus,
        parsed.data.adminNote
      );
      if (!updated) {
        return NextResponse.json({ error: "Không tìm thấy báo cáo lỗi" }, { status: 404 });
      }
      return NextResponse.json({ success: true, report: updated });
    }

    const supabase = createClient();
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from("content_issue_reports")
      .update({
        status: parsed.data.status,
        admin_note: parsed.data.adminNote ?? null,
        updated_at: nowIso,
        resolved_at:
          parsed.data.status === "resolved" || parsed.data.status === "rejected" ? nowIso : null,
      })
      .eq("id", params.id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Không thể cập nhật báo cáo lỗi trên Supabase." },
        { status: 500 }
      );
    }
    if (!data) {
      return NextResponse.json({ error: "Không tìm thấy báo cáo lỗi" }, { status: 404 });
    }

    const report: ContentIssueReport = {
      id: String(data.id),
      userId: String(data.user_id),
      userEmail: String(data.user_email ?? ""),
      userName: String(data.user_name ?? ""),
      category: (data.category as IssueCategory) || "feedback",
      language: (data.language === "zh" ? "zh" : "de") as LanguageCode,
      targetLevel: data.target_level ? String(data.target_level) : undefined,
      contextType: (data.context_type as IssueContextType) || "general",
      contextId: data.context_id ? String(data.context_id) : undefined,
      contextTitle: data.context_title ? String(data.context_title) : undefined,
      pageUrl: data.page_url ? String(data.page_url) : undefined,
      description: String(data.description ?? ""),
      status: (data.status as IssueStatus) || "pending",
      adminNote: data.admin_note ? String(data.admin_note) : undefined,
      createdAt: String(data.created_at ?? nowIso),
      updatedAt: String(data.updated_at ?? nowIso),
      resolvedAt: data.resolved_at ? String(data.resolved_at) : undefined,
    };

    return NextResponse.json({ success: true, report });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể cập nhật báo cáo lỗi." },
      { status: 500 }
    );
  }
}
