"use client";

import { Droplets, Sprout, Sun } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import type { MiniGameProps } from "../types";

const labels = ["Plant", "Water", "Grow", "Harvest"];

export function StardewGame({ duration, paused, onFinish }: MiniGameProps) {
  const [plots, setPlots] = useState<number[]>(Array(12).fill(0));
  const [harvests, setHarvests] = useState(0);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const complete = useRef(false);
  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, detail: won ? "A full crate before sunset." : "The season ended quietly." });
  }, [onFinish]);
  const expire = useCallback(() => finish(scoreRef.current >= 600), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);

  const tend = (index: number) => {
    if (paused) return;
    setPlots((current) => current.map((stage, plot) => {
      if (plot !== index) return stage;
      if (stage === 3) {
        scoreRef.current += 180;
        setScore(scoreRef.current);
        setHarvests((value) => value + 1);
        return 0;
      }
      return stage + 1;
    }));
  };

  return (
    <div className="mini-game stardew-game">
      <div className="game-metrics"><span>CRATES {harvests}</span><strong><Sun size={15} /> {timeLeft}s</strong><span>{score}g</span></div>
      <div className="farm-title"><Sprout size={36} /><div><strong>HARVEST RUSH</strong><small>Plant → water → grow → harvest</small></div></div>
      <div className="farm-grid">
        {plots.map((stage, index) => (
          <button key={index} className={`farm-plot stage-${stage}`} onClick={() => tend(index)} aria-label={`Plot ${index + 1}: ${labels[stage]}`}>
            {stage === 0 && <span>+</span>}
            {stage === 1 && <Sprout size={18} />}
            {stage === 2 && <Droplets size={19} />}
            {stage === 3 && <Sprout size={28} />}
            <small>{labels[stage]}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
