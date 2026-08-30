import type { GameDefinition } from "@/src/games/types";

export type RouletteMode = "random" | "favorites" | "daily";

export function buildRealmPool(
  games: GameDefinition[],
  options: { favorites: string[]; excluded: string[]; lastRealm?: string; allowRepeats: boolean; mode: RouletteMode },
) {
  let pool = games.filter((game) => game.status === "playable" && !options.excluded.includes(game.slug));
  if (options.mode === "favorites") pool = pool.filter((game) => options.favorites.includes(game.slug));
  if (!pool.length) pool = games.filter((game) => game.status === "playable");
  if (options.mode !== "daily" && !options.allowRepeats && pool.length > 1) pool = pool.filter((game) => game.slug !== options.lastRealm);
  return pool;
}

export function shuffleBag<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const bag = [...items];
  for (let index = bag.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [bag[index], bag[swap]] = [bag[swap], bag[index]];
  }
  return bag;
}

export function dailyRealm<T>(items: readonly T[], date = new Date()): T {
  if (!items.length) throw new Error("Daily Realm requires at least one eligible Realm.");
  const seed = Number(`${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(2, "0")}`);
  const mixed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b) >>> 0;
  return items[mixed % items.length];
}
