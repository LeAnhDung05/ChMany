import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { handlePersistenceRouteError } from "@/lib/db/server-learning-adapter";
import {
  CreateGuidedSessionSchema,
  createDefaultStepsMap,
  mapGuidedSessionRow,
} from "@/lib/learning-loop/session-schema";
import { buildTodayLearningPlan } from "@/lib/learning-loop/server-today";
import {
  buildMigration020RequiredResponse,
  isGuidedSessionsSchemaMissingError,
} from "@/lib/learning-loop/supabase-errors";

export const dynamic = "force-dynamic";

function buildLanguageLockedConflict(existingSession: ReturnType<typeof mapGuidedSessionRow>) {
  const lockedLabel = existingSession.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung";
  return NextResponse.json(
    {
      error: `Phiên học 20 phút hôm nay đã bắt đầu với ${lockedLabel}. Mỗi ngày chỉ có 1 phiên Guided chung 20 phút để giữ nhịp học bền vững.`,
      code: "DAILY_SESSION_LANGUAGE_LOCKED",
      languageLocked: true,
      session: existingSession,
    },
    { status: 409 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để tạo phiên học.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase chưa được cấu hình.", code: "DATABASE_UNAVAILABLE" },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = CreateGuidedSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu khởi tạo phiên học không hợp lệ.",
          details: parsed.error.flatten(),
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const todayPlan = await buildTodayLearningPlan({
      supabase,
      userId: authUser.id,
      requestedLanguage: parsed.data.languageCode,
    });

    if (todayPlan.schemaReady === false) {
      return buildMigration020RequiredResponse({
        code: "PGRST205",
        message: "Could not find the table 'public.guided_learning_sessions' in the schema cache",
      });
    }

    // P1-02: Enforce 1 shared Guided Session per (user_id, local_date)
    if (todayPlan.session) {
      if (todayPlan.session.languageCode !== parsed.data.languageCode) {
        return buildLanguageLockedConflict(todayPlan.session);
      }
      return NextResponse.json({
        success: true,
        created: false,
        languageLocked: true,
        session: todayPlan.session,
      });
    }

    const contentType = parsed.data.contentType ?? todayPlan.content.contentType;
    const contentRef = parsed.data.contentRef ?? todayPlan.content.contentRef;
    const targetMinutes = parsed.data.targetMinutes ?? todayPlan.targetMinutes;
    const idempotencyKey =
      parsed.data.idempotencyKey ?? `guided:${todayPlan.localDate}`;
    const nowIso = new Date().toISOString();

    const { data: inserted, error: insertErr } = await supabase
      .from("guided_learning_sessions")
      .insert({
        user_id: authUser.id,
        local_date: todayPlan.localDate,
        timezone: todayPlan.timezone,
        language_code: parsed.data.languageCode,
        content_type: contentType,
        content_ref: contentRef,
        status: "in_progress",
        target_minutes: targetMinutes,
        elapsed_seconds: 0,
        steps_json: createDefaultStepsMap(),
        idempotency_key: idempotencyKey,
        xp_awarded: 0,
        xp_reward_status: "pending",
        started_at: nowIso,
        last_active_at: nowIso,
        updated_at: nowIso,
      })
      .select("*")
      .single();

    // Handle race condition: concurrent POST for same (user_id, local_date)
    if (insertErr && insertErr.code === "23505") {
      const { data: existing, error: fetchErr } = await supabase
        .from("guided_learning_sessions")
        .select("*")
        .eq("user_id", authUser.id)
        .eq("local_date", todayPlan.localDate)
        .maybeSingle();

      if (!fetchErr && existing) {
        const mapped = mapGuidedSessionRow(existing as Record<string, unknown>);
        if (mapped.languageCode !== parsed.data.languageCode) {
          return buildLanguageLockedConflict(mapped);
        }
        return NextResponse.json({
          success: true,
          created: false,
          languageLocked: true,
          session: mapped,
        });
      }
    }

    if (insertErr && isGuidedSessionsSchemaMissingError(insertErr)) {
      return buildMigration020RequiredResponse(insertErr);
    }

    if (insertErr || !inserted) {
      return NextResponse.json(
        {
          error: `Không thể tạo phiên học hôm nay: ${insertErr?.message || "Database error"}`,
          code: "DATABASE_ERROR",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        created: true,
        languageLocked: true,
        session: mapGuidedSessionRow(inserted as Record<string, unknown>),
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể khởi tạo phiên học.");
  }
}
