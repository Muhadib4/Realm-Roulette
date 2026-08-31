"use client";

import { FastForward, History, RefreshCw, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { playableGames } from "@/src/games/registry";
import type { GameDefinition } from "@/src/games/types";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { emitGameFeedback } from "@/src/systems/effects/game-feedback";
import { buildRealmPool, dailyRealm, shuffleBag, type RouletteMode } from "@/src/systems/roulette/selector";
import { useRealmStore } from "@/src/stores/use-realm-store";

type SpinPhase = "initializing" | "high-speed" | "decelerating" | "near-miss" | "locked";

interface RouletteScreenProps {
  mode: RouletteMode;
  onSelect: (game: GameDefinition) => void;
  onBack: () => void;
}

export function RouletteScreen({ mode, onSelect, onBack }: RouletteScreenProps) {
  const settings = useRealmStore((state) => state.settings);
  const favorites = useRealmStore((state) => state.favorites);
  const excluded = useRealmStore((state) => state.excluded);
  const lastRealm = useRealmStore((state) => state.lastRealm);
  const spinHistory = useRealmStore((state) => state.stats.spinHistory);
  const recordSpin = useRealmStore((state) => state.recordSpin);
  const [visible, setVisible] = useState(playableGames[0]);
  const [phase, setPhase] = useState<SpinPhase>("initializing");
  const [spinNonce, setSpinNonce] = useState(0);
  const [progress, setProgress] = useState(0);
  const finished = useRef(false);
  const targetRef = useRef(playableGames[0]);
  const reelRef = useRef<GameDefinition[]>([]);

  const pool = useMemo(() => buildRealmPool(playableGames, {
    favorites, excluded, lastRealm, allowRepeats: settings.allowRepeats, mode,
  }), [excluded, favorites, lastRealm, mode, settings.allowRepeats]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const target = targetRef.current;
    setVisible(target);
    setProgress(100);
    setPhase("locked");
    recordSpin(target.slug);
    audioEngine.play("realmLock", settings);
    emitGameFeedback({ kind: "success", label: "REALM LOCK", intensity: 1 });
    window.setTimeout(() => onSelect(target), settings.reducedMotion ? 300 : 1350);
  }, [onSelect, recordSpin, settings]);

  useEffect(() => {
    finished.current = false;
    const bag = shuffleBag(pool);
    targetRef.current = mode === "daily" ? dailyRealm(pool) : bag[0];
    const target = targetRef.current;
    const filler = shuffleBag(pool.filter((game) => game.slug !== target.slug));
    reelRef.current = [...bag.slice(0, Math.max(2, Math.min(bag.length, 6))), ...filler.slice(0, 5), target];
    const total = settings.reducedMotion ? 720 : settings.rouletteStyle === "Minimal" ? 1300 : settings.rouletteDuration;
    const started = performance.now();
    let timeout = 0;

    const cycle = () => {
      if (finished.current) return;
      const elapsed = performance.now() - started;
      const ratio = Math.min(1, elapsed / total);
      setProgress(Math.round(ratio * 100));
      if (ratio < .12) setPhase("initializing");
      else if (ratio < .58) setPhase("high-speed");
      else if (ratio < .84) setPhase("decelerating");
      else setPhase("near-miss");
      if (ratio >= 1) { finish(); return; }
      const reel = reelRef.current.length ? reelRef.current : [targetRef.current];
      const reelIndex = Math.min(reel.length - 1, Math.floor(ratio * reel.length));
      setVisible(reel[reelIndex] ?? targetRef.current);
      audioEngine.play(ratio > .64 ? "heavyTick" : "tick", settings, (ratio - .5) * -.06);
      const delay = settings.reducedMotion ? 145 : 52 + Math.pow(ratio, 3) * 360;
      timeout = window.setTimeout(cycle, delay);
    };
    timeout = window.setTimeout(cycle, settings.reducedMotion ? 120 : 260);
    return () => window.clearTimeout(timeout);
  }, [finish, mode, pool, settings, spinNonce]);

  const reroll = () => {
    if (mode === "daily") return;
    finished.current = false;
    setPhase("initializing");
    setProgress(0);
    setSpinNonce((value) => value + 1);
  };

  return (
    <section className={"roulette-screen roulette-" + phase + " style-" + settings.rouletteStyle.toLowerCase()}>
      <button className="back-button" onClick={onBack}>← ABORT SPIN</button>
      <div className="roulette-header">
        <p>{mode === "daily" ? "DAILY PROTOCOL // UTC SEED LOCKED" : mode === "favorites" ? "FAVORITE SIGNAL POOL" : "RANDOM GAME PROTOCOL 2.0"}</p>
        <h1>{phase === "locked" ? "REALM LOCKED" : phase === "initializing" ? "SYNCHRONIZING POOL" : phase === "near-miss" ? "SIGNAL CONVERGING" : "SEARCHING THE MULTIVERSE"}</h1>
        <div className="protocol-status"><span>POOL <b>{pool.length}</b></span><span>SEED <b>{mode === "daily" ? "DAILY" : "ENTROPY"}</b></span><span>REPEAT GUARD <b>{settings.allowRepeats ? "OFF" : "ON"}</b></span></div>
      </div>
      <div className="roulette-window" aria-live="polite">
        <div className="roulette-speed-lines" aria-hidden="true" /><div className="roulette-particle-field" aria-hidden="true" />
        <div className="roulette-line" />
        <motion.div key={visible.slug} className="roulette-card" initial={{ x: phase === "near-miss" ? 130 : 260, opacity: .15, filter: "blur(9px)" }} animate={{ x: 0, opacity: 1, filter: "blur(0px)" }} transition={{ duration: phase === "decelerating" || phase === "near-miss" ? .24 : .07 }} style={{ "--realm-accent": visible.accent } as React.CSSProperties}>
          <span>{String(playableGames.indexOf(visible) + 1).padStart(2, "0")} / {String(playableGames.length).padStart(2, "0")}</span>
          <Sparkles size={42} />
          <h2>{visible.realm}</h2>
          <p>{visible.miniGame}</p>
          <small>{visible.mechanic}</small>
          {phase === "locked" && <div className="lock-meta"><b>{visible.genre}</b><b>{visible.difficulty}</b><b>{visible.controls[0]}</b></div>}
        </motion.div>
      </div>
      <div className="spin-progress"><i style={{ width: progress + "%" }} /></div>
      <div className="roulette-actions">
        <button onClick={finish} disabled={phase === "locked"}><FastForward /> SKIP</button>
        <button onClick={reroll} disabled={mode === "daily" || phase !== "locked"}><RefreshCw /> REROLL</button>
      </div>
      <div className="roulette-history"><History /> LAST SIGNALS {spinHistory.length ? spinHistory.map((slug) => playableGames.find((game) => game.slug === slug)?.realm).filter(Boolean).join(" · ") : "NONE"}</div>
    </section>
  );
}
