import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { aiService } from "@/services/ai/ai-service";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

export const maxDuration = 60;

const EvaluateWritingSchema = z
  .object({
    language: z.enum(["de", "zh"]).default("de"),
    targetLevel: z.string().trim().min(1).max(80).default("A1"),
    prompt: z.string().max(5000).default(""),
    content: z.string().trim().min(10).max(12000),
  })
  .strict();

export async function GET() {
  const status = await aiService.getProviderStatusAsync();
  return NextResponse.json({
    available: status.isConfigured,
    provider: status.provider,
  });
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để sử dụng tính năng chấm bài viết AI." },
        { status: 401 }
      );
    }

    const rateLimited = await enforceRateLimitAsync(
      request,
      {
        namespace: "ai:evaluate-writing",
        limit: 15,
        windowMs: 15 * 60_000,
      },
      authUser.id
    );
    if (rateLimited) return rateLimited;

    const parsed = EvaluateWritingSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Bài viết chưa hợp lệ hoặc vượt quá giới hạn." },
        { status: 400 }
      );
    }

    const providerStatus = await aiService.getProviderStatusAsync();
    if (!providerStatus.isConfigured) {
      return NextResponse.json(
        { error: "Đánh giá bài viết hiện chưa khả dụng vì chưa cấu hình nhà cung cấp AI." },
        { status: 503 }
      );
    }

    const evaluation = await aiService.evaluateWriting({
      language: parsed.data.language,
      targetLevel: parsed.data.targetLevel,
      prompt: parsed.data.prompt,
      studentContent: parsed.data.content,
    });

    return NextResponse.json(evaluation);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Nhà cung cấp AI chưa thể đánh giá bài viết.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
