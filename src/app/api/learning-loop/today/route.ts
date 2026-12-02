import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { handlePersistenceRouteError } from "@/lib/db/server-learning-adapter";
import { buildTodayLearningPlan } from "@/lib/learning-loop/server-today";
import type { LanguageCode } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để tải kế hoạch học hôm nay.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase chưa được cấu hình.", code: "DATABASE_UNAVAILABLE" },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawLang = searchParams.get("language");
    const requestedLanguage: LanguageCode | null =
      rawLang === "de" || rawLang === "zh" ? rawLang : null;

    const supabase = createClient();
    const todayPlan = await buildTodayLearningPlan({
      supabase,
      userId: authUser.id,
      requestedLanguage,
    });

    return NextResponse.json(todayPlan, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải kế hoạch học hôm nay.");
  }
}
