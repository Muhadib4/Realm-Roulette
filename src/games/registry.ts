import { DredgeGame } from "./dredge";
import { EldenRingGame } from "./elden-ring";
import { ExpansionGame } from "./expansion-games";
import { NfsHeatGame } from "./nfs-heat";
import { StardewGame } from "./stardew-valley";
import { TerrariaGame } from "./terraria";
import type { GameDefinition } from "./types";

type GameSeed = Pick<GameDefinition, "slug" | "realm" | "miniGame" | "genre" | "mechanic" | "tutorial" | "status" | "accent"> &
  Partial<Pick<GameDefinition, "component" | "description" | "difficulty" | "controls" | "rankThresholds" | "resultStyle" | "intro" | "audio" | "supportsTouch">>;

const rankThresholds = { D: 0, C: 300, B: 650, A: 1050, S: 1600, SS: 2250, SSS: 3200 } as const;

const gameSeeds: GameSeed[] = [
  { slug: "elden-ring", realm: "Elden Ring", miniGame: "Ashen Duel", genre: "Fantasy", mechanic: "Read patterns, dodge, parry, and punish", tutorial: "Move with A/D. SPACE dodges, J attacks, and K parries. Manage stamina and break the Watcher's second phase.", status: "playable", accent: "#d7b66d", component: EldenRingGame, description: "A compact boss duel built around delayed telegraphs, invulnerability timing, stamina, parries, critical windows, and a rage phase.", difficulty: "Hard", controls: ["A / D Move", "SPACE Dodge", "J Attack", "K Parry", "Touch"], rankThresholds: { D: 0, C: 700, B: 1300, A: 2200, S: 3400, SS: 4800, SSS: 6500 }, intro: { kicker: "ASHEN SIGNAL // BOSS AWAKENING", title: "THE ASHEN WATCHER" } },
  { slug: "nfs-heat", realm: "Need for Speed Heat", miniGame: "Night Pursuit 2.0", genre: "Racing", mechanic: "Build speed, HEAT, near-miss chains, and escape", tutorial: "Steer with A/D, accelerate with W, brake with S, and trigger nitrous with SHIFT. Near-miss traffic to build HEAT.", status: "playable", accent: "#ff4bd2", component: NfsHeatGame, description: "A pseudo-3D neon pursuit with acceleration, nitrous, traffic, interceptors, escalating police pressure, near misses, and an escape meter.", difficulty: "Medium", controls: ["A / D Steer", "W / S Speed", "SHIFT Nitro", "Touch"], rankThresholds: { D: 0, C: 1500, B: 3500, A: 6500, S: 10000, SS: 15000, SSS: 23000 }, intro: { kicker: "POLICE SCANNER // SIGNAL FOUND", title: "BREAK THE PURSUIT" } },
  { slug: "dredge", realm: "DREDGE", miniGame: "Fogbound Haul", genre: "Survival", mechanic: "Sail, search, fish, store, and survive the night", tutorial: "Navigate with WASD, find a fish signal, then press SPACE to start and hook inside its timing window. The hold carries six catches.", status: "playable", accent: "#77c8c0", component: DredgeGame, description: "A small night ocean with boat navigation, fuel pressure, fog, tension, moving fishing spots, rarity windows, and a limited cargo hold.", difficulty: "Medium", controls: ["WASD Sail", "SPACE Fish", "Touch"], rankThresholds: { D: 0, C: 350, B: 650, A: 1000, S: 1500, SS: 2200, SSS: 3200 }, intro: { kicker: "FOG HORN // NIGHT CHANNEL", title: "RETURN BEFORE DAWN" } },
  { slug: "stardew-valley", realm: "Stardew Valley", miniGame: "Perfect Harvest", genre: "Relaxing", mechanic: "Till, plant, water, grow, harvest, and sell", tutorial: "Choose a tool with 1–4, then work each plot in order. Crops grow after watering; golden harvests are worth more.", status: "playable", accent: "#ffd36e", component: StardewGame, description: "A cozy accelerated farm day with four tools, stamina, crop variety, weather, growth cycles, harvest chains, and golden crops.", difficulty: "Easy", controls: ["1–4 Tools", "Tap Plots", "Touch"], rankThresholds: { D: 0, C: 350, B: 700, A: 1100, S: 1700, SS: 2500, SSS: 3600 }, intro: { kicker: "MORNING BELL // DAY START", title: "SHIP BEFORE SUNDOWN" } },
  { slug: "terraria", realm: "Terraria", miniGame: "Pixel Arena", genre: "Pixel", mechanic: "Move, jump, strike, collect, and survive waves", tutorial: "Move with A/D, jump with SPACE, and attack with J. Collect hearts, coins, and power boosts before the crowned wave.", status: "playable", accent: "#7eff8a", component: TerrariaGame, description: "A lightweight 2D action arena with position-based combat, jumping, varied enemy waves, drops, knockback pressure, and an original crowned boss.", difficulty: "Medium", controls: ["A / D Move", "SPACE Jump", "J Attack", "Touch"], rankThresholds: { D: 0, C: 500, B: 1000, A: 1800, S: 3000, SS: 4800, SSS: 7200 }, intro: { kicker: "PIXEL SKY // WAVE INCOMING", title: "DEFEND THE CAMP" } },
  { slug: "genshin-impact", realm: "Genshin Impact", miniGame: "Element Reaction Rush", genre: "Fantasy", mechanic: "Combine elemental reactions", tutorial: "Match compatible elements to build reactions.", status: "playable", accent: "#8de9ff", component: ExpansionGame, controls: ["1–3 Elements", "Arrows", "Touch"] },
  { slug: "elden-ring-nightreign", realm: "Elden Ring Nightreign", miniGame: "Night Survival", genre: "Survival", mechanic: "Stay inside the shrinking zone", tutorial: "Move with the safe zone and outlast the night.", status: "playable", accent: "#8e7cff", component: ExpansionGame, controls: ["Arrows", "Dodge", "Touch"] },
  { slug: "zenless-zone-zero", realm: "Zenless Zone Zero", miniGame: "Perfect Dodge Rhythm", genre: "Action", mechanic: "Time perfect dodges", tutorial: "Press the shown key on the impact beat.", status: "playable", accent: "#d8ff45", component: ExpansionGame, controls: ["1–3 Beat", "Arrows", "Touch"] },
  { slug: "ark", realm: "ARK: Survival Evolved", miniGame: "Survival Gathering", genre: "Survival", mechanic: "Gather while avoiding danger", tutorial: "Collect resources and evade roaming threats.", status: "playable", accent: "#5fe3be", component: ExpansionGame, controls: ["1–3 Gather", "Arrows", "Touch"] },
  { slug: "thronefall", realm: "Thronefall", miniGame: "Micro Tower Defense", genre: "Action", mechanic: "Defend a tiny kingdom", tutorial: "Place towers and protect the castle.", status: "playable", accent: "#f8c45e", component: ExpansionGame, controls: ["1–3 Build", "Arrows", "Touch"] },
  { slug: "kingdom-two-crowns", realm: "Kingdom Two Crowns", miniGame: "Protect the Crown", genre: "Pixel", mechanic: "Build before nightfall", tutorial: "Collect coins and reinforce your walls.", status: "playable", accent: "#f6a25d", component: ExpansionGame, controls: ["1–3 Actions", "Arrows", "Touch"] },
  { slug: "nfs-unbound", realm: "Need for Speed Unbound", miniGame: "Stylized Drift", genre: "Racing", mechanic: "Chain corners for style", tutorial: "Hold the drift through corners to keep the multiplier.", status: "playable", accent: "#b6ff41", component: ExpansionGame, controls: ["1–3 Drift", "Arrows", "Touch"] },
  { slug: "expedition-33", realm: "Clair Obscur: Expedition 33", miniGame: "Timed Parry", genre: "Fantasy", mechanic: "Parry on the painted beat", tutorial: "Press at the instant the timing ring closes.", status: "playable", accent: "#e8b99b", component: ExpansionGame, controls: ["1–3 Timing", "Arrows", "Touch"] },
  { slug: "ac-mirage", realm: "Assassin's Creed Mirage", miniGame: "Stealth Timing", genre: "Action", mechanic: "Cross unseen", tutorial: "Move between cover while the patrol turns away.", status: "playable", accent: "#dfb76f", component: ExpansionGame, controls: ["1–3 Stealth", "Arrows", "Touch"] },
  { slug: "ac-origins", realm: "Assassin's Creed Origins", miniGame: "Archery Challenge", genre: "Action", mechanic: "Read distance and release", tutorial: "Hold, aim, and release on distant targets.", status: "playable", accent: "#e8a94f", component: ExpansionGame, controls: ["1–3 Aim", "Arrows", "Touch"] },
  { slug: "ac-odyssey", realm: "Assassin's Creed Odyssey", miniGame: "Naval Dodge", genre: "Action", mechanic: "Thread the Aegean", tutorial: "Steer your ship through incoming fire.", status: "playable", accent: "#57c8e9", component: ExpansionGame, controls: ["Arrows", "1–3 Actions", "Touch"] },
  { slug: "ac-valhalla", realm: "Assassin's Creed Valhalla", miniGame: "Raid Timing", genre: "Action", mechanic: "Attack or block on cue", tutorial: "Read each direction and choose the right response.", status: "playable", accent: "#85d8df", component: ExpansionGame, controls: ["1–3 Combat", "Arrows", "Touch"] },
  { slug: "ac-black-flag", realm: "Assassin's Creed IV: Black Flag", miniGame: "Cannon Battle", genre: "Action", mechanic: "Fire on the broadside", tutorial: "Line up the enemy and time each cannon volley.", status: "playable", accent: "#d5b16f", component: ExpansionGame, controls: ["1–3 Broadside", "Arrows", "Touch"] },
  { slug: "hollow-knight", realm: "Hollow Knight", miniGame: "Precision Jump", genre: "Action", mechanic: "Cross a compact platform room", tutorial: "Jump between platforms and avoid hazards.", status: "playable", accent: "#cbe5f2", component: ExpansionGame, controls: ["Arrows", "SPACE Jump", "Touch"] },
  { slug: "silksong", realm: "Hollow Knight: Silksong", miniGame: "Silk Ascension", genre: "Action", mechanic: "Dash and grapple upward", tutorial: "Chain dashes and grapples to reach the summit.", status: "playable", accent: "#e85661", component: ExpansionGame, controls: ["1–3 Silk", "Arrows", "Touch"] },
];

