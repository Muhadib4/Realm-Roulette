import { DredgeGame } from "./dredge";
import { EldenRingGame } from "./elden-ring";
import { NfsHeatGame } from "./nfs-heat";
import { StardewGame } from "./stardew-valley";
import { TerrariaGame } from "./terraria";
import type { GameDefinition } from "./types";

export const gameRegistry: GameDefinition[] = [
  { slug: "elden-ring", realm: "Elden Ring", miniGame: "Dodge the Boss", genre: "Fantasy", mechanic: "Dodge telegraphed attacks", tutorial: "Move between three lanes. Leave the marked lane before the strike lands.", status: "playable", accent: "#d7b66d", component: EldenRingGame },
  { slug: "nfs-heat", realm: "Need for Speed Heat", miniGame: "Night Pursuit", genre: "Racing", mechanic: "Survive a neon pursuit", tutorial: "Switch lanes, avoid roadblocks, and build your HEAT multiplier.", status: "playable", accent: "#ff4bd2", component: NfsHeatGame },
  { slug: "dredge", realm: "DREDGE", miniGame: "Night Fishing", genre: "Survival", mechanic: "Land catches through the fog", tutorial: "Cast when the moving signal crosses the safe catch zone.", status: "playable", accent: "#77c8c0", component: DredgeGame },
  { slug: "stardew-valley", realm: "Stardew Valley", miniGame: "Harvest Rush", genre: "Relaxing", mechanic: "Plant, water, and harvest", tutorial: "Tap each plot to plant, water, grow, and harvest before sundown.", status: "playable", accent: "#ffd36e", component: StardewGame },
  { slug: "terraria", realm: "Terraria", miniGame: "Slime Survival", genre: "Pixel", mechanic: "Defend four directions", tutorial: "Strike in the direction of the incoming slime before it reaches you.", status: "playable", accent: "#7eff8a", component: TerrariaGame },
  { slug: "genshin-impact", realm: "Genshin Impact", miniGame: "Element Reaction Rush", genre: "Fantasy", mechanic: "Combine elemental reactions", tutorial: "Match compatible elements to build reactions.", status: "planned", accent: "#8de9ff" },
  { slug: "elden-ring-nightreign", realm: "Elden Ring Nightreign", miniGame: "Night Survival", genre: "Survival", mechanic: "Stay inside the shrinking zone", tutorial: "Move with the safe zone and outlast the night.", status: "planned", accent: "#8e7cff" },
  { slug: "zenless-zone-zero", realm: "Zenless Zone Zero", miniGame: "Perfect Dodge Rhythm", genre: "Action", mechanic: "Time perfect dodges", tutorial: "Press the shown key on the impact beat.", status: "planned", accent: "#d8ff45" },
  { slug: "ark", realm: "ARK: Survival Evolved", miniGame: "Survival Gathering", genre: "Survival", mechanic: "Gather while avoiding danger", tutorial: "Collect resources and evade roaming threats.", status: "planned", accent: "#5fe3be" },
  { slug: "thronefall", realm: "Thronefall", miniGame: "Micro Tower Defense", genre: "Action", mechanic: "Defend a tiny kingdom", tutorial: "Place towers and protect the castle.", status: "planned", accent: "#f8c45e" },
  { slug: "kingdom-two-crowns", realm: "Kingdom Two Crowns", miniGame: "Protect the Crown", genre: "Pixel", mechanic: "Build before nightfall", tutorial: "Collect coins and reinforce your walls.", status: "planned", accent: "#f6a25d" },
  { slug: "nfs-unbound", realm: "Need for Speed Unbound", miniGame: "Stylized Drift", genre: "Racing", mechanic: "Chain corners for style", tutorial: "Hold the drift through corners to keep the multiplier.", status: "planned", accent: "#b6ff41" },
  { slug: "expedition-33", realm: "Clair Obscur: Expedition 33", miniGame: "Timed Parry", genre: "Fantasy", mechanic: "Parry on the painted beat", tutorial: "Press at the instant the timing ring closes.", status: "planned", accent: "#e8b99b" },
  { slug: "ac-mirage", realm: "Assassin's Creed Mirage", miniGame: "Stealth Timing", genre: "Action", mechanic: "Cross unseen", tutorial: "Move between cover while the patrol turns away.", status: "planned", accent: "#dfb76f" },
  { slug: "ac-origins", realm: "Assassin's Creed Origins", miniGame: "Archery Challenge", genre: "Action", mechanic: "Read distance and release", tutorial: "Hold, aim, and release on distant targets.", status: "planned", accent: "#e8a94f" },
  { slug: "ac-odyssey", realm: "Assassin's Creed Odyssey", miniGame: "Naval Dodge", genre: "Action", mechanic: "Thread the Aegean", tutorial: "Steer your ship through incoming fire.", status: "planned", accent: "#57c8e9" },
  { slug: "ac-valhalla", realm: "Assassin's Creed Valhalla", miniGame: "Raid Timing", genre: "Action", mechanic: "Attack or block on cue", tutorial: "Read each direction and choose the right response.", status: "planned", accent: "#85d8df" },
  { slug: "ac-black-flag", realm: "Assassin's Creed IV: Black Flag", miniGame: "Cannon Battle", genre: "Action", mechanic: "Fire on the broadside", tutorial: "Line up the enemy and time each cannon volley.", status: "planned", accent: "#d5b16f" },
  { slug: "hollow-knight", realm: "Hollow Knight", miniGame: "Precision Jump", genre: "Action", mechanic: "Cross a compact platform room", tutorial: "Jump between platforms and avoid hazards.", status: "planned", accent: "#cbe5f2" },
  { slug: "silksong", realm: "Hollow Knight: Silksong", miniGame: "Silk Ascension", genre: "Action", mechanic: "Dash and grapple upward", tutorial: "Chain dashes and grapples to reach the summit.", status: "planned", accent: "#e85661" },
];

export const playableGames = gameRegistry.filter((game) => game.status === "playable");
export const getGame = (slug: string) => gameRegistry.find((game) => game.slug === slug);
