import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";
import { ContentIssueReport } from "@/types";
import { z } from "zod";

const ReportIssueSchema = z.object({
  category: z.enum([
    "wrong_answer",
    "audio_issue",
    "typo_grammar",
    "ui_bug",
    "feedback",
  ]).default("wrong_answer"),
  language: z.enum(["de", "zh"]).default("de"),
  targetLevel: z.string().optional(),
  contextType: z
    .enum(["question", "lesson", "exam", "game", "general"])
    .default("general"),
  contextId: z.string().optional(),
  contextTitle: z.string().optional(),
  pageUrl: z.string().optional(),
  description: z.string().min(5, "Mô tả lỗi tối thiểu 5 ký tự"),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => ({}));
    const parsed = ReportIssueSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu báo lỗi không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(request);
    const userId = authUser?.id || "user_student_demo";
    const userEmail = authUser?.email || "student@chmany.edu.vn";
    const userName = authUser?.fullName || "Học Viên ChMany";

    const report: ContentIssueReport = {
      id: `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      userEmail,
      userName,
      category: parsed.data.category,
      language: parsed.data.language,
      targetLevel: parsed.data.targetLevel,
      contextType: parsed.data.contextType,
      contextId: parsed.data.contextId,
      contextTitle: parsed.data.contextTitle,
      pageUrl: parsed.data.pageUrl,
      description: parsed.data.description,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await repository.saveIssueReport(report);

    return NextResponse.json({
      success: true,
      message: "Cảm ơn bạn! Báo cáo lỗi của bạn đã được ghi nhận và gửi tới ban chuyên môn để xử lý.",
      report: saved,
    });
  } catch (error: any) {
    console.error("Support report-error error:", error);
    return NextResponse.json(
      { error: error?.message || "Không thể gửi báo cáo lỗi lúc này." },
      { status: 500 }
    );
  }
}

