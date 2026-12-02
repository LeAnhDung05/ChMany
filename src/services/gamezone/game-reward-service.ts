import { repository } from "@/lib/db/repository";
import { INITIAL_ACHIEVEMENTS } from "@/lib/gamezone/game-definitions";
import { GameAchievement, GameSession } from "@/types/gamezone";

export class GameRewardService {
  // userId -> (achievementId -> unlock ISO timestamp)
  private userAchievements: Map<string, Map<string, string>> = new Map();
  private processedSessions: Set<string> = new Set(); // Prevent duplicate rewards

  /**
   * Finalizes session rewards with anti-cheat protection.
   */
  async awardSessionRewards(
    session: GameSession,
    accuracyRate: number
  ): Promise<{
    awardedXp: number;
    unlockedAchievements: GameAchievement[];
  }> {
    // 1. Anti-Cheat: Prevent duplicate rewards for the same session ID
    if (this.processedSessions.has(session.id)) {
      return { awardedXp: 0, unlockedAchievements: [] };
    }
    this.processedSessions.add(session.id);

    // 2. Anti-Cheat: Cap maximum XP per session (max 300 XP)
    const rawXp = session.totalXpAwarded;
    const finalXp = Math.min(300, Math.max(0, rawXp));

    // 3. Record XP in user profile & repository
    if (finalXp > 0) {
      await repository.awardXp(session.userId, finalXp, `game_${session.gameId}`);
    }

    // 4. Evaluate Achievements
    const unlockedAchievements = await this.evaluateAchievements(session, accuracyRate);

    return {
      awardedXp: finalXp,
      unlockedAchievements,
    };
  }

  /**
   * Checks whether the current game session triggers any achievements.
   */
  private async evaluateAchievements(
    session: GameSession,
    accuracyRate: number
  ): Promise<GameAchievement[]> {
    const userId = session.userId;
    if (!this.userAchievements.has(userId)) {
      this.userAchievements.set(userId, new Map());
    }
    const unlockedMap = this.userAchievements.get(userId)!;
    const newlyUnlocked: GameAchievement[] = [];

    const tryUnlock = (achId: string) => {
      if (!unlockedMap.has(achId)) {
        const def = INITIAL_ACHIEVEMENTS.find((a) => a.id === achId);
        if (def) {
          const unlockedAt = new Date().toISOString();
          unlockedMap.set(achId, unlockedAt);
          newlyUnlocked.push({
            ...def,
            isUnlocked: true,
            unlockedAt,
          });
          // Also reward achievement XP
          repository.awardXp(userId, def.rewardXp, `achievement_${achId}`).catch(() => {});
        }
      }
    };

    // 1. First Game Played
    tryUnlock("ach_first_game");

    // 2. Streak 10 Achievement
    if (session.maxStreak >= 10) {
      tryUnlock("ach_streak_10");
    }

    // 3. Sentence Architect: 100% Accuracy in Sentence Builder
    if (
      session.gameId === "sentence-builder" &&
      accuracyRate >= 1.0 &&
      (session.totalQuestions ?? 1) > 0
    ) {
      tryUnlock("ach_sentence_architect");
    }

    // 4. Golden Ear: 0 hints used with >= 80% accuracy in Listening Detective
    if (
      session.gameId === "listening-detective" &&
      session.hintsUsed === 0 &&
      accuracyRate >= 0.8 &&
      (session.totalQuestions ?? 1) > 0
    ) {
      tryUnlock("ach_golden_ear");
    }

    // 5. German Article Expert: German Word Master with 0 mistakes (100% accuracy)
    if (
      session.gameId === "word-master" &&
      session.languageCode === "de" &&
      accuracyRate >= 1.0 &&
      (session.totalQuestions ?? 1) > 0
    ) {
      tryUnlock("ach_german_article_expert");
    }

    return newlyUnlocked;
  }

  getUserAchievements(userId: string): GameAchievement[] {
    const unlockedMap = this.userAchievements.get(userId) || new Map<string, string>();
    return INITIAL_ACHIEVEMENTS.map((ach) => {
      const unlockedAt = unlockedMap.get(ach.id);
      return {
        ...ach,
        isUnlocked: Boolean(unlockedAt),
        unlockedAt,
      };
    });
  }
}

export const gameRewardService = new GameRewardService();
