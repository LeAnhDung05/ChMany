import { gameRegistry } from "./game-registry";
import { gameSessionService } from "./game-session-service";
import { GameDefinition, DailyChallenge } from "@/types/gamezone";
import { LanguageCode } from "@/types";

export class GameRecommendationService {
  /**
   * Generates intelligent, personalized game recommendations based on student's performance signals.
   */
  getRecommendations(params: {
    userId: string;
    language: LanguageCode;
    level: string;
  }): {
    primaryRecommendation: GameDefinition;
    reasonVi: string;
    suggestedModeId?: string;
    secondaryRecommendations: GameDefinition[];
  } {
    const { userId, language } = params;
    const stats = gameSessionService.getUserStatistics(userId, language);
    const activeGames = gameRegistry.getGamesByLanguage(language);

    // If new player (0 games), recommend Word Master as introductory on-ramp
    if (stats.totalGames === 0) {
      const wordMaster = gameRegistry.getGameById("word-master") || activeGames[0];
      return {
        primaryRecommendation: wordMaster,
        reasonVi: "Bắt đầu khởi động phản xạ với các từ vựng cốt lõi thường gặp nhất.",
        suggestedModeId: "word_match",
        secondaryRecommendations: activeGames.filter((g) => g.id !== wordMaster.id).slice(0, 3),
      };
    }

    // Inspect recent mistakes in session history
    const recentSessions = stats.recentSessions;
    let hasGrammarWeakness = false;
    let hasListeningWeakness = false;

    for (const s of recentSessions) {
      if (s.accuracyRate < 0.7) {
        if (s.gameId === "sentence-builder" || s.gameId === "grammar-boss") {
          hasGrammarWeakness = true;
        } else if (s.gameId === "listening-detective") {
          hasListeningWeakness = true;
        }
      }
    }

    if (hasGrammarWeakness) {
      const sb = gameRegistry.getGameById("sentence-builder") || activeGames[0];
      return {
        primaryRecommendation: sb,
        reasonVi: "AI phát hiện bạn cần củng cố trật tự từ và các quy tắc ngữ pháp trọng điểm.",
        suggestedModeId: language === "de" ? "v2_order" : "zh_time_loc",
        secondaryRecommendations: activeGames.filter((g) => g.id !== sb.id).slice(0, 3),
      };
    }

    if (hasListeningWeakness) {
      const ld = gameRegistry.getGameById("listening-detective") || activeGames[0];
      return {
        primaryRecommendation: ld,
        reasonVi: "Luyện thêm thính giác với hội thoại đời sống để tăng tốc độ nhận diện âm.",
        suggestedModeId: "key_info",
        secondaryRecommendations: activeGames.filter((g) => g.id !== ld.id).slice(0, 3),
      };
    }

    // Default: Rotate to next polished game
    const primary = activeGames[stats.totalGames % activeGames.length] || activeGames[0];
    return {
      primaryRecommendation: primary,
      reasonVi: "Tiếp tục duy trì phong độ và mở rộng vốn từ vựng phản xạ hàng ngày.",
      secondaryRecommendations: activeGames.filter((g) => g.id !== primary.id).slice(0, 3),
    };
  }

  /**
   * Generates a dynamic Daily Learning Challenge tailored to the target language and level.
   */
  getDailyChallenge(language: LanguageCode, level: string): DailyChallenge {
    const today = new Date().toISOString().split("T")[0];

    const isGerman = language === "de";

    return {
      id: `daily_${language}_${today}`,
      challengeDate: today,
      languageCode: language,
      targetLevel: level,
      titleVi: isGerman
        ? `Thử Thách Ngày: Chinh Phục Tiếng Đức (${today})`
        : `Thử Thách Ngày: Chinh Phục Tiếng Trung (${today})`,
      descriptionVi: isGerman
        ? "Hoàn thành 10 thử thách từ vựng và 5 câu ngữ pháp tiếng Đức hôm nay để nhận thêm +50 XP!"
        : "Hoàn thành 10 thử thách từ vựng và 5 thử thách Hán tự hôm nay để nhận thêm +50 XP!",
      tasks: [
        {
          gameId: "word-master",
          gameTitleVi: "Bậc Thầy Từ Vựng",
          requiredCount: 10,
          currentProgress: 10,
          isFinished: true,
        },
        {
          gameId: "sentence-builder",
          gameTitleVi: "Kiến Trúc Ngữ Pháp",
          requiredCount: 5,
          currentProgress: 3,
          isFinished: false,
        },
      ],
      bonusXp: 50,
      isCompleted: false,
      progressPercentage: 65,
    };
  }
}

export const gameRecommendationService = new GameRecommendationService();

