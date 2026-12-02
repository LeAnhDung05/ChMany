import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { handlePersistenceRouteError } from "@/lib/db/server-learning-adapter";
import {
  CompleteGuidedSessionSchema,
  evaluateSessionCompletion,
  mapGuidedSessionRow,
} from "@/lib/learning-loop/session-schema";
import { isValidUuid } from "@/lib/learning-loop/server-today";
import {
  buildMigration020RequiredResponse,
  isGuidedSessionsRpcMissingError,
  isGuidedSessionsSchemaMissingError,
} from "@/lib/learning-loop/supabase-errors";

export const dynamic = "force-dynamic";

/**
 * Strictly atomic session completion endpoint.
 * Delegates ALL step validation, idempotent XP awarding, and status transition
 * to PostgreSQL RPC `public.complete_guided_learning_session(UUID, INTEGER)`.
 *
 * NO non-atomic fallback exists: if Migration 020 or the atomic RPC is missing,
 * returns HTTP 503 (`MIGRATION_020_REQUIRED`) and keeps the session intact for retry.
 */
export async function POST(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để hoàn thành phiên học.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase chưa được cấu hình.", code: "DATABASE_UNAVAILABLE" },
        { status: 503 }
      );
    }

    const sessionId = context.params?.id;
    if (!sessionId || !isValidUuid(sessionId)) {
      return NextResponse.json(
        { error: "Mã phiên học không hợp lệ.", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const rawBody = await request.json().catch(() => ({}));
    const parsed = CompleteGuidedSessionSchema.safeParse(rawBody ?? {});
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu hoàn thành phiên học không hợp lệ.",
          details: parsed.error.flatten(),
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Single atomic PostgreSQL transaction RPC:
    // Validates steps, calls 6-arg Migration 015 award_xp_and_update_streak(..., v_user_id),
    // and marks the session completed atomically.
    const { data: atomicResult, error: atomicErr } = await supabase.rpc(
      "complete_guided_learning_session",
      {
        p_session_id: sessionId,
        p_elapsed_seconds: parsed.data.elapsedSeconds ?? null,
      }
    );

    if (atomicErr) {
      if (
        isGuidedSessionsSchemaMissingError(atomicErr) ||
        isGuidedSessionsRpcMissingError(atomicErr)
      ) {
        return buildMigration020RequiredResponse(atomicErr);
      }

      const msg = atomicErr.message || "";
      if (msg.includes("SESSION_NOT_FOUND")) {
        return NextResponse.json(
          { error: "Không tìm thấy phiên học hoặc bạn không có quyền truy cập.", code: "NOT_FOUND" },
          { status: 404 }
        );
      }
      if (msg.includes("SESSION_INCOMPLETE")) {
        return NextResponse.json(
          {
            error: "Phiên học chưa đủ điều kiện hoàn thành (còn bước chưa hoàn tất).",
            code: "SESSION_INCOMPLETE",
          },
          { status: 400 }
        );
      }
      if (msg.includes("INVALID_ELAPSED_SECONDS")) {
        return NextResponse.json(
          { error: "Thời lượng phiên học không hợp lệ.", code: "VALIDATION_ERROR" },
          { status: 400 }
        );
      }
      if (msg.includes("UNAUTHORIZED")) {
        return NextResponse.json(
          { error: "Phiên đăng nhập đã hết hạn.", code: "SESSION_EXPIRED" },
          { status: 401 }
        );
      }

      // Atomic transaction rolled back cleanly; keep session resumable/retryable
      return NextResponse.json(
        {
          error: `Chưa thể hoàn tất và cộng XP cho phiên học: ${msg}. Tiến độ vẫn được giữ nguyên để bạn thử lại.`,
          code: "XP_REWARD_RETRY_REQUIRED",
        },
        { status: 503 }
      );
    }

    if (!atomicResult || typeof atomicResult !== "object") {
      return NextResponse.json(
        {
          error:
            "Không nhận được kết quả hợp lệ từ giao dịch hoàn thành phiên học. Tiến độ của bạn vẫn được giữ nguyên để thử lại.",
          code: "ATOMIC_COMPLETION_UNAVAILABLE",
        },
        { status: 503 }
      );
    }

    const payload = atomicResult as {
      already_completed?: boolean;
      xp_awarded?: number;
      completed_count?: number;
      skipped_count?: number;
      is_full_completion?: boolean;
      session?: Record<string, unknown>;
    };

    if (!payload.session) {
      return NextResponse.json(
        {
          error:
            "Phản hồi hoàn thành phiên học thiếu dữ liệu phiên. Vui lòng thử lại sau.",
          code: "ATOMIC_COMPLETION_UNAVAILABLE",
        },
        { status: 503 }
      );
    }

    const mapped = mapGuidedSessionRow(payload.session);
    const evaluation = evaluateSessionCompletion(mapped.steps);
    return NextResponse.json({
      success: true,
      alreadyCompleted: Boolean(payload.already_completed),
      session: mapped,
      completion: {
        ...evaluation,
        completedCount: payload.completed_count ?? evaluation.completedCount,
        skippedCount: payload.skipped_count ?? evaluation.skippedCount,
        isFullCompletion: payload.is_full_completion ?? evaluation.isFullCompletion,
      },
      xpAwarded: Number(payload.xp_awarded ?? 0),
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể hoàn thành phiên học.");
  }
}
