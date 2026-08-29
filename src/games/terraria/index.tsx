"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Circle, Swords } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import type { MiniGameProps } from "../types";

type Direction = "up" | "right" | "down" | "left";
const directions: Direction[] = ["up", "right", "down", "left"];
const icons = { up: ArrowUp, right: ArrowRight, down: ArrowDown, left: ArrowLeft };

export function TerrariaGame({ duration, paused, onFinish }: MiniGameProps) {
  const [threat, setThreat] = useState<Direction>("up");
  const [health, setHealth] = useState(4);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(score);
  const healthRef = useRef(health);
  const complete = useRef(false);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { healthRef.current = health; }, [health]);
  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, detail: won ? "The final slime dissolved." : "The arena was overrun." });
  }, [onFinish]);
  const expire = useCallback(() => finish(healthRef.current > 0 && scoreRef.current >= 400), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);

  const strike = useCallback((direction: Direction) => {
    if (paused || complete.current) return;
    if (direction === threat) setScore((value) => value + 100);
    else setHealth((value) => {
      const next = value - 1;
      healthRef.current = next;
      if (next <= 0) queueMicrotask(() => finish(false));
      return next;
    });
    setThreat(directions[Math.floor(Math.random() * directions.length)]);
  }, [finish, paused, threat]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const map: Record<string, Direction> = { ArrowUp: "up", w: "up", W: "up", ArrowRight: "right", d: "right", D: "right", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left" };
      if (map[event.key]) strike(map[event.key]);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [strike]);

  const ThreatIcon = icons[threat];
  return (
    <div className="mini-game terraria-game">
      <div className="game-metrics"><span>LIFE {"♥".repeat(Math.max(0, health))}</span><strong>{timeLeft}s</strong><span>{score} COINS</span></div>
      <div className="pixel-arena">
        <div className={`slime-threat from-${threat}`}><Circle size={38} /><ThreatIcon size={18} /></div>
        <div className="pixel-hero"><Swords size={36} /><span>DEFEND!</span></div>
      </div>
      <div className="direction-pad">
        {directions.map((direction) => { const Icon = icons[direction]; return <button key={direction} onClick={() => strike(direction)} aria-label={`Strike ${direction}`}><Icon /></button>; })}
      </div>
    </div>
  );
}
