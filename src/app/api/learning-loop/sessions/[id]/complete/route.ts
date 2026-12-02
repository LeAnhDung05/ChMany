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
  isGuidedSessionsSchemaMissingError,
} from "@/lib/learning-loop/supabase-errors";

export const dynamic = "force-dynamic";

const FULL_COMPLETION_XP = 25;
const PARTIAL_COMPLETION_XP = 15;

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

    // P1-03 Primary Path: Single atomic PostgreSQL transaction RPC
    // Validates steps, awards idempotent XP (`guided_loop:<id>`), and marks completed atomically.
    const { data: atomicResult, error: atomicErr } = await supabase.rpc(
      "complete_guided_learning_session",
      {
        p_session_id: sessionId,
        p_elapsed_seconds: parsed.data.elapsedSeconds ?? null,
      }
    );

    if (!atomicErr && atomicResult && typeof atomicResult === "object") {
      const payload = atomicResult as {
        already_completed?: boolean;
        xp_awarded?: number;
        completed_count?: number;
        skipped_count?: number;
        is_full_completion?: boolean;
        session?: Record<string, unknown>;
      };

      if (payload.session) {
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
      }
    }

    // Handle deterministic business errors raised by the atomic RPC
    if (atomicErr) {
      if (isGuidedSessionsSchemaMissingError(atomicErr)) {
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
      if (msg.includes("UNAUTHORIZED")) {
        return NextResponse.json(
          { error: "Phiên đăng nhập đã hết hạn.", code: "SESSION_EXPIRED" },
          { status: 401 }
        );
      }

      // Only fall back to step-by-step recovery if the RPC itself is not deployed yet
      const isMissingRpc =
        atomicErr.code === "42883" ||
        atomicErr.code === "PGRST202" ||
        msg.includes("Could not find the function");

      if (!isMissingRpc) {
        // P1-03 Guarantee: Atomic RPC failed (e.g. XP award error rolled back transaction).
        // Do NOT mark completed; return 503 so client can safely retry with the same idempotency key.
        return NextResponse.json(
          {
            error: `Chưa thể hoàn tất và cộng XP cho phiên học: ${msg}. Tiến độ vẫn được giữ nguyên để bạn thử lại.`,
            code: "XP_REWARD_RETRY_REQUIRED",
          },
          { status: 503 }
        );
      }
    }

    // Safe ordered fallback when atomic RPC is unavailable:
    // Award XP FIRST with idempotency key `guided_loop:<session.id>` BEFORE setting status='completed',
    // so if XP fails the session remains resumable/retryable without permanently losing XP.
    const { data: existingRow, error: fetchErr } = await supabase
      .from("guided_learning_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", authUser.id)
      .maybeSingle();

    if (fetchErr) {
      if (isGuidedSessionsSchemaMissingError(fetchErr)) {
        return buildMigration020RequiredResponse(fetchErr);
      }
      return NextResponse.json(
        { error: `Không thể truy vấn phiên học: ${fetchErr.message}`, code: "DATABASE_ERROR" },
        { status: 500 }
      );
    }

    if (!existingRow) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên học hoặc bạn không có quyền truy cập.", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const existingSession = mapGuidedSessionRow(existingRow as Record<string, unknown>);
    const evaluation = evaluateSessionCompletion(existingSession.steps);

    // Strictly idempotent ONLY when BOTH completed AND XP reward has already been recorded
    if (
      existingSession.status === "completed" &&
      existingSession.xpRewardStatus === "awarded"
    ) {
      return NextResponse.json({
        success: true,
        alreadyCompleted: true,
        session: existingSession,
        completion: evaluation,
        xpAwarded: 0,
      });
    }

    if (!evaluation.canComplete) {
      return NextResponse.json(
        {
          error: evaluation.reasonVi || "Phiên học chưa đủ điều kiện hoàn thành.",
          code: "SESSION_INCOMPLETE",
          completion: evaluation,
        },
        { status: 400 }
      );
    }

    const serverXpAmount = evaluation.isFullCompletion
      ? FULL_COMPLETION_XP
      : PARTIAL_COMPLETION_XP;

    const { data: xpData, error: xpErr } = await supabase.rpc(
      "award_xp_and_update_streak",
      {
        p_amount: serverXpAmount,
        p_source: "practice_activity",
        p_description_vi: `Hoàn thành phiên 5-Step Learning Loop (${existingSession.languageCode.toUpperCase()})`,
        p_idempotency_key: `guided_loop:${existingSession.id}`,
        p_metadata: {
          guidedSessionId: existingSession.id,
          languageCode: existingSession.languageCode,
          contentType: existingSession.contentType,
          contentRef: existingSession.contentRef,
          completedSteps: evaluation.completedCount,
          skippedSteps: evaluation.skippedCount,
        },
      }
    );

    if (xpErr) {
      // P1-03: Never mark session completed when XP RPC fails; allow clean retry with same key
      return NextResponse.json(
        {
          error: `Chưa thể cộng XP hoàn thành phiên (${xpErr.message}). Vui lòng thử lại để không mất điểm thưởng.`,
          code: "XP_REWARD_RETRY_REQUIRED",
        },
        { status: 503 }
      );
    }

    const xpRow = Array.isArray(xpData) ? xpData[0] : xpData;
    const xpAwarded =
      xpRow && typeof xpRow.xp_awarded === "number"
        ? xpRow.xp_awarded
        : xpRow && xpRow.awarded === true
          ? serverXpAmount
          : 0;

    const nowIso = new Date().toISOString();
    const nextElapsed =
      parsed.data.elapsedSeconds !== undefined
        ? Math.max(existingSession.elapsedSeconds, parsed.data.elapsedSeconds)
        : existingSession.elapsedSeconds;

    const { data: completedRow, error: updateErr } = await supabase
      .from("guided_learning_sessions")
      .update({
        status: "completed",
        elapsed_seconds: nextElapsed,
        completed_at: existingSession.completedAt ?? nowIso,
        xp_awarded: Math.max(existingSession.xpAwarded, xpAwarded),
        xp_reward_status: "awarded",
        last_active_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", sessionId)
      .eq("user_id", authUser.id)
      .select("*")
      .single();

    if (updateErr && isGuidedSessionsSchemaMissingError(updateErr)) {
      return buildMigration020RequiredResponse(updateErr);
    }

    if (updateErr || !completedRow) {
      return NextResponse.json(
        {
          error: `Không thể lưu trạng thái hoàn thành phiên học: ${updateErr?.message || "Database error"}`,
          code: "DATABASE_ERROR",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      alreadyCompleted: false,
      session: mapGuidedSessionRow(completedRow as Record<string, unknown>),
      completion: evaluation,
      xpAwarded,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể hoàn thành phiên học.");
  }
}
