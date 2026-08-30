"use client";

import { CloudRain, Coins, Droplets, Flower2, Hammer, Scissors, Sprout, Sun, Wheat } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";
import type { MiniGameProps } from "../types";

type Tool = "HOE" | "SEEDS" | "WATER" | "HARVEST";
type Crop = { name: string; value: number; icon: "root" | "berry" | "gourd" | "flower" };
type Plot = { tilled: boolean; crop?: Crop; watered: boolean; growth: number; golden: boolean };
const crops: Crop[] = [
  { name: "SUNROOT", value: 120, icon: "root" },
  { name: "SKYBERRY", value: 165, icon: "berry" },
  { name: "MOONGOURD", value: 230, icon: "gourd" },
  { name: "STARFLOWER", value: 290, icon: "flower" },
];
const emptyPlot = (): Plot => ({ tilled: false, watered: false, growth: 0, golden: false });
const growthSpeed = { Story: 650, Normal: 850, Hard: 1050, Nightmare: 1250 };

export function StardewGame({ duration, paused, difficulty, onFinish, onFeedback }: MiniGameProps) {
  const settings = useRealmStore((state) => state.settings);
  const [plots, setPlots] = useState<Plot[]>(Array.from({ length: 12 }, emptyPlot));
  const [tool, setTool] = useState<Tool>("HOE");
  const [stamina, setStamina] = useState(100);
  const [harvests, setHarvests] = useState(0);
  const [gold, setGold] = useState(0);
  const [combo, setCombo] = useState(0);
  const [weather] = useState<"SUNNY" | "RAIN">(() => Math.random() > .72 ? "RAIN" : "SUNNY");
  const goldRef = useRef(0);
  const comboRef = useRef(0);
  const harvestRef = useRef(0);
  const staminaRef = useRef(100);
  const complete = useRef(false);

  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: goldRef.current, won, combo: comboRef.current, detail: won ? "The farm shipped a glowing crate before sunset." : "The day ended with work still in the soil.", realmStats: { harvests: harvestRef.current, weather, stamina: staminaRef.current } });
  }, [onFinish, weather]);
  const expire = useCallback(() => finish(goldRef.current >= 900), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);

  useEffect(() => {
    if (paused) return;
    const growth = window.setInterval(() => {
      setPlots((current) => current.map((plot) => plot.crop && (plot.watered || weather === "RAIN") ? { ...plot, growth: Math.min(3, plot.growth + 1), watered: false } : plot));
    }, growthSpeed[difficulty]);
    return () => window.clearInterval(growth);
  }, [difficulty, paused, weather]);

  useEffect(() => {
    if (paused) return;
    const recovery = window.setInterval(() => {
      staminaRef.current = Math.min(100, staminaRef.current + 3);
      setStamina(staminaRef.current);
    }, 750);
    return () => window.clearInterval(recovery);
  }, [paused]);

  const spend = useCallback((amount: number) => {
    if (staminaRef.current < amount) { onFeedback({ kind: "damage", label: "REST A MOMENT" }); return false; }
    staminaRef.current -= amount; setStamina(staminaRef.current); return true;
  }, [onFeedback]);

  const tend = useCallback((index: number) => {
    if (paused) return;
    const plot = plots[index];
    let next = plot;
    if (tool === "HOE" && !plot.tilled && spend(4)) {
      audioEngine.play("attack", settings, .04); next = { ...plot, tilled: true };
    } else if (tool === "SEEDS" && plot.tilled && !plot.crop && spend(5)) {
      next = { ...plot, crop: crops[Math.floor(Math.random() * crops.length)], growth: 0, golden: Math.random() > .92 };
    } else if (tool === "WATER" && plot.crop && plot.growth < 3 && !plot.watered && spend(3)) {
      audioEngine.play("splash", settings, .04); next = { ...plot, watered: true };
    } else if (tool === "HARVEST" && plot.crop && plot.growth >= 3 && spend(2)) {
      const chain = comboRef.current + 1;
      const value = Math.round(plot.crop.value * (plot.golden ? 2.2 : 1) * (1 + Math.min(1, chain * .06)));
      goldRef.current += value; comboRef.current = chain; harvestRef.current += 1;
      setGold(goldRef.current); setCombo(chain); setHarvests(harvestRef.current);
      audioEngine.play(plot.golden ? "coin" : "harvest", settings, Math.random() * .05);
      onFeedback({ kind: plot.golden ? "perfect" : "success", label: plot.golden ? "GOLDEN CROP +" + value : "HARVEST +" + value });
      next = emptyPlot();
    } else {
      onFeedback({ kind: "minor", label: "WRONG TOOL" });
    }
    setPlots((current) => current.map((item, plotIndex) => plotIndex === index ? next : item));
  }, [onFeedback, paused, plots, settings, spend, tool]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const tools: Record<string, Tool> = { "1": "HOE", "2": "SEEDS", "3": "WATER", "4": "HARVEST" };
      if (tools[event.key]) setTool(tools[event.key]);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <div className={"mini-game stardew-game weather-" + weather.toLowerCase()}>
      <div className="game-metrics"><span>CRATES {harvests} · COMBO x{combo}</span><strong>{weather === "RAIN" ? <CloudRain /> : <Sun />} {timeLeft}s</strong><span>{gold}g · STAMINA {stamina}</span></div>
      <div className="farm-scene"><div className="barn" /><div className="windmill"><i /></div><div className="market-board"><Coins /><span>TODAY&apos;S TARGET<strong>900g</strong></span></div></div>
      <div className="farm-workbench">
        <div className="tool-belt">
          {([
            ["HOE", Hammer, "1"], ["SEEDS", Sprout, "2"], ["WATER", Droplets, "3"], ["HARVEST", Scissors, "4"],
          ] as const).map(([name, Icon, key]) => <button key={name} className={tool === name ? "active" : ""} onClick={() => setTool(name)}><Icon /><span>{name}</span><kbd>{key}</kbd></button>)}
        </div>
        <div className="farm-grid">
          {plots.map((plot, index) => (
            <button key={index} className={"farm-plot " + (plot.tilled ? "tilled " : "") + (plot.watered ? "watered " : "") + "stage-" + plot.growth + (plot.golden ? " golden" : "")} onClick={() => tend(index)} aria-label={"Plot " + (index + 1)}>
              {!plot.tilled && <span>UNTILLED</span>}
              {plot.tilled && !plot.crop && <span>READY</span>}
              {plot.crop && plot.growth < 3 && <Sprout size={17 + plot.growth * 4} />}
              {plot.crop && plot.growth >= 3 && (plot.crop.icon === "flower" ? <Flower2 /> : <Wheat />)}
              {plot.crop && <small>{plot.crop.name} · {plot.growth}/3</small>}
            </button>
          ))}
        </div>
      </div>
      <div className="stamina-bar farm-stamina"><i style={{ width: stamina + "%" }} /><span>FARM STAMINA</span></div>
    </div>
  );
}
