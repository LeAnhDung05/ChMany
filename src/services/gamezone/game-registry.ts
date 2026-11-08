import { INITIAL_GAME_DEFINITIONS } from "@/lib/gamezone/game-definitions";
import { GameDefinition, GameCategory } from "@/types/gamezone";
import { LanguageCode } from "@/types";

export class GameRegistry {
  private games: Map<string, GameDefinition> = new Map();

  constructor(initialGames: GameDefinition[] = INITIAL_GAME_DEFINITIONS) {
    for (const g of initialGames) {
      this.games.set(g.id, g);
      if (g.slug && g.slug !== g.id) {
        this.games.set(g.slug, g);
      }
    }
  }

  getAllGames(): GameDefinition[] {
    const unique = new Map<string, GameDefinition>();
    for (const g of this.games.values()) {
      unique.set(g.id, g);
    }
    return Array.from(unique.values());
  }

  getActiveGames(): GameDefinition[] {
    return this.getAllGames().filter((g) => g.isActive);
  }

  getGamesByLanguage(lang: LanguageCode): GameDefinition[] {
    return this.getActiveGames().filter((g) => g.supportedLanguages.includes(lang));
  }

  getGamesByCategory(category: GameCategory): GameDefinition[] {
    return this.getActiveGames().filter((g) => g.category === category);
  }

  getGameById(idOrSlug: string): GameDefinition | null {
    return this.games.get(idOrSlug) || null;
  }

  getWave1Games(): GameDefinition[] {
    return this.getActiveGames().filter((g) => g.releaseWave === 1);
  }

  registerGame(game: GameDefinition): void {
    this.games.set(game.id, game);
    if (game.slug) {
      this.games.set(game.slug, game);
    }
  }

  setGameStatus(id: string, isActive: boolean): boolean {
    const game = this.games.get(id);
    if (!game) return false;
    game.isActive = isActive;
    return true;
  }
}

export const gameRegistry = new GameRegistry();

