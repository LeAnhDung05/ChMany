import { NextRequest, NextResponse } from "next/server";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin", "content_editor", "teacher"]);
  if (auth.response) return auth.response;

  try {
    const [inventory, vocab] = await Promise.all([
      repository.getContentInventoryStats(),
      repository.getVocabulary(),
    ]);

    const germanVocabCount = vocab.filter((v) => v.languageCode === "de").length;
    const chineseVocabCount = vocab.filter((v) => v.languageCode === "zh").length;

    let telemetryAvailable = false;
    let totalUsers: number | null = null;
    let germanLearners: number | null = null;
    let chineseLearners: number | null = null;
    let completedAttempts: number | null = null;
    let passRatePercent: number | null = null;

    if (!shouldUseInMemoryRepository() && hasAdminSecretConfigured()) {
      try {
        const admin = createAdminClient();
        const [profilesRes, deEnrollRes, zhEnrollRes, attemptsRes, resultsRes] = await Promise.all([
          admin.from("profiles").select("id", { count: "exact", head: true }),
          admin
            .from("user_language_enrollments")
            .select("id", { count: "exact", head: true })
            .eq("language_code", "de"),
          admin
            .from("user_language_enrollments")
            .select("id", { count: "exact", head: true })
            .eq("language_code", "zh"),
          admin
            .from("examination_attempts")
            .select("id", { count: "exact", head: true })
            .in("status", ["submitted", "graded"]),
          admin
            .from("examination_results")
            .select("is_passed")
            .not("is_passed", "is", null)
            .limit(1000),
        ]);

        if (!profilesRes.error) {
          telemetryAvailable = true;
          totalUsers = profilesRes.count ?? 0;
          germanLearners = deEnrollRes.error ? 0 : (deEnrollRes.count ?? 0);
          chineseLearners = zhEnrollRes.error ? 0 : (zhEnrollRes.count ?? 0);
          completedAttempts = attemptsRes.error ? 0 : (attemptsRes.count ?? 0);

          if (!resultsRes.error && Array.isArray(resultsRes.data) && resultsRes.data.length > 0) {
            const passed = resultsRes.data.filter((r) => r.is_passed === true).length;
            passRatePercent = Math.round((passed / resultsRes.data.length) * 1000) / 10;
          } else {
            passRatePercent = null;
          }
        }
      } catch (err) {
        console.warn("Admin dashboard Supabase telemetry query failed:", err);
      }
    }

    return NextResponse.json({
      inventory,
      catalogBreakdown: {
        germanVocabCount,
        chineseVocabCount,
      },
      telemetry: {
        available: telemetryAvailable,
        totalUsers,
        germanLearners,
        chineseLearners,
        completedAttempts,
        passRatePercent,
      },
    });
  } catch (error: unknown) {
    console.error("Admin dashboard API error:", error);
    return NextResponse.json(
      { error: "Không thể tải thống kê bảng điều khiển quản trị." },
      { status: 500 }
    );
  }
}
