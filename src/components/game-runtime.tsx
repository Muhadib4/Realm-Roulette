"use client";

import { motion } from "framer-motion";
import { CirclePause, Home, RefreshCw, Settings2, Shuffle, Trophy } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { GameDefinition, GameResult } from "@/src/games/types";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";
import { SettingsDialog } from "./settings-dialog";

interface GameRuntimeProps { game: GameDefinition; onMenu: () => void; onRandom: () => void; }

export function GameRuntime({ game, onMenu, onRandom }: GameRuntimeProps) {
  const [stage, setStage] = useState<"intro" | "playing" | "result">("intro");
  const [paused, setPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<GameResult>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settings = useRealmStore((state) => state.settings);
  const recordGame = useRealmStore((state) => state.recordGame);
  const bestScore = useRealmStore((state) => state.stats.bestScores[game.slug] ?? 0);
  const Component = game.component;

  const restart = useCallback(() => {
    setResult(undefined); setPaused(false); setStage("intro"); setRunKey((value) => value + 1);
  }, []);
  const finish = useCallback((nextResult: GameResult) => {
    setResult(nextResult); setPaused(false); setStage("result"); recordGame(game.slug, nextResult); audioEngine.play(nextResult.won ? "success" : "fail", settings);
  }, [game.slug, recordGame, settings]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && stage === "playing" && !settingsOpen) setPaused((value) => !value);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [settingsOpen, stage]);

  return (
    <section className={`game-runtime theme-${game.slug} ${settings.highContrast ? "high-contrast" : ""} ${settings.largeUi ? "large-ui" : ""}`} style={{ "--realm-accent": game.accent } as React.CSSProperties}>
      <header className="runtime-header"><button onClick={onMenu}><Home /> REALM ROULETTE</button><div><span>{game.realm}</span><strong>{game.miniGame}</strong></div><button onClick={() => stage === "playing" && setPaused(true)}><CirclePause /> PAUSE</button></header>
      {stage === "intro" && <motion.div className="game-intro" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}><span className="game-index">PLAYABLE REALM // {game.genre.toUpperCase()}</span><div className="intro-sigil">✦</div><h1>{game.realm}</h1><h2>{game.miniGame}</h2><p>{game.tutorial}</p><div className="control-hint"><kbd>ARROW KEYS</kbd><span>OR</span><kbd>TOUCH CONTROLS</kbd></div><button className="start-realm" onClick={() => { setStage("playing"); audioEngine.play("select", settings); }}>ENTER REALM</button></motion.div>}
      {stage === "playing" && Component && <Component key={runKey} duration={settings.gameTimer} paused={paused} onFinish={finish} />}
      {stage === "result" && result && <motion.div className="result-screen" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}><Trophy /><p>{result.won ? "REALM CLEARED" : "RUN ENDED"}</p><h1>{result.score.toLocaleString()}</h1><span>RUN SCORE</span><p className="result-detail">{result.detail}</p><div className="result-best">PERSONAL BEST <strong>{Math.max(bestScore, result.score).toLocaleString()}</strong></div><div className="result-actions"><button onClick={restart}><RefreshCw /> REPLAY</button><button onClick={onRandom}><Shuffle /> RANDOM NEXT</button><button onClick={onMenu}><Home /> MAIN MENU</button></div></motion.div>}
      {paused && <div className="pause-overlay"><div className="pause-panel"><p>PROTOCOL SUSPENDED</p><h2>PAUSED</h2><button onClick={() => setPaused(false)}>CONTINUE</button><button onClick={restart}><RefreshCw /> RESTART</button><button onClick={() => setSettingsOpen(true)}><Settings2 /> SETTINGS</button><button onClick={onRandom}><Shuffle /> NEW RANDOM GAME</button><button onClick={onMenu}><Home /> MAIN MENU</button></div></div>}
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </section>
  );
}
