import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { gameZoneReadiness } from "@/config/gamezone-readiness";
import { aiService } from "@/services/ai/ai-service";
import { getDistributedRateLimitBackend } from "@/lib/security/rate-limit";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";

export const dynamic = "force-dynamic";

const HEALTH_PROBE_TIMEOUT_MS = 4_000;

interface DatabaseReadinessCheck {
  databaseReachable: boolean;
  schemaReady: boolean;
  latencyMs: number | null;
}

async function probeDatabaseReadiness(): Promise<DatabaseReadinessCheck> {
  if (!isSupabaseConfigured()) {
    return { databaseReachable: false, schemaReady: false, latencyMs: null };
  }

  // Unit tests run in-memory without external network calls
  if (process.env.NODE_ENV === "test") {
    return { databaseReachable: true, schemaReady: true, latencyMs: 0 };
  }

  const startedAt = Date.now();
  const baseUrl = getSupabaseUrl()!.replace(/\/+$/, "");
  const anonKey = getSupabaseAnonKey()!;

  try {
    if (hasAdminSecretConfigured()) {
      const admin = createAdminClient();
      const timeoutPromise = new Promise<{ error: { message: string } }>((resolve) =>
        setTimeout(
          () => resolve({ error: { message: "timeout" } }),
          HEALTH_PROBE_TIMEOUT_MS
        )
      );

      const [langRes, vocabRes, loopRes] = await Promise.race([
        Promise.all([
          admin.from("languages").select("code").limit(1),
          admin.from("vocabulary_items").select("id").limit(1),
          admin.from("guided_learning_sessions").select("id").limit(1),
        ]),
        timeoutPromise.then((t) => [t, t, t] as const),
      ]);

      const databaseReachable = !langRes.error;
      const schemaReady = !langRes.error && !vocabRes.error && !loopRes.error;
      return {
        databaseReachable,
        schemaReady,
        latencyMs: Date.now() - startedAt,
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HEALTH_PROBE_TIMEOUT_MS);
    try {
      const res = await fetch(`${baseUrl}/rest/v1/languages?select=code&limit=1`, {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
        signal: controller.signal,
        cache: "no-store",
      });
      const ok = res.ok || res.status === 206;
      return {
        databaseReachable: ok || res.status < 500,
        schemaReady: ok,
        latencyMs: Date.now() - startedAt,
      };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return {
      databaseReachable: false,
      schemaReady: false,
      latencyMs: Date.now() - startedAt,
    };
  }
}

export async function GET(request: NextRequest) {
  const mode = request.nextUrl?.searchParams?.get("mode");
  if (mode === "live" || mode === "liveness") {
    return NextResponse.json(
      {
        status: "ok",
        mode: "liveness",
        timestamp: new Date().toISOString(),
        checks: {
          liveness: true,
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  const supabaseConfigured = isSupabaseConfigured();
  const [dbCheck, paymentConfig, aiStatus] = await Promise.all([
    probeDatabaseReadiness(),
    getEffectivePaymentConfig(),
    aiService.getProviderStatusAsync(),
  ]);

  const isReady = supabaseConfigured && dbCheck.databaseReachable && dbCheck.schemaReady;

  return NextResponse.json(
    {
      status: isReady ? "ok" : "degraded",
      mode: "readiness",
      timestamp: new Date().toISOString(),
      checks: {
        liveness: true,
        readiness: isReady,
        databaseReachable: dbCheck.databaseReachable,
        schemaReady: dbCheck.schemaReady,
        databaseLatencyMs: dbCheck.latencyMs,
      },
      subsystems: {
        supabaseConfigured,
        databaseReachable: dbCheck.databaseReachable,
        schemaReady: dbCheck.schemaReady,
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
        rateLimitBackend: getDistributedRateLimitBackend(),
      },
    },
    {
      status: isReady ? 200 : 503,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
