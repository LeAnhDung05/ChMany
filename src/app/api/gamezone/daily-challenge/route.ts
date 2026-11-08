import { NextRequest, NextResponse } from "next/server";
import { gameRecommendationService } from "@/services/gamezone/game-recommendation-service";
import { LanguageCode } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const lang = (searchParams.get("lang") as LanguageCode) || "de";
    const level = searchParams.get("level") || (lang === "de" ? "A1" : "HSK 1");

    const challenge = gameRecommendationService.getDailyChallenge(lang, level);

    return NextResponse.json({
      success: true,
      data: challenge,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi tải thử thách ngày" },
      { status: 500 }
    );
  }
}

