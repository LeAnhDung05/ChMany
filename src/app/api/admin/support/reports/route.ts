import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";
import { IssueStatus, LanguageCode } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    const roles = authUser?.roles || [];
    const isAuthorized =
      roles.includes("admin") ||
      roles.includes("super_admin") ||
      roles.includes("teacher") ||
      roles.includes("content_editor");

    // In dev / test, if no session, permit access
    if (process.env.NODE_ENV === "production" && !isAuthorized) {
      return NextResponse.json({ error: "Không có quyền truy cập quản trị hỗ trợ." }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") as IssueStatus | null;
    const language = searchParams.get("language") as LanguageCode | null;

    const reports = await repository.listIssueReports({
      status: status || undefined,
      language: language || undefined,
    });

    return NextResponse.json({
      success: true,
      reports,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Không thể tải danh sách báo cáo lỗi." },
      { status: 500 }
    );
  }
}

