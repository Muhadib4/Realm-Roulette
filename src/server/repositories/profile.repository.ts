import type { GameResult } from "@/src/games/types";

export interface ProfileRepository {
  saveGameResult(profileId: string, realmSlug: string, result: GameResult): Promise<void>;
  getPersonalBest(profileId: string, realmSlug: string): Promise<number>;
}

// Authenticated persistence will implement this contract in a later phase.
