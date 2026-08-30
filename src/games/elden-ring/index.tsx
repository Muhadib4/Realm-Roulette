"use client";

import { ChevronLeft, ChevronRight, Shield, Swords, Wind } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";
import type { MiniGameProps } from "../types";

type Pattern = "SWEEP" | "SLAM" | "DOUBLE STRIKE" | "FEINT";
const patterns: Pattern[] = ["SWEEP", "SLAM", "DOUBLE STRIKE", "FEINT"];
const difficultyScale = { Story: .82, Normal: 1, Hard: 1.14, Nightmare: 1.3 };

export function EldenRingGame({ duration, paused, difficulty, onFinish, onFeedback }: MiniGameProps) {
  const settings = useRealmStore((state) => state.settings);
  const [lane, setLane] = useState(1);
  const [attack, setAttack] = useState<{ lane: number; pattern: Pattern } | null>(null);
  const [health, setHealth] = useState(100);
  const [stamina, setStamina] = useState(100);
  const [bossHealth, setBossHealth] = useState(100);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [dodging, setDodging] = useState(false);
  const [parrying, setParrying] = useState(false);
  const [critical, setCritical] = useState(false);
  const laneRef = useRef(lane);
  const healthRef = useRef(health);
  const staminaRef = useRef(stamina);
  const bossRef = useRef(bossHealth);
  const scoreRef = useRef(score);
  const comboRef = useRef(combo);
  const dodgingRef = useRef(false);
  const parryingRef = useRef(false);
  const complete = useRef(false);
  const timeouts = useRef<number[]>([]);
  const phaseTwo = bossHealth <= 40;

  useEffect(() => { laneRef.current = lane; }, [lane]);
  useEffect(() => { healthRef.current = health; }, [health]);
  useEffect(() => { staminaRef.current = stamina; }, [stamina]);
  useEffect(() => { bossRef.current = bossHealth; }, [bossHealth]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { comboRef.current = combo; }, [combo]);

  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, combo: comboRef.current, detail: won ? "The Ashen Watcher yielded to a disciplined duel." : "The Watcher held the ruined arena.", realmStats: { bossHealth: bossRef.current, playerHealth: healthRef.current } });
  }, [onFinish]);
  const expire = useCallback(() => finish(bossRef.current <= 0), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);

  const spendStamina = useCallback((amount: number) => {
    if (staminaRef.current < amount) { onFeedback({ kind: "damage", label: "STAMINA LOW" }); return false; }
    staminaRef.current -= amount;
    setStamina(staminaRef.current);
    return true;
  }, [onFeedback]);

  const move = useCallback((direction: -1 | 1) => {
    setLane((value) => Math.max(0, Math.min(2, value + direction)));
  }, []);

  const dodge = useCallback(() => {
    if (paused || dodgingRef.current || !spendStamina(24)) return;
    dodgingRef.current = true;
    setDodging(true);
    audioEngine.play("dodge", settings);
    const windowMs = difficulty === "Story" ? 620 : difficulty === "Nightmare" ? 360 : 470;
    const timer = window.setTimeout(() => { dodgingRef.current = false; setDodging(false); }, windowMs);
    timeouts.current.push(timer);
  }, [difficulty, paused, settings, spendStamina]);

  const parry = useCallback(() => {
    if (paused || parryingRef.current || !spendStamina(18)) return;
    parryingRef.current = true;
    setParrying(true);
    const windowMs = difficulty === "Story" ? 270 : difficulty === "Nightmare" ? 120 : 185;
    const timer = window.setTimeout(() => { parryingRef.current = false; setParrying(false); }, windowMs);
    timeouts.current.push(timer);
  }, [difficulty, paused, spendStamina]);

  const strikeBoss = useCallback(() => {
    if (paused || complete.current || !spendStamina(14)) return;
    const damage = critical ? 18 : phaseTwo ? 7 : 9;
    setCritical(false);
    bossRef.current = Math.max(0, bossRef.current - damage);
    setBossHealth(bossRef.current);
    scoreRef.current += critical ? 360 : 135;
    setScore(scoreRef.current);
    audioEngine.play("attack", settings, Math.random() * .04);
    onFeedback({ kind: critical ? "major" : "minor", label: critical ? "CRITICAL" : undefined });
    if (bossRef.current <= 0) queueMicrotask(() => finish(true));
  }, [critical, finish, paused, phaseTwo, settings, spendStamina, onFeedback]);

  useEffect(() => {
    if (paused) return;
    const recovery = window.setInterval(() => {
      staminaRef.current = Math.min(100, staminaRef.current + 4);
      setStamina(staminaRef.current);
    }, 180);
    return () => window.clearInterval(recovery);
  }, [paused]);

  useEffect(() => {
    if (paused) return;
    const scale = difficultyScale[difficulty];
    const cycle = phaseTwo ? 980 / scale : 1280 / scale;
    const loop = window.setInterval(() => {
      const pattern = patterns[Math.floor(Math.random() * patterns.length)];
      const dangerLane = Math.floor(Math.random() * 3);
      setAttack({ lane: dangerLane, pattern });
      audioEngine.play("warning", settings);
      const baseTelegraph = pattern === "FEINT" ? 880 : pattern === "SLAM" ? 720 : 560;
      const resolveTimer = window.setTimeout(() => {
        if (complete.current) return;
        const inDanger = laneRef.current === dangerLane || pattern === "SWEEP";
        if (inDanger && parryingRef.current) {
          bossRef.current = Math.max(0, bossRef.current - 12);
          setBossHealth(bossRef.current);
          scoreRef.current += 420;
          comboRef.current += 1;
          setScore(scoreRef.current); setCombo(comboRef.current); setCritical(true);
          audioEngine.play("perfect", settings);
          onFeedback({ kind: "perfect", label: "PERFECT PARRY" });
          if (bossRef.current <= 0) queueMicrotask(() => finish(true));
        } else if (!inDanger || dodgingRef.current) {
          scoreRef.current += dodgingRef.current && inDanger ? 240 : 110;
          comboRef.current += 1;
          setScore(scoreRef.current); setCombo(comboRef.current);
          if (dodgingRef.current && inDanger) { setCritical(true); onFeedback({ kind: "perfect", label: "PERFECT DODGE" }); }
        } else {
          const damage = pattern === "SLAM" ? 32 : pattern === "FEINT" ? 25 : 20;
          healthRef.current = Math.max(0, healthRef.current - damage);
          setHealth(healthRef.current); setCombo(0); comboRef.current = 0;
          audioEngine.play("hit", settings);
          onFeedback({ kind: "damage", label: pattern });
          if (healthRef.current <= 0) queueMicrotask(() => finish(false));
        }
        setAttack(null);
      }, baseTelegraph / scale);
      timeouts.current.push(resolveTimer);
    }, cycle);
    return () => window.clearInterval(loop);
  }, [difficulty, finish, onFeedback, paused, phaseTwo, settings]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (paused) return;
      if (["ArrowLeft", "a", "A"].includes(event.key)) move(-1);
      if (["ArrowRight", "d", "D"].includes(event.key)) move(1);
      if (event.code === "Space") dodge();
      if (event.key.toLowerCase() === "j") strikeBoss();
      if (event.key.toLowerCase() === "k") parry();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [dodge, move, parry, paused, strikeBoss]);

  useEffect(() => () => timeouts.current.forEach((timer) => window.clearTimeout(timer)), []);

  return (
    <div className={"mini-game elden-game " + (phaseTwo ? "boss-rage" : "")}>
      <div className="game-metrics"><span>VIGOR {health}%</span><strong>{timeLeft}s</strong><span>{score.toLocaleString()} RUNES · x{Math.max(1, combo)}</span></div>
      <div className="boss-panel"><span>THE ASHEN WATCHER {phaseTwo && "// RAGE"}</span><div><i style={{ width: bossHealth + "%" }} /></div></div>
      <div className="lane-field">
        <div className="ruin ruin-left" /><div className="ruin ruin-right" />
        {[0, 1, 2].map((index) => <div key={index} className={"battle-lane " + (attack?.lane === index || attack?.pattern === "SWEEP" ? "telegraph" : "")}>{attack && (attack.lane === index || attack.pattern === "SWEEP") && <span>{attack.pattern}</span>}</div>)}
        <div className={"player-rune " + (dodging ? "dodging " : "") + (parrying ? "parrying" : "")} style={{ left: 16.66 + lane * 33.33 + "%" }}><Shield size={24} />{critical && <b>CRITICAL READY</b>}</div>
      </div>
      <div className="stamina-bar"><i style={{ width: stamina + "%" }} /><span>STAMINA {stamina}</span></div>
      <div className="combat-controls">
        <button onClick={() => move(-1)} aria-label="Move left"><ChevronLeft /></button>
        <button onClick={dodge}><Wind /> DODGE</button>
        <button onClick={strikeBoss}><Swords /> ATTACK</button>
        <button onClick={parry}><Shield /> PARRY</button>
        <button onClick={() => move(1)} aria-label="Move right"><ChevronRight /></button>
      </div>
    </div>
  );
}
