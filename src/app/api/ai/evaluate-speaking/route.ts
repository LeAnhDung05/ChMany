import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/services/ai/ai-service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { language = "de", targetLevel = "A2", prompt = "", duration = 60 } = body;

    const evaluation = await aiService.evaluateSpeaking({
      language,
      targetLevel,
      prompt,
      audioDurationSeconds: duration,
    });

    return NextResponse.json(evaluation);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Speaking evaluation failed" },
      { status: 500 }
    );
  }
}

