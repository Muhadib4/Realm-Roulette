"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Difficulty, GameRank, GameResult } from "@/src/games/types";
import { bestRank } from "@/src/systems/scoring/rank";

export interface RealmSettings {
  master: number;
  music: number;
  sfx: number;
  ambience: number;
  ui: number;
  screenShake: "Off" | "Low" | "Medium" | "High";
  bloom: boolean;
  vignette: boolean;
  particles: boolean;
  weather: boolean;
  reducedMotion: boolean;
  disableFlashes: boolean;
  highContrast: boolean;
  largeUi: boolean;
  visualAudioCues: boolean;
  hapticFeedback: boolean;
  allowRepeats: boolean;
  favoritesOnly: boolean;
  skipGameIntros: boolean;
  pauseOnFocusLoss: boolean;
  muteOnFocusLoss: boolean;
  dynamicMusic: boolean;
  rouletteDuration: number;
  rouletteStyle: "Standard" | "Wheel" | "Chaos" | "Minimal";
  gameTimer: number;
  difficulty: Difficulty;
  quality: "Low" | "Medium" | "High" | "Ultra";
}

export interface RunRecord {
  slug: string;
  score: number;
  won: boolean;
  rank: GameRank;
  duration: number;
  combo: number;
  detail: string;
  at: number;
}

export interface RealmStats {
  totalGames: number;
  wins: number;
  totalScore: number;
  totalPlaytime: number;
  longestCombo: number;
  bestScores: Record<string, number>;
  bestRanks: Record<string, GameRank>;
  playCounts: Record<string, number>;
  mastery: Record<string, number>;
  playedRealms: string[];
  recentGames: RunRecord[];
  spinHistory: string[];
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
  recordSpin: (slug: string) => void;
  recordGame: (slug: string, result: GameResult) => void;
  resetProgress: () => void;
}

export const defaultSettings: RealmSettings = {
  master: 72, music: 48, sfx: 78, ambience: 55, ui: 64,
  screenShake: "Medium", bloom: true, vignette: true, particles: true, weather: true,
  reducedMotion: false, disableFlashes: false, highContrast: false, largeUi: false,
  visualAudioCues: false, hapticFeedback: true, allowRepeats: false, favoritesOnly: false,
  skipGameIntros: false, pauseOnFocusLoss: true, muteOnFocusLoss: true, dynamicMusic: true,
  rouletteDuration: 3000, rouletteStyle: "Standard", gameTimer: 35, difficulty: "Normal", quality: "High",
};

const freshStats = (): RealmStats => ({
  totalGames: 0, wins: 0, totalScore: 0, totalPlaytime: 0, longestCombo: 0,
  bestScores: {}, bestRanks: {}, playCounts: {}, mastery: {}, playedRealms: [], recentGames: [], spinHistory: [],
});

export const useRealmStore = create<RealmStore>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      stats: freshStats(),
      favorites: [],
      excluded: [],
      updateSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      toggleFavorite: (slug) => set((state) => ({ favorites: state.favorites.includes(slug) ? state.favorites.filter((item) => item !== slug) : [...state.favorites, slug] })),
      toggleExcluded: (slug) => set((state) => ({ excluded: state.excluded.includes(slug) ? state.excluded.filter((item) => item !== slug) : [...state.excluded, slug] })),
      recordSpin: (slug) => set((state) => ({
        lastRealm: slug,
        stats: { ...state.stats, spinHistory: [slug, ...state.stats.spinHistory.filter((item) => item !== slug)].slice(0, 5) },
      })),
      recordGame: (slug, result) => set((state) => {
        const rank = result.rank ?? "D";
        const duration = Math.max(0, Math.round(result.duration ?? 0));
        const combo = Math.max(0, result.combo ?? 0);
        return {
          lastRealm: slug,
          stats: {
            ...state.stats,
            totalGames: state.stats.totalGames + 1,
            wins: state.stats.wins + (result.won ? 1 : 0),
            totalScore: state.stats.totalScore + result.score,
            totalPlaytime: state.stats.totalPlaytime + duration,
            longestCombo: Math.max(state.stats.longestCombo, combo),
            bestScores: { ...state.stats.bestScores, [slug]: Math.max(state.stats.bestScores[slug] ?? 0, result.score) },
            bestRanks: { ...state.stats.bestRanks, [slug]: bestRank(state.stats.bestRanks[slug], rank) },
            playCounts: { ...state.stats.playCounts, [slug]: (state.stats.playCounts[slug] ?? 0) + 1 },
            mastery: { ...state.stats.mastery, [slug]: (state.stats.mastery[slug] ?? 0) + Math.max(10, Math.floor(result.score / 20)) },
            playedRealms: state.stats.playedRealms.includes(slug) ? state.stats.playedRealms : [...state.stats.playedRealms, slug],
            recentGames: [{ slug, score: result.score, won: result.won, rank, duration, combo, detail: result.detail, at: Date.now() }, ...state.stats.recentGames].slice(0, 12),
          },
        };
      }),
      resetProgress: () => set({ stats: freshStats(), favorites: [], excluded: [], lastRealm: undefined }),
    }),
    {
      name: "realm-roulette-profile-v1",
      version: 2,
      migrate: (persisted) => {
        const legacy = persisted as Partial<RealmStore>;
        const legacySettings = legacy.settings as (Partial<RealmSettings> & { screenShake?: RealmSettings["screenShake"] | boolean }) | undefined;
        const oldStats = legacy.stats as Partial<RealmStats> | undefined;
        return {
          ...legacy,
          settings: {
            ...defaultSettings,
            ...legacySettings,
            screenShake: typeof legacySettings?.screenShake === "boolean" ? (legacySettings.screenShake ? "Medium" : "Off") : legacySettings?.screenShake ?? "Medium",
          },
          stats: { ...freshStats(), ...oldStats },
        } as RealmStore;
      },
    },
  ),
);
