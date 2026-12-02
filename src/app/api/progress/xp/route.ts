import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

const SERVER_MAX_XP_BY_SOURCE = {
  speed_quiz: 25,
  shadowing: 15,
  listening_practice: 20,
  reading_practice: 20,
  writing_practice: 20,
  speaking_practice: 20,
  practice_activity: 25,
  beginner_step: 25,
  story_reading: 20,
  daily_challenge: 30,
  gamezone: 25,
} as const;

type PracticeXpSource = keyof typeof SERVER_MAX_XP_BY_SOURCE;

const AwardXpBodySchema = z
  .object({
    amount: z.number().int().min(1).max(100).optional(),
    source: z
      .enum([
        "speed_quiz",
        "shadowing",
        "listening_practice",
        "reading_practice",
        "writing_practice",
        "speaking_practice",
        "practice_activity",
        "beginner_step",
        "story_reading",
        "daily_challenge",
        "gamezone",
      ])
      .default("practice_activity"),
    descriptionVi: z.string().trim().min(3).max(300),
    idempotencyKey: z.string().trim().min(4).max(200),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

export async function POST(request: NextRequest) {
  if (!shouldUseInMemoryRepository() && !studentDataReadiness.durablePersistence) {
    return NextResponse.json(
      { error: studentDataReadiness.message, code: "DATABASE_UNAVAILABLE" },
      { status: 503 }
    );
  }

  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để ghi nhận điểm kinh nghiệm (XP).", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const rateLimited = await enforceRateLimitAsync(
      request,
      { namespace: "progress:xp", limit: 30, windowMs: 60 * 60 * 1000 },
      authUser.id
    );
    if (rateLimited) return rateLimited;

    const body = await request.json().catch(() => null);
    const parsed = AwardXpBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu ghi nhận XP không hợp lệ.",
          details: parsed.error.flatten(),
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const { source, descriptionVi, idempotencyKey, metadata } = parsed.data;
    // Server-authoritative XP cap: never allow client to inflate XP beyond source limit
    const maxForSource = SERVER_MAX_XP_BY_SOURCE[source as PracticeXpSource];
    const authoritativeAmount =
      parsed.data.amount !== undefined
        ? Math.min(parsed.data.amount, maxForSource)
        : maxForSource;

    const xpResult = shouldUseInMemoryRepository()
      ? await repository.awardXp(authUser.id, authoritativeAmount, descriptionVi, {
          source,
          idempotencyKey,
        })
      : await createRequestLearningAdapter().awardXp(authUser.id, authoritativeAmount, descriptionVi, {
          source,
          idempotencyKey,
          metadata,
        });

    return NextResponse.json({
      success: true,
      awardedAmount: authoritativeAmount,
      xpResult,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể ghi nhận điểm kinh nghiệm (XP).");
  }
}
