import { NextRequest, NextResponse } from "next/server";
import { LanguageCode } from "@/types";
import { LeaderboardEntry } from "@/types/gamezone";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const lang = (searchParams.get("lang") as LanguageCode) || "de";

    // Standard curated leaderboard with privacy controls
    const entries: LeaderboardEntry[] = [
      {
        rank: 1,
        userId: "user_top_1",
        userName: "Hoàng Minh Trí",
        avatarUrl: "",
        languageCode: lang,
        level: lang === "de" ? "B1" : "HSK 3",
        weeklyXp: 1850,
        gamesPlayed: 32,
        accuracyPercentage: 96,
      },
      {
        rank: 2,
        userId: "user_top_2",
        userName: "Nguyễn Thu Hà",
        avatarUrl: "",
        languageCode: lang,
        level: lang === "de" ? "A2" : "HSK 2",
        weeklyXp: 1620,
        gamesPlayed: 28,
        accuracyPercentage: 92,
      },
      {
        rank: 3,
        userId: "user_top_3",
        userName: "Trần Bảo Nam",
        avatarUrl: "",
        languageCode: lang,
        level: lang === "de" ? "A1" : "HSK 1",
        weeklyXp: 1400,
        gamesPlayed: 25,
        accuracyPercentage: 88,
      },
      {
        rank: 4,
        userId: "user_student_demo",
        userName: "Nguyễn Văn Đức (Bạn)",
        avatarUrl: "",
        languageCode: lang,
        level: lang === "de" ? "A1" : "HSK 1",
        weeklyXp: 980,
        gamesPlayed: 14,
        accuracyPercentage: 85,
        isCurrentStudent: true,
      },
      {
        rank: 5,
        userId: "user_top_5",
        userName: "Lê Cẩm Tú",
        avatarUrl: "",
        languageCode: lang,
        level: lang === "de" ? "A1" : "HSK 2",
        weeklyXp: 850,
        gamesPlayed: 12,
        accuracyPercentage: 82,
      },
    ];

    return NextResponse.json({
      success: true,
      data: entries,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi tải bảng vinh danh" },
      { status: 500 }
    );
  }
}

