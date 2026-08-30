"use client";

import { Anchor, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Fish, PackageOpen, Waves } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";
import type { MiniGameProps } from "../types";

type Catch = { name: string; rarity: "COMMON" | "UNCOMMON" | "RARE" | "VEILED"; value: number };
const catches: Catch[] = [
  { name: "Brine Sprat", rarity: "COMMON", value: 120 },
  { name: "Moonfin", rarity: "UNCOMMON", value: 210 },
  { name: "Glass Eel", rarity: "RARE", value: 360 },
  { name: "Veiled Carp", rarity: "VEILED", value: 520 },
];
const windowByDifficulty = { Story: 14, Normal: 10, Hard: 7, Nightmare: 5 };

export function DredgeGame({ duration, paused, difficulty, onFinish, onFeedback }: MiniGameProps) {
  const settings = useRealmStore((state) => state.settings);
  const [boat, setBoat] = useState({ x: 48, y: 58 });
  const [spot, setSpot] = useState({ x: 26, y: 32 });
  const [mode, setMode] = useState<"sail" | "fish">("sail");
  const [marker, setMarker] = useState(0);
  const [target, setTarget] = useState(48);
  const [cargo, setCargo] = useState<Catch[]>([]);
  const [pending, setPending] = useState<Catch>();
  const [fuel, setFuel] = useState(100);
  const [tension, setTension] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const direction = useRef(1);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const fuelRef = useRef(100);
  const cargoRef = useRef(0);
  const tensionRef = useRef(0);
  const complete = useRef(false);

  useEffect(() => { cargoRef.current = cargo.length; }, [cargo.length]);
  useEffect(() => { tensionRef.current = tension; }, [tension]);
  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, combo: streakRef.current, detail: won ? "The catch reached the lighthouse before the fog closed." : "Dawn found an empty hold beyond the safe channel.", realmStats: { cargo: cargoRef.current, fuel: fuelRef.current, tension: Math.round(tensionRef.current) } });
  }, [onFinish]);
  const expire = useCallback(() => finish(scoreRef.current >= 650), [finish]);
  const elapsed = duration - useRoundTimer(duration, paused, expire);
  const fog = Math.min(.86, (elapsed / duration) * .78 + tension / 260);
  const nearSpot = Math.hypot(boat.x - spot.x, boat.y - spot.y) < 18;

  useEffect(() => {
    if (paused || mode !== "fish") return;
    const speed = difficulty === "Nightmare" ? 4.7 : difficulty === "Hard" ? 4 : 3.2;
    const loop = window.setInterval(() => setMarker((value) => {
      let next = value + direction.current * speed;
      if (next >= 100 || next <= 0) { direction.current *= -1; next = Math.max(0, Math.min(100, next)); }
      return next;
    }), 32);
    return () => window.clearInterval(loop);
  }, [difficulty, mode, paused]);

  useEffect(() => {
    if (paused) return;
    const night = window.setInterval(() => {
      setTension((value) => Math.min(100, value + (elapsed > duration * .55 ? 2 : .8)));
      audioEngine.setRealmIntensity(Math.min(1, elapsed / duration));
    }, 900);
    return () => window.clearInterval(night);
  }, [duration, elapsed, paused]);

  const move = useCallback((dx: number, dy: number) => {
    if (paused || mode !== "sail" || fuelRef.current <= 0) return;
    setBoat((position) => ({ x: Math.max(5, Math.min(95, position.x + dx)), y: Math.max(8, Math.min(88, position.y + dy)) }));
    fuelRef.current = Math.max(0, fuelRef.current - 1); setFuel(fuelRef.current);
  }, [mode, paused]);

  const keepCatch = useCallback((fish: Catch) => {
    setCargo((items) => [...items.slice(Math.max(0, items.length - 5)), fish]);
    setPending(undefined); setMode("sail");
    setSpot({ x: 12 + Math.random() * 76, y: 18 + Math.random() * 62 });
  }, []);

  const interact = useCallback(() => {
    if (paused || pending) return;
    if (mode === "sail") {
      if (!nearSpot) { onFeedback({ kind: "minor", label: "NO FISH SIGNAL" }); return; }
      setMode("fish"); setMarker(0); setTarget(18 + Math.random() * 64);
      audioEngine.play("splash", settings);
      return;
    }
    const windowSize = windowByDifficulty[difficulty];
    if (Math.abs(marker - target) <= windowSize) {
      const roll = Math.random();
      const fish = catches[roll > .94 ? 3 : roll > .78 ? 2 : roll > .48 ? 1 : 0];
      scoreRef.current += fish.value + streakRef.current * 35;
      streakRef.current += 1;
      setScore(scoreRef.current); setStreak(streakRef.current); setPending(fish);
      audioEngine.play("splash", settings, Math.random() * .05);
      onFeedback({ kind: fish.rarity === "RARE" || fish.rarity === "VEILED" ? "perfect" : "success", label: fish.rarity + " CATCH" });
      if (cargo.length < 6) keepCatch(fish);
    } else {
      streakRef.current = 0; setStreak(0);
      setTension((value) => Math.min(100, value + 9));
      onFeedback({ kind: "damage", label: "LINE SLIPPED" });
    }
  }, [cargo.length, difficulty, keepCatch, marker, mode, nearSpot, onFeedback, paused, pending, settings, target]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.code === "Space") { event.preventDefault(); interact(); }
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") move(-5, 0);
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") move(5, 0);
      if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") move(0, -5);
      if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") move(0, 5);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [interact, move]);

  return (
    <div className="mini-game dredge-game dredge-2" style={{ "--fog": fog } as React.CSSProperties}>
      <div className="game-metrics"><span>HOLD {cargo.length}/6 · {score}</span><strong>{Math.max(0, duration - elapsed)}s TO DAWN</strong><span>FUEL {fuel}% · TENSION {Math.round(tension)}%</span></div>
      <div className="ocean-field">
        <div className="lighthouse"><i /><span>LIGHTHOUSE</span></div>
        <div className="fishing-spot" style={{ left: spot.x + "%", top: spot.y + "%" }}><Waves /><span>FISH SIGNAL</span></div>
        <div className="player-boat" style={{ left: boat.x + "%", top: boat.y + "%" }}><Anchor /><i /></div>
        <div className="ocean-lines" />
      </div>
      {mode === "fish" && <div className="fishing-console"><span>DEPTH SIGNAL // HOLD STEADY</span><div className="fishing-meter"><div className="catch-zone" style={{ left: target + "%", width: windowByDifficulty[difficulty] * 2 + "%" }} /><div className="sonar-marker" style={{ left: marker + "%" }} /></div></div>}
      <div className="cargo-strip">{Array.from({ length: 6 }, (_, index) => <div key={index} className={cargo[index] ? "filled " + cargo[index].rarity.toLowerCase() : ""}>{cargo[index] ? <><Fish /><span>{cargo[index].name}</span></> : <PackageOpen />}</div>)}</div>
      <div className="dredge-controls"><div><button onClick={() => move(0, -5)}><ChevronUp /></button><button onClick={() => move(-5, 0)}><ChevronLeft /></button><button onClick={() => move(0, 5)}><ChevronDown /></button><button onClick={() => move(5, 0)}><ChevronRight /></button></div><button className="cast-button" onClick={interact}><Fish /> {mode === "fish" ? "HOOK" : nearSpot ? "FISH" : "SEARCH"} <kbd>SPACE</kbd></button><span>STREAK x{streak}</span></div>
      {pending && cargo.length >= 6 && <div className="catch-choice"><h2>{pending.name}</h2><p>{pending.rarity} · {pending.value} VALUE</p><button onClick={() => keepCatch(pending)}>KEEP · REPLACE OLDEST</button><button onClick={() => { setPending(undefined); setMode("sail"); }}>DISCARD</button></div>}
      <div className="fog-layer" aria-hidden="true" />
    </div>
  );
}
