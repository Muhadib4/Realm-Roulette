import assert from "node:assert/strict";
import test from "node:test";
import { buildRealmPool, dailyRealm, shuffleBag } from "../src/systems/roulette/selector.ts";
import { bestRank, calculateRank } from "../src/systems/scoring/rank.ts";

const games = [
  { slug: "ash", status: "playable" },
  { slug: "fog", status: "playable" },
  { slug: "neon", status: "playable" },
  { slug: "planned", status: "planned" },
];

test("roulette pool respects status, exclusions, favorites, and repeat guard", () => {
  const randomPool = buildRealmPool(games, { favorites: [], excluded: ["fog"], lastRealm: "ash", allowRepeats: false, mode: "random" });
  assert.deepEqual(randomPool.map((game) => game.slug), ["neon"]);
  const favoritePool = buildRealmPool(games, { favorites: ["fog"], excluded: [], lastRealm: undefined, allowRepeats: false, mode: "favorites" });
  assert.deepEqual(favoritePool.map((game) => game.slug), ["fog"]);
  assert.ok(randomPool.every((game) => game.status === "playable"));
});

test("daily selection is deterministic and shuffle bag contains each candidate once", () => {
  const date = new Date("2026-08-29T10:00:00Z");
  assert.equal(dailyRealm(["ash", "fog", "neon"], date), dailyRealm(["ash", "fog", "neon"], date));
  const bag = shuffleBag(["ash", "fog", "neon"], () => .42);
  assert.equal(new Set(bag).size, 3);
  assert.deepEqual([...bag].sort(), ["ash", "fog", "neon"]);
});

test("rank calculations use Realm thresholds and preserve the stronger rank", () => {
  const game = { rankThresholds: { D: 0, C: 100, B: 200, A: 300, S: 400, SS: 500, SSS: 600 } };
  assert.equal(calculateRank(game, 450), "S");
  assert.equal(calculateRank(game, 40), "D");
  assert.equal(bestRank("A", "SS"), "SS");
  assert.equal(bestRank("SS", "B"), "SS");
});
