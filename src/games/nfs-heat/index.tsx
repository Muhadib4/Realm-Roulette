"use client";

import { Car, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import type { MiniGameProps } from "../types";

export function NfsHeatGame({ duration, paused, onFinish }: MiniGameProps) {
  const [lane, setLane] = useState(1);
  const [roadblock, setRoadblock] = useState<number | null>(null);
  const [integrity, setIntegrity] = useState(3);
  const [score, setScore] = useState(0);
  const [heat, setHeat] = useState(1);
  const laneRef = useRef(lane);
  const scoreRef = useRef(score);
  const integrityRef = useRef(integrity);
  const complete = useRef(false);
  useEffect(() => { laneRef.current = lane; }, [lane]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { integrityRef.current = integrity; }, [integrity]);

  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, detail: won ? "You broke the pursuit line." : "Your ride was boxed in." });
  }, [onFinish]);
  const expire = useCallback(() => finish(integrityRef.current > 0), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);
  const move = useCallback((direction: -1 | 1) => setLane((value) => Math.max(0, Math.min(2, value + direction))), []);

  useEffect(() => {
    if (paused) return;
    const loop = window.setInterval(() => {
      const blocked = Math.floor(Math.random() * 3);
      setRoadblock(blocked);
      window.setTimeout(() => {
        if (complete.current) return;
        if (laneRef.current === blocked) {
          setIntegrity((value) => {
            const next = value - 1;
            integrityRef.current = next;
            if (next <= 0) queueMicrotask(() => finish(false));
            return next;
          });
          setHeat((value) => Math.max(1, value - 1));
        } else {
          setScore((value) => value + heat * 125);
          setHeat((value) => Math.min(5, value + 1));
        }
        setRoadblock(null);
      }, 610);
    }, 980);
    return () => window.clearInterval(loop);
  }, [finish, heat, paused]);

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
    <div className="mini-game heat-game">
      <div className="game-metrics"><span>CAR {"▰".repeat(Math.max(0, integrity))}</span><strong>{timeLeft}s</strong><span>HEAT {"◆".repeat(heat)}</span></div>
      <div className="heat-score">{score.toLocaleString()}<small>REP</small></div>
      <div className="neon-road">
        {[0, 1, 2].map((index) => <div key={index} className={`road-lane ${roadblock === index ? "roadblocked" : ""}`}>{roadblock === index && <span>POLICE</span>}</div>)}
        <div className="player-car" style={{ left: `${16.66 + lane * 33.33}%` }}><Car size={30} /></div>
      </div>
      <div className="touch-controls"><button onClick={() => move(-1)} aria-label="Steer left"><ChevronLeft /></button><span>BREAK THE PURSUIT</span><button onClick={() => move(1)} aria-label="Steer right"><ChevronRight /></button></div>
    </div>
  );
}
