"use client";

import { ChevronLeft, ChevronRight, Heart, MoveUp, Sparkles, Swords, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoundTimer } from "@/src/hooks/use-round-timer";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";
import type { MiniGameProps } from "../types";

type Enemy = { id: number; x: number; hp: number; type: "slime" | "wing" | "armored" | "boss"; speed: number };
type Pickup = { id: number; x: number; type: "heart" | "coin" | "power" };
const difficultySpeed = { Story: .75, Normal: 1, Hard: 1.22, Nightmare: 1.42 };

export function TerrariaGame({ duration, paused, difficulty, onFinish, onFeedback }: MiniGameProps) {
  const settings = useRealmStore((state) => state.settings);
  const [playerX, setPlayerX] = useState(50);
  const [jumping, setJumping] = useState(false);
  const [attacking, setAttacking] = useState(false);
  const [health, setHealth] = useState(5);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [kills, setKills] = useState(0);
  const [combo, setCombo] = useState(0);
  const [power, setPower] = useState(1);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const playerRef = useRef(50);
  const healthRef = useRef(5);
  const scoreRef = useRef(0);
  const coinsRef = useRef(0);
  const killsRef = useRef(0);
  const comboRef = useRef(0);
  const jumpingRef = useRef(false);
  const complete = useRef(false);
  const nextId = useRef(1);
  const bossSpawned = useRef(false);

  const finish = useCallback((won: boolean) => {
    if (complete.current) return;
    complete.current = true;
    onFinish({ score: scoreRef.current, won, combo: comboRef.current, detail: won ? "The pixel arena fell quiet after the final wave." : "The creatures overran the camp.", realmStats: { kills: killsRef.current, coins: coinsRef.current, health: healthRef.current } });
  }, [onFinish]);
  const expire = useCallback(() => finish(healthRef.current > 0 && scoreRef.current >= 700), [finish]);
  const timeLeft = useRoundTimer(duration, paused, expire);
  const wave = kills < 5 ? 1 : kills < 11 ? 2 : kills < 17 ? 3 : 4;

  const move = useCallback((direction: -1 | 1) => {
    if (paused) return;
    playerRef.current = Math.max(5, Math.min(95, playerRef.current + direction * 7));
    setPlayerX(playerRef.current);
  }, [paused]);

  const jump = useCallback(() => {
    if (paused || jumpingRef.current) return;
    jumpingRef.current = true; setJumping(true);
    window.setTimeout(() => { jumpingRef.current = false; setJumping(false); }, 520);
  }, [paused]);

  const attack = useCallback(() => {
    if (paused) return;
    setAttacking(true);
    window.setTimeout(() => setAttacking(false), 130);
    audioEngine.play("attack", settings, Math.random() * .05);
    const hitIndex = enemies.findIndex((enemy) => Math.abs(enemy.x - playerRef.current) <= 16);
    if (hitIndex < 0) return;
    const enemy = enemies[hitIndex];
    const hp = enemy.hp - power;
    if (hp > 0) {
      setEnemies((current) => current.map((item) => item.id === enemy.id ? { ...item, hp } : item));
      return;
    }
    setEnemies((current) => current.filter((item) => item.id !== enemy.id));
    killsRef.current += 1; comboRef.current += 1;
    const value = enemy.type === "boss" ? 900 : enemy.type === "armored" ? 260 : 150;
    scoreRef.current += value * Math.max(1, comboRef.current);
    setKills(killsRef.current); setCombo(comboRef.current); setScore(scoreRef.current);
    if (Math.random() > .54) setPickups((items) => [...items, { id: nextId.current++, x: enemy.x, type: Math.random() > .83 ? "power" : Math.random() > .5 ? "heart" : "coin" }]);
    onFeedback({ kind: enemy.type === "boss" ? "perfect" : "major", label: enemy.type === "boss" ? "BOSS WAVE CLEARED" : "+" + value });
  }, [enemies, onFeedback, paused, power, settings]);

  useEffect(() => {
    if (paused) return;
    const spawnEvery = Math.max(620, 1250 - wave * 125) / difficultySpeed[difficulty];
    const spawner = window.setInterval(() => {
      const bossReady = killsRef.current >= 16 && !bossSpawned.current;
      if (bossReady) bossSpawned.current = true;
      const side = Math.random() > .5 ? 0 : 100;
      const roll = Math.random();
      const type: Enemy["type"] = bossReady ? "boss" : wave >= 3 && roll > .72 ? "armored" : wave >= 2 && roll > .48 ? "wing" : "slime";
      const hp = type === "boss" ? 7 : type === "armored" ? 3 : 1;
      setEnemies((current) => [...current.slice(-9), { id: nextId.current++, x: side, hp, type, speed: (type === "wing" ? 3.3 : type === "boss" ? 1.25 : 2.1) * difficultySpeed[difficulty] }]);
    }, spawnEvery);
    return () => window.clearInterval(spawner);
  }, [difficulty, paused, wave]);

  useEffect(() => {
    if (paused) return;
    const loop = window.setInterval(() => {
      setEnemies((current) => current.flatMap((enemy) => {
        const direction = enemy.x < playerRef.current ? 1 : -1;
        const x = enemy.x + direction * enemy.speed;
        if (Math.abs(x - playerRef.current) < 4 && !jumpingRef.current) {
          const damage = enemy.type === "boss" ? 2 : 1;
          healthRef.current = Math.max(0, healthRef.current - damage);
          comboRef.current = 0;
          setHealth(healthRef.current); setCombo(0);
          onFeedback({ kind: "damage", label: "HIT -" + damage });
          if (healthRef.current <= 0) queueMicrotask(() => finish(false));
          return [];
        }
        return [{ ...enemy, x }];
      }));
      setPickups((current) => current.filter((pickup) => {
        if (Math.abs(pickup.x - playerRef.current) >= 7) return true;
        if (pickup.type === "heart") { healthRef.current = Math.min(5, healthRef.current + 1); setHealth(healthRef.current); }
        if (pickup.type === "coin") { coinsRef.current += 1; setCoins(coinsRef.current); scoreRef.current += 100; setScore(scoreRef.current); audioEngine.play("coin", settings); }
        if (pickup.type === "power") { setPower(2); window.setTimeout(() => setPower(1), 5000); audioEngine.play("perfect", settings); }
        onFeedback({ kind: "success", label: pickup.type.toUpperCase() + " PICKUP" });
        return false;
      }));
    }, 110);
    return () => window.clearInterval(loop);
  }, [finish, onFeedback, paused, settings]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") move(-1);
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") move(1);
      if (event.code === "Space") jump();
      if (event.key.toLowerCase() === "j") attack();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [attack, jump, move]);

  return (
    <div className={"mini-game terraria-game wave-" + wave}>
      <div className="game-metrics"><span>LIFE {"♥".repeat(Math.max(0, health))}</span><strong>WAVE {wave} · {timeLeft}s</strong><span>{score} · {coins} COINS · x{combo}</span></div>
      <div className="pixel-world">
        <div className="pixel-moon" /><div className="pixel-cloud cloud-one" /><div className="pixel-cloud cloud-two" />
        <div className="platform platform-a" /><div className="platform platform-b" /><div className="platform platform-c" />
        {enemies.map((enemy) => <div key={enemy.id} className={"arena-enemy enemy-" + enemy.type} style={{ left: enemy.x + "%" }}><i /><span>{enemy.type === "boss" ? "CROWNED GEL" : enemy.type.toUpperCase()}</span>{enemy.hp > 1 && <b>{"◆".repeat(enemy.hp)}</b>}</div>)}
        {pickups.map((pickup) => <div key={pickup.id} className={"arena-pickup pickup-" + pickup.type} style={{ left: pickup.x + "%" }}>{pickup.type === "heart" ? <Heart /> : pickup.type === "power" ? <Zap /> : <Sparkles />}</div>)}
        <div className={"pixel-hero-2 " + (jumping ? "jumping " : "") + (attacking ? "attacking" : "")} style={{ left: playerX + "%" }}><Swords /><span>{power > 1 ? "POWER!" : "HERO"}</span></div>
      </div>
      <div className="arena-controls"><button onClick={() => move(-1)}><ChevronLeft /> MOVE</button><button onClick={jump}><MoveUp /> JUMP</button><button className="attack-button" onClick={attack}><Swords /> ATTACK</button><button onClick={() => move(1)}>MOVE <ChevronRight /></button></div>
    </div>
  );
}
