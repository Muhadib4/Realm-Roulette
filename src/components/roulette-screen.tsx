"use client";

import { FastForward, RefreshCw, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { playableGames } from "@/src/games/registry";
import type { GameDefinition } from "@/src/games/types";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";

interface RouletteScreenProps { onSelect: (game: GameDefinition) => void; onBack: () => void; }

export function RouletteScreen({ onSelect, onBack }: RouletteScreenProps) {
  const settings = useRealmStore((state) => state.settings);
  const favorites = useRealmStore((state) => state.favorites);
  const excluded = useRealmStore((state) => state.excluded);
  const lastRealm = useRealmStore((state) => state.lastRealm);
  const [visible, setVisible] = useState(playableGames[0]);
  const [phase, setPhase] = useState<"spinning" | "locked">("spinning");
  const [spinNonce, setSpinNonce] = useState(0);
  const finished = useRef(false);
  const targetRef = useRef(playableGames[0]);

  const pool = useMemo(() => {
    let candidates = playableGames.filter((game) => !excluded.includes(game.slug));
    if (settings.favoritesOnly && favorites.length) candidates = candidates.filter((game) => favorites.includes(game.slug));
    if (!candidates.length) candidates = playableGames;
    if (!settings.allowRepeats && candidates.length > 1) candidates = candidates.filter((game) => game.slug !== lastRealm);
    return candidates.length ? candidates : playableGames;
  }, [excluded, favorites, lastRealm, settings.allowRepeats, settings.favoritesOnly]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const target = targetRef.current;
    setVisible(target);
    setPhase("locked");
    audioEngine.play("success", settings);
    window.setTimeout(() => onSelect(target), settings.reducedMotion ? 250 : 1050);
  }, [onSelect, settings]);

  useEffect(() => {
    targetRef.current = pool[Math.floor(Math.random() * pool.length)];
    const tick = window.setInterval(() => {
      setVisible(playableGames[Math.floor(Math.random() * playableGames.length)]);
      audioEngine.play("tick", settings);
    }, settings.reducedMotion ? 160 : 82);
    const stop = window.setTimeout(finish, settings.reducedMotion ? 700 : settings.rouletteDuration);
    return () => { window.clearInterval(tick); window.clearTimeout(stop); };
  }, [finish, pool, settings, spinNonce]);

  const reroll = () => {
    finished.current = false;
    setPhase("spinning");
    setSpinNonce((value) => value + 1);
  };

  return (
    <section className={`roulette-screen ${phase}`}>
      <button className="back-button" onClick={onBack}>← ABORT SPIN</button>
      <div className="roulette-header"><p>RANDOM GAME PROTOCOL</p><h1>{phase === "locked" ? "REALM LOCKED" : "SEARCHING THE MULTIVERSE"}</h1></div>
      <div className="roulette-window">
        <div className="roulette-line" />
        <motion.div key={visible.slug} className="roulette-card" initial={{ y: 54, opacity: 0, filter: "blur(8px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} style={{ "--realm-accent": visible.accent } as React.CSSProperties}>
          <span>{String(playableGames.indexOf(visible) + 1).padStart(2, "0")} / {String(playableGames.length).padStart(2, "0")}</span>
          <Sparkles size={42} />
          <h2>{visible.realm}</h2>
          <p>{visible.miniGame}</p>
          <small>{visible.mechanic}</small>
        </motion.div>
      </div>
      <div className="roulette-actions"><button onClick={finish}><FastForward /> SKIP</button><button onClick={reroll}><RefreshCw /> REROLL</button></div>
      <p className="roulette-pool">POOL: {pool.length} PLAYABLE REALMS · REPEAT GUARD {settings.allowRepeats ? "OFF" : "ON"}</p>
    </section>
  );
}
