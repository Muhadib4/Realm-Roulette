import type { ComponentType } from "react";

export type GameStatus = "playable" | "planned";
export type GameGenre = "Fantasy" | "Racing" | "Survival" | "Pixel" | "Action" | "Relaxing";
export type Difficulty = "Story" | "Normal" | "Hard" | "Nightmare";
export type GameRank = "D" | "C" | "B" | "A" | "S" | "SS" | "SSS";
export type FeedbackKind = "minor" | "major" | "perfect" | "damage" | "success";

export interface GameFeedback {
  kind: FeedbackKind;
  label?: string;
  intensity?: number;
}

export interface GameResult {
  score: number;
  won: boolean;
  detail: string;
  combo?: number;
  duration?: number;
  rank?: GameRank;
  realmStats?: Record<string, number | string | boolean>;
}

export interface MiniGameProps {
  gameSlug?: string;
  duration: number;
  paused: boolean;
  difficulty: Difficulty;
  onFinish: (result: GameResult) => void;
  onFeedback: (feedback: GameFeedback) => void;
}

export interface RealmAudioConfig {
  palette: "arcane" | "pursuit" | "nautical" | "pastoral" | "pixel";
  baseFrequency: number;
  ambience: "wind" | "rain" | "waves" | "field" | "night";
}

export interface GameDefinition {
  slug: string;
  realm: string;
  miniGame: string;
  genre: GameGenre;
  mechanic: string;
  tutorial: string;
  status: GameStatus;
  accent: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  controls: string[];
  rankThresholds: Record<GameRank, number>;
  resultStyle: "engraved" | "race" | "logbook" | "shipment" | "loot";
  intro: { kicker: string; title: string };
  audio: RealmAudioConfig;
  supportsTouch: boolean;
  component?: ComponentType<MiniGameProps>;
}
