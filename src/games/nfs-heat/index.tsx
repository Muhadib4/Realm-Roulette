"use client";

import { Car, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Gauge, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";
import type { MiniGameProps } from "../types";

type Obstacle = { lane: number; type: "TRAFFIC" | "ROADBLOCK" | "INTERCEPTOR"; id: number };
const difficultyPressure = { Story: .78, Normal: 1, Hard: 1.18, Nightmare: 1.34 };

export function NfsHeatGame({ duration, paused, difficulty, onFinish, onFeedback }: MiniGameProps) {
  const settings = useRealmStore((state) => state.settings);
  const [lane, setLane] = useState(1);
  const [obstacle, setObstacle] = useState<Obstacle | null>(null);
  const [integrity, setIntegrity] = useState(100);
  const [speed, setSpeed] = useState(128);
  const [nitro, setNitro] = useState(100);
  const [score, setScore] = useState(0);
  const [heat, setHeat] = useState(1);
  const [combo, setCombo] = useState(1);
  const [escape, setEscape] = useState(0);
  const laneRef = useRef(lane);
  const speedRef = useRef(speed);
  const integrityRef = useRef(integrity);
  const scoreRef = useRef(score);
  const heatRef = useRef(heat);
  const comboRef = useRef(combo);
  const escapeRef = useRef(escape);
  const nitroRef = useRef(nitro);
  const complete = useRef(false);
  const timeouts = useRef<number[]>([]);

  useEffect(() => { laneRef.current = lane; }, [lane]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { integrityRef.current = integrity; }, [integrity]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { heatRef.current = heat; }, [heat]);
  useEffect(() => { comboRef.current = combo; }, [combo]);
  useEffect(() => { escapeRef.current = escape; }, [escape]);
  useEffect(() => { nitroRef.current = nitro; }, [nitro]);

  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, combo: Math.floor(comboRef.current), detail: won ? "You broke the pursuit line at full pressure." : "The night patrol boxed in your ride.", realmStats: { heat: heatRef.current, topSpeed: speedRef.current, escape: Math.round(escapeRef.current) } });
  }, [onFinish]);
  const expire = useCallback(() => finish(integrityRef.current > 0 && escapeRef.current >= 70), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);

  const move = useCallback((direction: -1 | 1) => setLane((value) => Math.max(0, Math.min(2, value + direction))), []);
  const accelerate = useCallback(() => {
    if (paused) return;
    speedRef.current = Math.min(260, speedRef.current + 18);
    setSpeed(speedRef.current);
    audioEngine.play("engine", settings, speedRef.current / 2000);
  }, [paused, settings]);
  const brake = useCallback(() => {
    speedRef.current = Math.max(72, speedRef.current - 32);
    setSpeed(speedRef.current);
  }, []);
  const triggerNitro = useCallback(() => {
    if (paused || nitroRef.current < 22) return;
    nitroRef.current -= 22; setNitro(nitroRef.current);
    speedRef.current = Math.min(300, speedRef.current + 52); setSpeed(speedRef.current);
    scoreRef.current += 120; setScore(scoreRef.current);
    audioEngine.play("nitro", settings);
    onFeedback({ kind: "major", label: "NITRO" });
  }, [onFeedback, paused, settings]);

  useEffect(() => {
    if (paused) return;
    const physics = window.setInterval(() => {
      speedRef.current = Math.max(96, speedRef.current - 2);
      nitroRef.current = Math.min(100, nitroRef.current + .9);
      escapeRef.current = Math.min(100, escapeRef.current + Math.max(0, speedRef.current - 85) / 1150);
      scoreRef.current += Math.round((speedRef.current / 28) * comboRef.current * heatRef.current);
      setSpeed(Math.round(speedRef.current)); setNitro(Math.round(nitroRef.current)); setEscape(escapeRef.current); setScore(scoreRef.current);
      audioEngine.setRealmIntensity((heatRef.current - 1) / 4);
    }, 220);
    return () => window.clearInterval(physics);
  }, [paused]);

  useEffect(() => {
    if (paused) return;
    const pressure = difficultyPressure[difficulty];
    const interval = Math.max(560, (1120 - heat * 72) / pressure);
    const loop = window.setInterval(() => {
      const next: Obstacle = {
        lane: Math.floor(Math.random() * 3),
        type: heatRef.current >= 4 && Math.random() > .55 ? "INTERCEPTOR" : Math.random() > .62 ? "ROADBLOCK" : "TRAFFIC",
        id: Date.now(),
      };
      setObstacle(next);
      const travel = Math.max(430, (980 - speedRef.current * 1.55) / pressure);
      const resolveTimer = window.setTimeout(() => {
        if (complete.current) return;
        const distance = Math.abs(laneRef.current - next.lane);
        if (distance === 0) {
          const damage = next.type === "TRAFFIC" ? 18 : next.type === "ROADBLOCK" ? 30 : 24;
          integrityRef.current = Math.max(0, integrityRef.current - damage);
          heatRef.current = Math.max(1, heatRef.current - 1);
          comboRef.current = 1;
          speedRef.current = Math.max(72, speedRef.current - 58);
          setIntegrity(integrityRef.current); setHeat(heatRef.current); setCombo(comboRef.current); setSpeed(speedRef.current);
          audioEngine.play("hit", settings);
          onFeedback({ kind: "damage", label: "COLLISION" });
          if (integrityRef.current <= 0) queueMicrotask(() => finish(false));
        } else {
          const nearMiss = distance === 1 && speedRef.current >= 165;
          comboRef.current = Math.min(8, comboRef.current + (nearMiss ? .65 : .22));
          heatRef.current = Math.min(5, heatRef.current + (nearMiss ? 1 : .35));
          scoreRef.current += nearMiss ? 460 * Math.floor(comboRef.current) : 130;
          setCombo(comboRef.current); setHeat(Math.floor(heatRef.current)); setScore(scoreRef.current);
          if (nearMiss) onFeedback({ kind: "perfect", label: "NEAR MISS x" + comboRef.current.toFixed(1) });
        }
        setObstacle(null);
      }, travel);
      timeouts.current.push(resolveTimer);
    }, interval);
    return () => window.clearInterval(loop);
  }, [difficulty, finish, heat, onFeedback, paused, settings]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (paused) return;
      if (["ArrowLeft", "a", "A"].includes(event.key)) move(-1);
      if (["ArrowRight", "d", "D"].includes(event.key)) move(1);
      if (["ArrowUp", "w", "W"].includes(event.key)) accelerate();
      if (["ArrowDown", "s", "S"].includes(event.key)) brake();
      if (event.key === "Shift") triggerNitro();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [accelerate, brake, move, paused, triggerNitro]);

  useEffect(() => () => timeouts.current.forEach((timer) => window.clearTimeout(timer)), []);

  return (
    <div className={"mini-game heat-game heat-level-" + heat}>
      <div className="game-metrics"><span>INTEGRITY {integrity}%</span><strong>{timeLeft}s</strong><span>HEAT {"◆".repeat(heat)} · x{combo.toFixed(1)}</span></div>
      <div className="heat-hud"><div className="heat-score">{score.toLocaleString()}<small>REP</small></div><div className="speedometer"><Gauge /><strong>{speed}</strong><span>KM/H</span></div></div>
      <div className="city-skyline" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
      <div className="neon-road">
        {[0, 1, 2].map((index) => <div key={index} className={"road-lane " + (obstacle?.lane === index ? "roadblocked " : "") + (obstacle?.type?.toLowerCase() ?? "")}>{obstacle?.lane === index && <span>{obstacle.type}</span>}</div>)}
        <div className="player-car" style={{ left: 16.66 + lane * 33.33 + "%" }}><Car size={30} /><i /></div>
      </div>
      <div className="pursuit-bars"><span>ESCAPE<i style={{ width: escape + "%" }} /></span><span>NITRO<i style={{ width: nitro + "%" }} /></span></div>
      <div className="drive-controls"><button onClick={() => move(-1)}><ChevronLeft /></button><button onClick={brake}><ChevronDown /> BRAKE</button><button className="nitro-button" onClick={triggerNitro}><Zap /> NITRO</button><button onClick={accelerate}><ChevronUp /> GAS</button><button onClick={() => move(1)}><ChevronRight /></button></div>
    </div>
  );
}
