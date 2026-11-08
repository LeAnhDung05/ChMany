import { NextRequest, NextResponse } from "next/server";
import { aiService } from "@/services/ai/ai-service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { language = "de", targetLevel = "B1", prompt = "", content = "" } = body;

    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const evaluation = await aiService.evaluateWriting({
      language,
      targetLevel,
      prompt,
      studentContent: content,
    });

    return NextResponse.json(evaluation);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Writing evaluation failed" },
      { status: 500 }
    );
  }
}

