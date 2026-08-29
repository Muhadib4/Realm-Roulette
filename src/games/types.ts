import type { ComponentType } from "react";

export type GameStatus = "playable" | "planned";
export type GameGenre = "Fantasy" | "Racing" | "Survival" | "Pixel" | "Action" | "Relaxing";

export interface GameResult {
  score: number;
  won: boolean;
  detail: string;
}

export interface MiniGameProps {
  duration: number;
  paused: boolean;
  onFinish: (result: GameResult) => void;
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
  component?: ComponentType<MiniGameProps>;
}
