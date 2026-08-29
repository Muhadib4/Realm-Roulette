import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("uses project-specific metadata without starter markers", async () => {
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /Realm Roulette/);
  assert.doesNotMatch(layout, /Starter Project|codex-preview/);
});

test("provides accessibility and motion preferences", async () => {
  const store = await readFile(new URL("../src/stores/use-realm-store.ts", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(store, /reducedMotion/);
  assert.match(store, /disableFlashes/);
  assert.match(store, /highContrast/);
  assert.match(css, /prefers-reduced-motion/);
});
