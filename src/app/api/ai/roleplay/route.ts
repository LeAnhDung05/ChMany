import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { metric } from "@vercel/functions";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import { runRoleplayTurn } from "@/services/ai/roleplay-service";
import { siteConfig } from "@/config/site";

export const maxDuration = 60;

const RoleplayRequestSchema = z
  .object({
    language: z.enum(["de", "zh"]),
    scenarioId: z.string().trim().max(100).optional(),
    customContext: z
      .object({
        titleVi: z.string().trim().min(1).max(200),
        levelCode: z.string().trim().min(1).max(40).default("A1"),
        keyPhrases: z.array(z.string().trim().max(120)).max(8).optional(),
      })
      .optional(),
    userMessage: z.string().trim().min(1).max(1200),
    history: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(1200),
        })
      )
      .max(24)
      .default([]),
    completedMissionIds: z.array(z.string().trim().max(40)).max(10).default([]),
    chineseScript: z.enum(["simplified", "traditional"]).optional(),
    forceFinish: z.boolean().optional(),
  })
  .strict();

export async function POST(req: NextRequest) {
  const startedAt = performance.now();
  let metricLanguage = "unknown";
  let metricOutcome = "error";
  let metricProvider = "unknown";

  try {
    const authUser = await getAuthenticatedUser(req);
    if (!authUser) {
      metricOutcome = "unauthorized";
      return NextResponse.json(
        { error: `Vui lòng đăng nhập để luyện hội thoại thực chiến trên ${siteConfig.name}.` },
        { status: 401 }
      );
    }

    const rateLimited = await enforceRateLimitAsync(
      req,
      {
        namespace: "ai:roleplay",
        limit: 45,
        windowMs: 15 * 60_000,
      },
      authUser.id
    );
    if (rateLimited) {
      metricOutcome = "rate_limited";
      return rateLimited;
    }

    const json: unknown = await req.json();
    const parsed = RoleplayRequestSchema.safeParse(json);
    if (!parsed.success) {
      metricOutcome = "invalid_input";
      return NextResponse.json(
        { error: "Dữ liệu hội thoại thực chiến không hợp lệ." },
        { status: 400 }
      );
    }

    metricLanguage = parsed.data.language;
    const data = await runRoleplayTurn(parsed.data);
    metricProvider = data.provider;
    metricOutcome = "success";

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    console.error("AI Roleplay API Error:", error);
    return NextResponse.json(
      { error: "Không thể xử lý lượt hội thoại lúc này. Vui lòng thử lại." },
      { status: 500 }
    );
  } finally {
    const durationMs = Math.round(performance.now() - startedAt);
    metric("ai.roleplay.turn", 1, {
      outcome: metricOutcome,
      language: metricLanguage,
      provider: metricProvider,
    });
    metric("ai.roleplay.duration_ms", durationMs, {
      outcome: metricOutcome,
      language: metricLanguage,
    });
  }
}
