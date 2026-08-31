import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const registry = await readFile(new URL("../src/games/registry.ts", import.meta.url), "utf8");
const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

test("registers twenty playable Realms", () => {
  assert.equal((registry.match(/slug: "/g) ?? []).length, 20);
  assert.equal((registry.match(/status: "playable"/g) ?? []).length, 20);
  assert.equal((registry.match(/component: ExpansionGame/g) ?? []).length, 15);
  assert.match(registry, /component: EldenRingGame/);
  assert.match(registry, /component: NfsHeatGame/);
  assert.match(registry, /component: DredgeGame/);
  assert.match(registry, /component: StardewGame/);
  assert.match(registry, /component: TerrariaGame/);
});

test("exposes the Realm module generator", () => {
  assert.equal(packageJson.scripts["game:create"], "node scripts/create-game.mjs");
});
