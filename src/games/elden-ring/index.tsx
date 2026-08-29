"use client";

import { ChevronLeft, ChevronRight, Shield } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import type { MiniGameProps } from "../types";

export function EldenRingGame({ duration, paused, onFinish }: MiniGameProps) {
  const [lane, setLane] = useState(1);
  const [attackLane, setAttackLane] = useState<number | null>(null);
  const [health, setHealth] = useState(3);
  const [score, setScore] = useState(0);
  const laneRef = useRef(lane);
  const scoreRef = useRef(score);
  const healthRef = useRef(health);
  const complete = useRef(false);
  useEffect(() => { laneRef.current = lane; }, [lane]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { healthRef.current = health; }, [health]);

  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, detail: won ? "The ash storm passed." : "The strike found you." });
  }, [onFinish]);
  const expire = useCallback(() => finish(healthRef.current > 0), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);

  const move = useCallback((direction: -1 | 1) => setLane((value) => Math.max(0, Math.min(2, value + direction))), []);

  useEffect(() => {
    if (paused) return;
    const loop = window.setInterval(() => {
      const danger = Math.floor(Math.random() * 3);
      setAttackLane(danger);
      window.setTimeout(() => {
        if (complete.current) return;
        if (laneRef.current === danger) {
          setHealth((value) => {
            const next = value - 1;
            healthRef.current = next;
            if (next <= 0) queueMicrotask(() => finish(false));
            return next;
          });
        } else {
          setScore((value) => value + 140);
        }
        setAttackLane(null);
      }, 680);
    }, 1250);
    return () => window.clearInterval(loop);
  }, [finish, paused]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (paused) return;
      if (["ArrowLeft", "a", "A"].includes(event.key)) move(-1);
      if (["ArrowRight", "d", "D"].includes(event.key)) move(1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [move, paused]);

  return (
    <div className="mini-game elden-game">
      <div className="game-metrics"><span>VIGOR {"◆".repeat(Math.max(0, health))}</span><strong>{timeLeft}s</strong><span>{score.toLocaleString()} RUNES</span></div>
      <div className="boss-sigil"><Shield size={52} /><span>THE ASHEN WATCHER</span></div>
      <div className="lane-field">
        {[0, 1, 2].map((index) => <div key={index} className={`battle-lane ${attackLane === index ? "telegraph" : ""}`}>{attackLane === index && <span>STRIKE</span>}</div>)}
        <div className="player-rune" style={{ left: `${16.66 + lane * 33.33}%` }}><Shield size={24} /></div>
      </div>
      <div className="touch-controls"><button onClick={() => move(-1)} aria-label="Dodge left"><ChevronLeft /></button><span>DODGE THE TELEGRAPH</span><button onClick={() => move(1)} aria-label="Dodge right"><ChevronRight /></button></div>
    </div>
  );
}
