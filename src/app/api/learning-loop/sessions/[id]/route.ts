import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { handlePersistenceRouteError } from "@/lib/db/server-learning-adapter";
import {
  PatchGuidedSessionSchema,
  applyStepUpdate,
  mapGuidedSessionRow,
} from "@/lib/learning-loop/session-schema";
import { isValidUuid } from "@/lib/learning-loop/server-today";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để cập nhật phiên học.", code: "SESSION_EXPIRED" },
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

    const body = await request.json().catch(() => null);
    const parsed = PatchGuidedSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu cập nhật bước học không hợp lệ.",
          details: parsed.error.flatten(),
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Strict ownership check (in addition to PostgreSQL RLS)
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
    if (existingSession.status === "completed") {
      return NextResponse.json(
        {
          error: "Phiên học này đã hoàn thành và không thể chỉnh sửa thêm.",
          code: "SESSION_ALREADY_COMPLETED",
          session: existingSession,
        },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();
    const nextSteps =
      parsed.data.stepKey && parsed.data.stepStatus
        ? applyStepUpdate(existingSession.steps, {
            stepKey: parsed.data.stepKey,
            stepStatus: parsed.data.stepStatus,
            stepDurationSeconds: parsed.data.stepDurationSeconds,
            nowIso,
          })
        : existingSession.steps;

    const nextElapsed =
      parsed.data.elapsedSeconds !== undefined
        ? Math.max(existingSession.elapsedSeconds, parsed.data.elapsedSeconds)
        : existingSession.elapsedSeconds;

    const nextStatus = parsed.data.status ?? existingSession.status;

    const { data: updatedRow, error: updateErr } = await supabase
      .from("guided_learning_sessions")
      .update({
        steps_json: nextSteps,
        elapsed_seconds: nextElapsed,
        status: nextStatus,
        last_active_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", sessionId)
      .eq("user_id", authUser.id)
      .select("*")
      .single();

    if (updateErr || !updatedRow) {
      return NextResponse.json(
        {
          error: `Không thể lưu tiến độ phiên học: ${updateErr?.message || "Database error"}`,
          code: "DATABASE_ERROR",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      session: mapGuidedSessionRow(updatedRow as Record<string, unknown>),
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể cập nhật tiến độ phiên học.");
  }
}
