import { NextRequest, NextResponse } from "next/server";
import { gameRegistry } from "@/services/gamezone/game-registry";
import { LanguageCode } from "@/types";
import { GameCategory } from "@/types/gamezone";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const lang = searchParams.get("lang") as LanguageCode | null;
    const category = searchParams.get("category") as GameCategory | null;

    let games = gameRegistry.getActiveGames();

    if (lang) {
      games = games.filter((g) => g.supportedLanguages.includes(lang));
    }

    if (category) {
      games = games.filter((g) => g.category === category);
    }

    return NextResponse.json({
      success: true,
      data: games,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi tải danh sách trò chơi" },
      { status: 500 }
    );
  }
}

