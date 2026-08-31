"use client";

import { motion } from "framer-motion";
import { CirclePause, Compass, Home, Maximize2, RefreshCw, Settings2, Shuffle, Trophy } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GameDefinition, GameFeedback, GameResult } from "@/src/games/types";
import { audioEngine, type SoundCue } from "@/src/systems/audio/audio-engine";
import { emitGameFeedback } from "@/src/systems/effects/game-feedback";
import { calculateRank } from "@/src/systems/scoring/rank";
import { useRealmStore } from "@/src/stores/use-realm-store";
import { RealmErrorBoundary } from "./realm-error-boundary";
import { SettingsDialog } from "./settings-dialog";

interface GameRuntimeProps { game: GameDefinition; onMenu: () => void; onRandom: () => void; onChoose: () => void; }

const resultTitles: Record<GameDefinition["resultStyle"], { win: string; loss: string; label: string }> = {
  engraved: { win: "ASHEN WATCHER VANQUISHED", loss: "THE ASH CLAIMS THIS RUN", label: "BATTLE RECORD" },
  race: { win: "PURSUIT BROKEN", loss: "RUN TERMINATED", label: "NIGHT REP" },
  logbook: { win: "RETURNED BEFORE DAWN", loss: "LOST IN THE FOG", label: "CAPTAIN'S LOG" },
  shipment: { win: "PERFECT SHIPMENT", loss: "SUNDOWN REPORT", label: "FARM EARNINGS" },
  loot: { win: "ARENA CLEARED", loss: "ADVENTURE ENDED", label: "LOOT SCORE" },
};

