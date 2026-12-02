import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import type { ContentIssueReport } from "@/types";

const ReportErrorSchema = z
  .object({
    category: z
      .enum(["wrong_answer", "audio_issue", "typo_grammar", "ui_bug", "feedback"])
      .default("wrong_answer"),
    language: z.enum(["de", "zh"]).default("de"),
    targetLevel: z.string().trim().max(16).optional(),
    contextType: z.enum(["question", "lesson", "exam", "game", "general"]).default("general"),
    contextId: z.string().trim().max(128).optional(),
    contextTitle: z.string().trim().max(255).optional(),
    pageUrl: z.string().trim().max(500).optional(),
    description: z.string().trim().min(5, "Vui lòng mô tả chi tiết ít nhất 5 ký tự.").max(3000),
  })
  .strict();

export async function POST(request: NextRequest) {
  if (!shouldUseInMemoryRepository() && !isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Gửi báo cáo chưa khả dụng vì cơ sở dữ liệu chưa được cấu hình." },
      { status: 503 }
    );
  }

  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để gửi báo cáo lỗi nội dung." },
      { status: 401 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(
    request,
    { namespace: "support:report-error", limit: 10, windowMs: 15 * 60_000 },
    authUser.id
  );
  if (rateLimited) return rateLimited;

  const parsed = ReportErrorSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu báo cáo không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const report: ContentIssueReport = {
    id: crypto.randomUUID(),
    userId: authUser.id,
    userEmail: authUser.email,
    userName: authUser.fullName,
    category: parsed.data.category,
    language: parsed.data.language,
    targetLevel: parsed.data.targetLevel,
    contextType: parsed.data.contextType,
    contextId: parsed.data.contextId,
    contextTitle: parsed.data.contextTitle,
    pageUrl: parsed.data.pageUrl,
    description: parsed.data.description,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  try {
    if (shouldUseInMemoryRepository()) {
      const saved = await repository.saveIssueReport(report);
      return NextResponse.json({ success: true, report: saved }, { status: 201 });
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("content_issue_reports")
      .insert({
        id: report.id,
        user_id: report.userId,
        user_email: report.userEmail,
        user_name: report.userName,
        category: report.category,
        language: report.language,
        target_level: report.targetLevel ?? null,
        context_type: report.contextType,
        context_id: report.contextId ?? null,
        context_title: report.contextTitle ?? null,
        page_url: report.pageUrl ?? null,
        description: report.description,
        status: "pending",
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Không thể lưu báo cáo vào cơ sở dữ liệu." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        report: {
          ...report,
          id: String(data.id),
          createdAt: String(data.created_at ?? now),
          updatedAt: String(data.updated_at ?? now),
        },
        message: "Đã ghi nhận báo cáo của bạn. Đội ngũ biên tập sẽ kiểm tra và phản hồi sớm.",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi máy chủ khi gửi báo cáo." },
      { status: 500 }
    );
  }
}
