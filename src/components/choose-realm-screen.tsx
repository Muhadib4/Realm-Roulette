"use client";

import { Ban, ChevronLeft, ChevronRight, Heart, Play, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { playableGames } from "@/src/games/registry";
import type { GameDefinition } from "@/src/games/types";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";

interface ChooseRealmScreenProps {
  onPlay: (game: GameDefinition) => void;
  onBack: () => void;
}

export function ChooseRealmScreen({ onPlay, onBack }: ChooseRealmScreenProps) {
  const [index, setIndex] = useState(0);
  const settings = useRealmStore((state) => state.settings);
  const favorites = useRealmStore((state) => state.favorites);
  const excluded = useRealmStore((state) => state.excluded);
  const stats = useRealmStore((state) => state.stats);
  const toggleFavorite = useRealmStore((state) => state.toggleFavorite);
  const toggleExcluded = useRealmStore((state) => state.toggleExcluded);
  const game = playableGames[index];

  const move = useCallback((direction: -1 | 1) => {
    setIndex((current) => (current + direction + playableGames.length) % playableGames.length);
    audioEngine.play("hover", settings, direction * .03);
  }, [settings]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
      if (event.key === "Enter") onPlay(game);
      if (event.key.toLowerCase() === "f") toggleFavorite(game.slug);
      if (event.key === "Escape") onBack();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [game, move, onBack, onPlay, toggleFavorite]);

  return (
    <section className={"choose-screen choose-" + game.slug} style={{ "--realm-accent": game.accent } as React.CSSProperties}>
      <div className="choose-atmosphere" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      <header className="subpage-header">
        <button className="back-button" onClick={onBack}>← PLAY MODES</button>
        <div><p>REALM INDEX // {String(index + 1).padStart(2, "0")}</p><h1>CHOOSE YOUR REALM</h1></div>
        <span>{playableGames.length} PLAYABLE</span>
      </header>
      <div className="realm-carousel">
        <button className="carousel-arrow" onClick={() => move(-1)} aria-label="Previous Realm"><ChevronLeft /></button>
        <AnimatePresence mode="wait">
          <motion.article key={game.slug} className="realm-preview" initial={{ opacity: 0, x: 35 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -35 }}>
            <div className="preview-sigil"><Sparkles /></div>
            <p>{game.genre.toUpperCase()}{" // "}{game.difficulty.toUpperCase()}</p>
            <h2>{game.realm}</h2><h3>{game.miniGame}</h3>
            <blockquote>{game.description}</blockquote>
            <div className="preview-data">
              <span>MECHANIC<strong>{game.mechanic}</strong></span>
              <span>PERSONAL BEST<strong>{stats.bestScores[game.slug]?.toLocaleString() ?? "—"}</strong></span>
              <span>BEST RANK<strong>{stats.bestRanks[game.slug] ?? "—"}</strong></span>
              <span>TIMES PLAYED<strong>{stats.playCounts[game.slug] ?? 0}</strong></span>
              <span>MASTERY<strong>LV {Math.floor((stats.mastery[game.slug] ?? 0) / 500) + 1}</strong></span>
            </div>
            <div className="preview-controls">{game.controls.map((control) => <kbd key={control}>{control}</kbd>)}</div>
            <div className="preview-actions">
              <button className="play-realm" onClick={() => onPlay(game)}><Play /> PLAY REALM</button>
              <button className={favorites.includes(game.slug) ? "active" : ""} onClick={() => toggleFavorite(game.slug)}><Heart /> {favorites.includes(game.slug) ? "FAVORITED" : "FAVORITE"}</button>
              <button className={excluded.includes(game.slug) ? "active exclude" : ""} onClick={() => toggleExcluded(game.slug)}><Ban /> {excluded.includes(game.slug) ? "EXCLUDED" : "ROULETTE"}</button>
            </div>
          </motion.article>
        </AnimatePresence>
        <button className="carousel-arrow" onClick={() => move(1)} aria-label="Next Realm"><ChevronRight /></button>
      </div>
      <div className="carousel-dots">{playableGames.map((item, itemIndex) => <button key={item.slug} className={itemIndex === index ? "active" : ""} onClick={() => setIndex(itemIndex)} aria-label={"Select " + item.realm} />)}</div>
      <footer className="choose-footer"><span><kbd>←</kbd><kbd>→</kbd> BROWSE</span><span><kbd>ENTER</kbd> PLAY</span><span><kbd>F</kbd> FAVORITE</span><span><kbd>ESC</kbd> BACK</span></footer>
    </section>
  );
}
