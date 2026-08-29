"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GameResult } from "@/src/games/types";

export interface RealmSettings {
  master: number;
  music: number;
  sfx: number;
  ambience: number;
  ui: number;
  screenShake: boolean;
  bloom: boolean;
  vignette: boolean;
  reducedMotion: boolean;
  disableFlashes: boolean;
  highContrast: boolean;
  largeUi: boolean;
  allowRepeats: boolean;
  favoritesOnly: boolean;
  rouletteDuration: number;
  gameTimer: number;
  quality: "Low" | "Medium" | "High" | "Ultra";
}

export interface RealmStats {
  totalGames: number;
  wins: number;
  totalScore: number;
  bestScores: Record<string, number>;
  playedRealms: string[];
  recentGames: { slug: string; score: number; won: boolean; at: number }[];
}

interface RealmStore {
  settings: RealmSettings;
  stats: RealmStats;
  favorites: string[];
  excluded: string[];
  lastRealm?: string;
  updateSettings: (patch: Partial<RealmSettings>) => void;
  toggleFavorite: (slug: string) => void;
  toggleExcluded: (slug: string) => void;
  recordGame: (slug: string, result: GameResult) => void;
  resetProgress: () => void;
}

const initialStats: RealmStats = {
  totalGames: 0,
  wins: 0,
  totalScore: 0,
  bestScores: {},
  playedRealms: [],
  recentGames: [],
};

export const useRealmStore = create<RealmStore>()(
  persist(
    (set) => ({
      settings: {
        master: 72,
        music: 48,
        sfx: 78,
        ambience: 55,
        ui: 64,
        screenShake: true,
        bloom: true,
        vignette: true,
        reducedMotion: false,
        disableFlashes: false,
        highContrast: false,
        largeUi: false,
        allowRepeats: false,
        favoritesOnly: false,
        rouletteDuration: 2800,
        gameTimer: 30,
        quality: "High",
      },
      stats: initialStats,
      favorites: [],
      excluded: [],
      updateSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      toggleFavorite: (slug) => set((state) => ({ favorites: state.favorites.includes(slug) ? state.favorites.filter((item) => item !== slug) : [...state.favorites, slug] })),
      toggleExcluded: (slug) => set((state) => ({ excluded: state.excluded.includes(slug) ? state.excluded.filter((item) => item !== slug) : [...state.excluded, slug] })),
      recordGame: (slug, result) => set((state) => ({
        lastRealm: slug,
        stats: {
          totalGames: state.stats.totalGames + 1,
          wins: state.stats.wins + (result.won ? 1 : 0),
          totalScore: state.stats.totalScore + result.score,
          bestScores: { ...state.stats.bestScores, [slug]: Math.max(state.stats.bestScores[slug] ?? 0, result.score) },
          playedRealms: state.stats.playedRealms.includes(slug) ? state.stats.playedRealms : [...state.stats.playedRealms, slug],
          recentGames: [{ slug, score: result.score, won: result.won, at: Date.now() }, ...state.stats.recentGames].slice(0, 8),
        },
      })),
      resetProgress: () => set({ stats: initialStats, favorites: [], excluded: [], lastRealm: undefined }),
    }),
    { name: "realm-roulette-profile-v1" },
  ),
);
