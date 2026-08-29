"use client";

import { Fish, Waves } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import type { MiniGameProps } from "../types";

export function DredgeGame({ duration, paused, onFinish }: MiniGameProps) {
  const [marker, setMarker] = useState(0);
  const [target, setTarget] = useState(45);
  const [caught, setCaught] = useState(0);
  const [misses, setMisses] = useState(0);
  const direction = useRef(1);
  const scoreRef = useRef(0);
  const complete = useRef(false);

  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, detail: won ? "The hold is full before dawn." : "The fog kept its secrets." });
  }, [onFinish]);
  const expire = useCallback(() => finish(scoreRef.current >= 500), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);

  useEffect(() => {
    if (paused) return;
    const loop = window.setInterval(() => setMarker((value) => {
      let next = value + direction.current * 2.6;
      if (next >= 100 || next <= 0) { direction.current *= -1; next = Math.max(0, Math.min(100, next)); }
      return next;
    }), 32);
    return () => window.clearInterval(loop);
  }, [paused]);

  const cast = useCallback(() => {
    if (paused || complete.current) return;
    if (Math.abs(marker - target) <= 9) {
      setCaught((value) => value + 1);
      scoreRef.current += 220;
      setTarget(12 + Math.random() * 76);
    } else {
      setMisses((value) => value + 1);
      scoreRef.current = Math.max(0, scoreRef.current - 40);
    }
  }, [marker, paused, target]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.code === "Space") { event.preventDefault(); cast(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [cast]);

  const fog = Math.min(.72, ((duration - timeLeft) / duration) * .8);
  return (
    <div className="mini-game dredge-game" style={{ "--fog": fog } as React.CSSProperties}>
      <div className="game-metrics"><span>CATCH {caught}</span><strong>{timeLeft}s TO DAWN</strong><span>MISSED {misses}</span></div>
      <div className="sea-mark"><Waves size={58} /><span>NIGHT WATER // DEPTH UNKNOWN</span></div>
      <div className="fishing-meter">
        <div className="catch-zone" style={{ left: `${target}%` }} />
        <div className="sonar-marker" style={{ left: `${marker}%` }} />
      </div>
      <button className="cast-button" onClick={cast}><Fish size={22} /> CAST LINE <kbd>SPACE</kbd></button>
      <div className="fog-layer" aria-hidden="true" />
    </div>
  );
}
