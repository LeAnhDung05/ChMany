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

export const dynamic = "force-dynamic";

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

    // Idempotent resume: return today's existing session for (user_id, local_date, language_code)
    if (todayPlan.session) {
      return NextResponse.json({
        success: true,
        created: false,
        session: todayPlan.session,
      });
    }

    const contentType = parsed.data.contentType ?? todayPlan.content.contentType;
    const contentRef = parsed.data.contentRef ?? todayPlan.content.contentRef;
    const targetMinutes = parsed.data.targetMinutes ?? todayPlan.targetMinutes;
    const idempotencyKey =
      parsed.data.idempotencyKey ??
      `guided:${todayPlan.localDate}:${parsed.data.languageCode}`;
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
        started_at: nowIso,
        last_active_at: nowIso,
        updated_at: nowIso,
      })
      .select("*")
      .single();

    // Handle race condition: concurrent POST for same (user_id, local_date, language_code)
    if (insertErr && insertErr.code === "23505") {
      const { data: existing, error: fetchErr } = await supabase
        .from("guided_learning_sessions")
        .select("*")
        .eq("user_id", authUser.id)
        .eq("local_date", todayPlan.localDate)
        .eq("language_code", parsed.data.languageCode)
        .maybeSingle();

      if (!fetchErr && existing) {
        return NextResponse.json({
          success: true,
          created: false,
          session: mapGuidedSessionRow(existing as Record<string, unknown>),
        });
      }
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
        session: mapGuidedSessionRow(inserted as Record<string, unknown>),
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể khởi tạo phiên học.");
  }
}
