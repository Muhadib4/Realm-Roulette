import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const name = process.argv.slice(2).join(" ").trim();
if (!name) {
  console.error('Usage: npm run game:create -- "New Realm"');
  process.exit(1);
}

const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
if (!slug) throw new Error("The Realm name must contain letters or numbers.");
const directory = path.join(process.cwd(), "src", "games", slug);
for (const folder of ["components", "hooks", "logic", "audio", "config", "types"]) {
  await mkdir(path.join(directory, folder), { recursive: true });
}

await writeFile(path.join(directory, "game.config.ts"), `import type { GameDefinition } from "../types";\n\nexport const gameConfig = {\n  slug: "${slug}",\n  realm: "${name}",\n  miniGame: "New Protocol",\n  genre: "Action",\n  mechanic: "Describe the core mechanic",\n  tutorial: "Explain the controls in one sentence.",\n  status: "planned",\n  accent: "#6be4ff",\n} satisfies GameDefinition;\n`);
await writeFile(path.join(directory, "index.ts"), `export { gameConfig } from "./game.config";\n`);
console.log(`Created Realm module: src/games/${slug}`);
