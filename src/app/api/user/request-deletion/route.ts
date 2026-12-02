import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

const DeletionRequestSchema = z
  .object({
    reason: z.string().trim().max(1000).optional(),
    confirmEmail: z.string().trim().email().optional(),
  })
  .strict();

export async function POST(request: NextRequest) {
  if (!shouldUseInMemoryRepository() && !isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Yêu cầu xóa tài khoản chưa khả dụng vì cơ sở dữ liệu chưa được cấu hình." },
      { status: 503 }
    );
  }

  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để gửi yêu cầu xóa tài khoản." },
      { status: 401 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(
    request,
    { namespace: "user:request-deletion", limit: 3, windowMs: 60 * 60_000 },
    authUser.id
  );
  if (rateLimited) return rateLimited;

  const parsed = DeletionRequestSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin yêu cầu xóa tài khoản không hợp lệ." },
      { status: 400 }
    );
  }

  if (
    parsed.data.confirmEmail &&
    parsed.data.confirmEmail.toLowerCase() !== authUser.email.toLowerCase()
  ) {
    return NextResponse.json(
      { error: "Email xác nhận không khớp với tài khoản hiện tại." },
      { status: 400 }
    );
  }

  if (shouldUseInMemoryRepository()) {
    return NextResponse.json({
      success: true,
      status: "pending",
      message: "Đã ghi nhận yêu cầu xóa tài khoản (chế độ kiểm thử).",
    });
  }

  try {
    const supabase = createClient();

    // Check for existing pending deletion request (idempotent)
    const { data: existing } = await supabase
      .from("account_deletion_requests")
      .select("id, status, requested_at")
      .eq("user_id", authUser.id)
      .eq("status", "pending")
      .maybeSingle();

    if (existing) {
      return NextResponse.json({
        success: true,
        requestId: existing.id,
        status: "pending",
        alreadySubmitted: true,
        message:
          "Yêu cầu xóa tài khoản của bạn đã được ghi nhận trước đó và đang chờ xử lý theo Nghị định 13/2023/NĐ-CP.",
      });
    }

    const { data, error } = await supabase
      .from("account_deletion_requests")
      .insert({
        user_id: authUser.id,
        user_email: authUser.email,
        reason: parsed.data.reason || "Người dùng yêu cầu xóa dữ liệu cá nhân từ trang Hồ sơ.",
        status: "pending",
      })
      .select("id, status, requested_at")
      .single();

    if (error || !data) {
      return NextResponse.json(
        {
          error:
            error?.message ||
            "Không thể ghi nhận yêu cầu xóa tài khoản. Vui lòng đảm bảo đã áp dụng migration 017.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        requestId: data.id,
        status: data.status,
        requestedAt: data.requested_at,
        message:
          "Đã ghi nhận yêu cầu xóa tài khoản thành công. Hệ thống sẽ xác minh và xử lý xóa dữ liệu trong vòng 72 giờ theo quy định bảo vệ dữ liệu cá nhân.",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi máy chủ khi gửi yêu cầu xóa." },
      { status: 500 }
    );
  }
}
