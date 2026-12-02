import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { gameZoneReadiness } from "@/config/gamezone-readiness";
import { aiService } from "@/services/ai/ai-service";
import { isDistributedRateLimitConfigured } from "@/lib/security/rate-limit";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const [paymentConfig, aiStatus] = await Promise.all([
    getEffectivePaymentConfig(),
    aiService.getProviderStatusAsync(),
  ]);

  return NextResponse.json(
    {
      status: supabaseConfigured ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      subsystems: {
        supabaseConfigured,
        adminSecretConfigured: hasAdminSecretConfigured(),
        gameZone: gameZoneReadiness.status,
        payment: {
          status: paymentConfig.status,
          mode: paymentConfig.activationMode,
          lifetimePriceVnd: paymentConfig.lifetimePriceVnd,
          source: paymentConfig.source,
        },
        ai: {
          writingAvailable: aiStatus.isConfigured,
          speakingAvailable: aiStatus.speakingAvailable,
          tutorAiAvailable: aiStatus.tutorAiAvailable,
          provider: aiStatus.provider,
          source: aiStatus.source,
        },
        rateLimitBackend: isDistributedRateLimitConfigured() ? "upstash_redis" : "memory",
      },
    },
    {
      status: supabaseConfigured ? 200 : 503,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
