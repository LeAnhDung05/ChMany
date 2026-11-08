import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";
import { IssueStatus } from "@/types";
import { z } from "zod";

const UpdateReportSchema = z.object({
  status: z.enum(["pending", "in_review", "resolved", "rejected"]),
  adminNote: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const authUser = await getAuthenticatedUser(request);
    const roles = authUser?.roles || [];
    const isAuthorized =
      roles.includes("admin") ||
      roles.includes("super_admin") ||
      roles.includes("teacher") ||
      roles.includes("content_editor");

    if (process.env.NODE_ENV === "production" && !isAuthorized) {
      return NextResponse.json({ error: "Không có quyền cập nhật báo cáo." }, { status: 403 });
    }

    const rawBody = await request.json().catch(() => ({}));
    const parsed = UpdateReportSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await repository.updateIssueReportStatus(
      params.id,
      parsed.data.status as IssueStatus,
      parsed.data.adminNote
    );

    if (!updated) {
      return NextResponse.json({ error: "Không tìm thấy báo cáo lỗi" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      report: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Không thể cập nhật báo cáo lỗi." },
      { status: 500 }
    );
  }
}