export function GameRuntime({ game, onMenu, onRandom, onChoose }: GameRuntimeProps) {
  const [stage, setStage] = useState<"loading" | "intro" | "playing" | "result">("loading");
  const [paused, setPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<GameResult>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const startedAt = useRef(0);
  const settings = useRealmStore((state) => state.settings);
  const recordGame = useRealmStore((state) => state.recordGame);
  const bestScore = useRealmStore((state) => state.stats.bestScores[game.slug] ?? 0);
  const Component = game.component;

  const begin = useCallback(() => {
    startedAt.current = performance.now();
    setStage("playing");
    audioEngine.startRealm(game, settings);
    audioEngine.play("select", settings);
  }, [game, settings]);

  const restart = useCallback(() => {
    audioEngine.stopRealm();
    setResult(undefined);
    setPaused(false);
    setStage(settings.skipGameIntros ? "playing" : "intro");
    setRunKey((value) => value + 1);
    startedAt.current = performance.now();
    if (settings.skipGameIntros) audioEngine.startRealm(game, settings);
  }, [game, settings]);

  const feedback = useCallback((event: GameFeedback) => {
    emitGameFeedback(event);
    const cues: Record<GameFeedback["kind"], SoundCue> = { minor: "select", major: "hit", perfect: "perfect", damage: "fail", success: "success" };
    audioEngine.play(cues[event.kind], settings, (Math.random() - .5) * .08);
  }, [settings]);

  const finish = useCallback((nextResult: GameResult) => {
    const completeResult: GameResult = {
      ...nextResult,
      duration: Math.max(1, (performance.now() - startedAt.current) / 1000),
      rank: calculateRank(game, nextResult.score),
    };
    setResult(completeResult);
    setPaused(false);
    setStage("result");
    recordGame(game.slug, completeResult);
    audioEngine.pauseRealm(true);
    audioEngine.play(nextResult.won ? "success" : "fail", settings);
    emitGameFeedback({ kind: nextResult.won ? "success" : "major", label: completeResult.rank + " RANK" });
  }, [game, recordGame, settings]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (settings.skipGameIntros) begin();
      else setStage("intro");
    }, settings.reducedMotion ? 120 : 520);
    return () => window.clearTimeout(timer);
  }, [begin, settings.reducedMotion, settings.skipGameIntros]);

  useEffect(() => {
    audioEngine.configure(settings);
    audioEngine.pauseRealm(paused);
  }, [paused, settings]);

  useEffect(() => () => audioEngine.stopRealm(), [game.slug]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (stage === "playing" && [" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) event.preventDefault();
      if (event.key === "Escape" && stage === "playing" && !settingsOpen) setPaused((value) => !value);
    };
    const focusLoss = () => { if (settings.pauseOnFocusLoss && stage === "playing") setPaused(true); };
    window.addEventListener("keydown", key);
    window.addEventListener("blur", focusLoss);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("blur", focusLoss); };
  }, [settings.pauseOnFocusLoss, settingsOpen, stage]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.();
    else void document.exitFullscreen?.();
  };
  const resultCopy = resultTitles[game.resultStyle];

  return (
    <section className={"game-runtime theme-" + game.slug + " " + (settings.highContrast ? "high-contrast " : "") + (settings.largeUi ? "large-ui" : "")} style={{ "--realm-accent": game.accent } as React.CSSProperties}>
      <header className="runtime-header"><button onClick={onMenu}><Home /> REALM ROULETTE</button><div><span>{game.realm}</span><strong>{game.miniGame}</strong></div><div className="runtime-tools"><button onClick={toggleFullscreen} aria-label="Fullscreen"><Maximize2 /></button><button onClick={() => stage === "playing" && setPaused(true)}><CirclePause /> PAUSE</button></div></header>
      {stage === "loading" && <div className="realm-loading"><span>OPENING REALM…</span><h1>{game.realm}</h1><div><i className="ready" /> AUDIO MATRIX <b>READY</b></div><div><i className="ready" /> VISUAL LAYER <b>READY</b></div><div><i className="ready" /> GAME LOGIC <b>READY</b></div></div>}
      {stage === "intro" && <motion.div className={"game-intro intro-" + game.slug} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}><span className="game-index">{game.intro.kicker}</span><div className="intro-sigil">✦</div><h1>{game.realm}</h1><h2>{game.intro.title}</h2><p>{game.tutorial}</p><div className="control-hint">{game.controls.map((control) => <kbd key={control}>{control}</kbd>)}</div><button className="start-realm" onClick={begin}>ENTER REALM</button></motion.div>}
      {stage === "playing" && Component && <RealmErrorBoundary onRetry={restart} onChoose={onChoose} onMenu={onMenu}><Component key={runKey} gameSlug={game.slug} duration={settings.gameTimer} paused={paused} difficulty={settings.difficulty} onFinish={finish} onFeedback={feedback} /></RealmErrorBoundary>}
      {stage === "result" && result && <motion.div className={"result-screen result-" + game.resultStyle} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}><Trophy /><p>{result.won ? resultCopy.win : resultCopy.loss}</p><div className="rank-seal">{result.rank}</div><h1>{result.score.toLocaleString()}</h1><span>{resultCopy.label}</span><p className="result-detail">{result.detail}</p><div className="result-summary"><span>PERSONAL BEST<strong>{Math.max(bestScore, result.score).toLocaleString()}</strong></span><span>COMBO<strong>{result.combo ?? 0}</strong></span><span>DURATION<strong>{Math.round(result.duration ?? 0)}s</strong></span></div><div className="result-actions"><button onClick={restart}><RefreshCw /> RETRY</button><button onClick={onRandom}><Shuffle /> RANDOM NEXT</button><button onClick={onChoose}><Compass /> CHOOSE REALM</button><button onClick={onMenu}><Home /> MAIN MENU</button></div></motion.div>}
      {paused && <div className="pause-overlay"><div className="pause-panel"><p>PROTOCOL SUSPENDED</p><h2>PAUSED</h2><button onClick={() => setPaused(false)}>RESUME</button><button onClick={restart}><RefreshCw /> RESTART</button><button onClick={() => setSettingsOpen(true)}><Settings2 /> SETTINGS</button><button onClick={onChoose}><Compass /> CHOOSE REALM</button><button onClick={onRandom}><Shuffle /> RANDOM REALM</button><button onClick={onMenu}><Home /> MAIN MENU</button></div></div>}
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </section>
  );
}
