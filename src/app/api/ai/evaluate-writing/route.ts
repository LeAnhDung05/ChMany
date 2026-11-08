import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/services/ai/ai-service";
import { z } from "zod";

const EvaluateWritingSchema = z.object({
  language: z.enum(["de", "zh"]).default("de"),
  targetLevel: z.string().min(1).max(20).default("A1"),
  prompt: z.string().max(5000).default(""),
  content: z.string().trim().min(10).max(12000),
});

export async function GET() {
  return NextResponse.json({ available: aiService.getProviderStatus().isConfigured });
}

export async function POST(request: NextRequest) {
  try {
    const parsed = EvaluateWritingSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Bài viết chưa hợp lệ hoặc vượt quá giới hạn." }, { status: 400 });
    }

    if (!aiService.getProviderStatus().isConfigured) {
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
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Nhà cung cấp AI chưa thể đánh giá bài viết." },
      { status: 502 }
    );
  }
}

