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

    // Strict ownership check (alongside RLS)
    const { data: existingRow, error: fetchErr } = await supabase
      .from("guided_learning_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", authUser.id)
      .maybeSingle();

    if (fetchErr) {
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

    // Idempotent completion: second call returns existing completed session with 0 extra XP
    if (existingSession.status === "completed") {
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
        completed_at: nowIso,
        last_active_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", sessionId)
      .eq("user_id", authUser.id)
      .select("*")
      .single();

    if (updateErr || !completedRow) {
      return NextResponse.json(
        {
          error: `Không thể hoàn thành phiên học: ${updateErr?.message || "Database error"}`,
          code: "DATABASE_ERROR",
        },
        { status: 500 }
      );
    }

    // Server-authoritative XP reward via existing idempotent RPC (never from client)
    const serverXpAmount = evaluation.isFullCompletion
      ? FULL_COMPLETION_XP
      : PARTIAL_COMPLETION_XP;
    let xpAwarded = 0;

    try {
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

      if (!xpErr && xpData) {
        const xpRow = Array.isArray(xpData) ? xpData[0] : xpData;
        if (xpRow && typeof xpRow.xp_awarded === "number") {
          xpAwarded = xpRow.xp_awarded;
        } else if (xpRow && xpRow.awarded === true) {
          xpAwarded = serverXpAmount;
        }
      }
    } catch {
      // Non-fatal: session completion is already durably saved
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