const palettes: Record<GameDefinition["genre"], GameDefinition["audio"]["palette"]> = {
  Fantasy: "arcane", Racing: "pursuit", Survival: "nautical", Pixel: "pixel", Action: "arcane", Relaxing: "pastoral",
};

const ambience: Record<GameDefinition["genre"], GameDefinition["audio"]["ambience"]> = {
  Fantasy: "wind", Racing: "rain", Survival: "waves", Pixel: "night", Action: "wind", Relaxing: "field",
};

const resultStyles: Record<string, GameDefinition["resultStyle"]> = {
  "elden-ring": "engraved", "nfs-heat": "race", dredge: "logbook", "stardew-valley": "shipment", terraria: "loot",
};

export const gameRegistry: GameDefinition[] = gameSeeds.map((game, index) => ({
  description: game.description ?? `${game.miniGame} transforms ${game.realm}'s identity into a compact, original arcade run.`,
  difficulty: game.difficulty ?? (index % 3 === 0 ? "Hard" : index % 3 === 1 ? "Medium" : "Easy"),
  controls: game.controls ?? ["Keyboard", "Touch"],
  rankThresholds: game.rankThresholds ?? rankThresholds,
  resultStyle: game.resultStyle ?? resultStyles[game.slug] ?? "loot",
  intro: game.intro ?? { kicker: "REALM SIGNAL ACQUIRED", title: game.miniGame },
  audio: game.audio ?? { palette: palettes[game.genre], baseFrequency: 110 + index * 13, ambience: ambience[game.genre] },
  supportsTouch: game.supportsTouch ?? true,
  ...game,
}));

export const playableGames = gameRegistry.filter((game) => game.status === "playable");
export const getGame = (slug: string) => gameRegistry.find((game) => game.slug === slug);
