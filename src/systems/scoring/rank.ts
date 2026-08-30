import type { GameDefinition, GameRank } from "@/src/games/types";

export const rankOrder: GameRank[] = ["SSS", "SS", "S", "A", "B", "C", "D"];

export function calculateRank(game: GameDefinition, score: number): GameRank {
  return rankOrder.find((rank) => score >= game.rankThresholds[rank]) ?? "D";
}

export function bestRank(a: GameRank | undefined, b: GameRank): GameRank {
  if (!a) return b;
  return rankOrder.indexOf(b) < rankOrder.indexOf(a) ? b : a;
}
