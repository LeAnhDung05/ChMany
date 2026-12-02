import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getProfileForAuthUser, getUserEnrollments } from "@/lib/auth/server-auth";
import { handlePersistenceRouteError } from "@/lib/db/server-learning-adapter";
import {
  ProfilePatchSchema,
  resolveEnrollmentsToUpsert,
} from "@/lib/learning-loop/profile-enrollments";

export async function PATCH(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase chưa được cấu hình.", code: "DATABASE_UNAVAILABLE" },
      { status: 503 }
    );
  }

  try {
    const supabase = createClient();
    const { data: authData, error: authErr } = await supabase.auth.getUser();
    if (authErr || !authData.user) {
      return NextResponse.json(
        { error: "Phiên đăng nhập đã hết hạn.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = ProfilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Thông tin hồ sơ không hợp lệ.",
          details: parsed.error.flatten(),
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const updateFields: Record<string, unknown> = {
      full_name: parsed.data.fullName,
      preferred_chinese_script: parsed.data.preferredChineseScript,
      updated_at: nowIso,
    };
    if (parsed.data.preferredLocale) {
      updateFields.preferred_locale = parsed.data.preferredLocale;
    }
    if (parsed.data.timezone) {
      updateFields.timezone = parsed.data.timezone;
    }

    const { error: profErr } = await supabase
      .from("profiles")
      .update(updateFields)
      .eq("id", authData.user.id);

    if (profErr) {
      return NextResponse.json(
        { error: `Không thể lưu hồ sơ: ${profErr.message}`, code: "DATABASE_ERROR" },
        { status: 500 }
      );
    }

    const enrollmentsToUpsert = resolveEnrollmentsToUpsert({
      activeEnrollment: parsed.data.activeEnrollment,
      enrollments: parsed.data.enrollments,
    });

    if (enrollmentsToUpsert.length > 0) {
      const rows = enrollmentsToUpsert.map((enr) => ({
        user_id: authData.user.id,
        language_code: enr.languageCode,
        target_framework: enr.targetFramework,
        target_level: enr.targetLevel,
        learning_goal: enr.learningGoal ?? null,
        is_active: true,
        updated_at: nowIso,
      }));

      const { error: enrErr } = await supabase
        .from("user_language_enrollments")
        .upsert(rows, { onConflict: "user_id,language_code" });

      if (enrErr) {
        return NextResponse.json(
          { error: `Không thể cập nhật mục tiêu ngôn ngữ: ${enrErr.message}`, code: "DATABASE_ERROR" },
          { status: 500 }
        );
      }
    }

    if (parsed.data.dailyGoalMinutes !== undefined) {
      const { error: settingsErr } = await supabase
        .from("user_settings")
        .upsert(
          {
            user_id: authData.user.id,
            daily_goal_minutes: parsed.data.dailyGoalMinutes,
            updated_at: nowIso,
          },
          { onConflict: "user_id" }
        );

      if (settingsErr) {
        return NextResponse.json(
          { error: `Không thể cập nhật mục tiêu ngày: ${settingsErr.message}`, code: "DATABASE_ERROR" },
          { status: 500 }
        );
      }
    }

    const [profile, enrollments] = await Promise.all([
      getProfileForAuthUser(supabase, authData.user),
      getUserEnrollments(supabase, authData.user.id),
    ]);

    return NextResponse.json({
      success: true,
      profile,
      enrollments,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể cập nhật hồ sơ cá nhân.");
  }
}
