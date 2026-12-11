import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import { DATA_PROTECTION_LEGAL_BASIS } from "@/lib/legal/versions";

const DeletionRequestSchema = z
  .object({
    reason: z.string().trim().max(1000).optional(),
    confirmEmail: z.string().trim().email().optional(),
  })
  .strict();

export async function GET(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để kiểm tra trạng thái yêu cầu xóa tài khoản." },
      { status: 401 }
    );
  }

  if (shouldUseInMemoryRepository()) {
    const requests = repository.listAccountDeletionRequests({ userId: authUser.id });
    return NextResponse.json({
      success: true,
      legalBasis: DATA_PROTECTION_LEGAL_BASIS,
      requests,
    });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Cơ sở dữ liệu chưa được cấu hình." },
      { status: 503 }
    );
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("account_deletion_requests")
    .select("id, status, requested_at, processed_at, auth_user_deleted, legal_basis")
    .eq("user_id", authUser.id)
    .order("requested_at", { ascending: false })
    .limit(10);

  if (error) {
    return NextResponse.json(
      { error: "Không thể tra cứu trạng thái yêu cầu xóa tài khoản." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    legalBasis: DATA_PROTECTION_LEGAL_BASIS,
    requests: data ?? [],
  });
}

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

  const reason = parsed.data.reason || "Người dùng yêu cầu xóa dữ liệu cá nhân từ trang Hồ sơ.";

  if (shouldUseInMemoryRepository()) {
    const { request: saved, alreadySubmitted } = repository.createAccountDeletionRequest({
      userId: authUser.id,
      userEmail: authUser.email,
      reason,
      legalBasis: DATA_PROTECTION_LEGAL_BASIS,
    });
    return NextResponse.json(
      {
        success: true,
        requestId: saved.id,
        status: saved.status,
        requestedAt: saved.requestedAt,
        alreadySubmitted,
        legalBasis: DATA_PROTECTION_LEGAL_BASIS,
        message: alreadySubmitted
          ? `Yêu cầu xóa tài khoản của bạn đã được ghi nhận trước đó và đang chờ xác minh thực thi theo ${DATA_PROTECTION_LEGAL_BASIS}.`
          : `Đã ghi nhận yêu cầu xóa tài khoản (chờ quản trị viên xác minh và thực thi xóa toàn bộ dữ liệu theo ${DATA_PROTECTION_LEGAL_BASIS}).`,
      },
      { status: alreadySubmitted ? 200 : 201 }
    );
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
        legalBasis: DATA_PROTECTION_LEGAL_BASIS,
        message: `Yêu cầu xóa tài khoản của bạn đã được ghi nhận trước đó và đang chờ xác minh thực thi theo ${DATA_PROTECTION_LEGAL_BASIS}.`,
      });
    }

    const { data, error } = await supabase
      .from("account_deletion_requests")
      .insert({
        user_id: authUser.id,
        user_email: authUser.email,
        reason,
        status: "pending",
      })
      .select("id, status, requested_at")
      .single();

    if (error || !data) {
      return NextResponse.json(
        {
          error:
            error?.message ||
            "Không thể ghi nhận yêu cầu xóa tài khoản. Vui lòng đảm bảo đã áp dụng migration 017/033.",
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
        legalBasis: DATA_PROTECTION_LEGAL_BASIS,
        message: `Đã ghi nhận yêu cầu xóa tài khoản ở trạng thái chờ xử lý (pending). Quản trị viên sẽ xác minh và thực thi xóa dữ liệu học tập + tài khoản đăng nhập trong vòng 72 giờ theo ${DATA_PROTECTION_LEGAL_BASIS}.`,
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
