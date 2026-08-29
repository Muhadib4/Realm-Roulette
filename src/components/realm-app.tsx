"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, BookOpen, ChevronRight, CircleHelp, Gamepad2, Settings2, Sparkles, Volume2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { getGame } from "@/src/games/registry";
import type { GameDefinition } from "@/src/games/types";
import { audioEngine } from "@/src/systems/audio/audio-engine";
import { useRealmStore } from "@/src/stores/use-realm-store";
import { CollectionScreen } from "./collection-screen";
import { CreditsScreen } from "./credits-screen";
import { GameRuntime } from "./game-runtime";
import { RouletteScreen } from "./roulette-screen";
import { SettingsDialog } from "./settings-dialog";
import { StatisticsScreen } from "./statistics-screen";

type Screen = "menu" | "roulette" | "game" | "collection" | "statistics" | "credits";
export type InitialView = "menu" | "collection" | "statistics" | "credits" | "settings";
const orbitRealms = ["DREDGE", "ELDEN RING", "TERRARIA", "NFS HEAT", "STARDEW", "HOLLOW KNIGHT"];
const bootLines = ["AUDIO MATRIX / READY", "REALM REGISTRY / 20 SIGNALS FOUND", "PLAYER PROFILE / GUEST", "ROULETTE CORE / SYNCHRONIZED"];

export function RealmApp({ initialView = "menu" }: { initialView?: InitialView }) {
  const [screen, setScreen] = useState<Screen>(initialView === "settings" ? "menu" : initialView);
  const [currentGame, setCurrentGame] = useState<GameDefinition>();
  const [settingsOpen, setSettingsOpen] = useState(initialView === "settings");
  const [booting, setBooting] = useState(initialView === "menu");
  const [activeBootLine, setActiveBootLine] = useState(0);
  const settings = useRealmStore((state) => state.settings);
  const stats = useRealmStore((state) => state.stats);
  const lastRealm = useRealmStore((state) => state.lastRealm);
  const lastGame = lastRealm ? getGame(lastRealm) : undefined;

  const cue = useCallback((type: "hover" | "select") => audioEngine.play(type, settings), [settings]);
  const navigate = useCallback((next: Screen) => { cue("select"); setScreen(next); }, [cue]);

  useEffect(() => {
    if (initialView !== "menu") return;
    if (window.localStorage.getItem("realm-roulette-booted")) {
      const seenTimer = window.setTimeout(() => setBooting(false), 0);
      return () => window.clearTimeout(seenTimer);
    }
    const lineTimer = window.setInterval(() => setActiveBootLine((line) => Math.min(line + 1, bootLines.length)), 430);
    const finishTimer = window.setTimeout(() => { window.localStorage.setItem("realm-roulette-booted", "true"); setBooting(false); }, 2500);
    return () => { window.clearInterval(lineTimer); window.clearTimeout(finishTimer); };
  }, [initialView]);

  useEffect(() => {
    if (screen !== "menu" || booting) return;
    const key = (event: KeyboardEvent) => {
      if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      const items = [...document.querySelectorAll<HTMLElement>("[data-menu-item]")];
      const index = items.indexOf(document.activeElement as HTMLElement);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      items[(index + direction + items.length) % items.length]?.focus();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [booting, screen]);

  const selectGame = (game: GameDefinition) => { setCurrentGame(game); setScreen("game"); };
  const skipBoot = () => { window.localStorage.setItem("realm-roulette-booted", "true"); setBooting(false); };

  return (
    <main className={`realm-shell ${settings.reducedMotion ? "reduced-motion" : ""} ${settings.disableFlashes ? "no-flashes" : ""} ${settings.highContrast ? "high-contrast" : ""} ${settings.largeUi ? "large-ui" : ""}`}>
      <div className="void-grid" aria-hidden="true" /><div className="nebula nebula-a" aria-hidden="true" /><div className="nebula nebula-b" aria-hidden="true" /><div className="grain" aria-hidden="true" />
      <AnimatePresence mode="wait">
        {booting && <motion.section key="boot" className="boot-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }}><div className="boot-mark"><Sparkles size={26} /></div><p className="eyebrow">INITIALIZING RANDOM GAME PROTOCOL</p><h1>REALM ROULETTE</h1><div className="boot-log" aria-live="polite">{bootLines.map((line, index) => <p key={line} className={index < activeBootLine ? "ready" : ""}><span>{index < activeBootLine ? "●" : "○"}</span> {line}</p>)}</div><button className="text-button" onClick={skipBoot}>SKIP INITIALIZATION</button></motion.section>}

        {!booting && screen === "menu" && <motion.div key="menu" className="menu-frame" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <header className="topbar"><div className="brand-lockup"><span className="brand-glyph"><Sparkles size={16} /></span><span>REALM ROULETTE</span></div><div className="system-status"><i /> SYSTEM ONLINE · 20 REALMS</div><button className="icon-button" aria-label="Audio settings" onClick={() => setSettingsOpen(true)}><Volume2 size={18} /></button></header>
          <section className="launcher"><div className="copy-block"><p className="eyebrow">RANDOM GAME PROTOCOL // BUILD 01</p><h1>ONE SPIN.<br /><span>TWENTY WORLDS.</span></h1><p className="lead">Every run opens a different Realm — new rules, new rhythm, new atmosphere. The wheel remembers where you have been.</p>
            <nav className="menu-stack" aria-label="Main menu"><button data-menu-item className="menu-primary" onMouseEnter={() => cue("hover")} onClick={() => navigate("roulette")}><span className="play-icon"><Gamepad2 size={20} /></span><span><strong>ENTER THE ROULETTE</strong><small>Begin a randomized run</small></span><ChevronRight size={20} /></button><div className="menu-grid"><a data-menu-item href="/collection" onMouseEnter={() => cue("hover")} onClick={(event) => { event.preventDefault(); navigate("collection"); }}><BookOpen size={17} /> COLLECTION</a><a data-menu-item href="/statistics" onMouseEnter={() => cue("hover")} onClick={(event) => { event.preventDefault(); navigate("statistics"); }}><BarChart3 size={17} /> STATISTICS</a><a data-menu-item href="/settings" onMouseEnter={() => cue("hover")} onClick={(event) => { event.preventDefault(); cue("select"); setSettingsOpen(true); }}><Settings2 size={17} /> SETTINGS</a><a data-menu-item href="/credits" onMouseEnter={() => cue("hover")} onClick={(event) => { event.preventDefault(); navigate("credits"); }}><CircleHelp size={17} /> CREDITS</a></div></nav>
          </div><div className="portal-stage" aria-label="Realm roulette core"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="portal-runes" aria-hidden="true">✦ · ✧ · ✦ · ✧ · ✦ · ✧</div><button className="portal-core" onClick={() => navigate("roulette")} aria-label="Spin the Realm roulette"><span className="portal-eye"><Sparkles size={34} /><span>SPIN</span></span></button>{orbitRealms.map((realm, index) => <span key={realm} className={`realm-tag realm-tag-${index + 1}`}>{realm}</span>)}<div className="run-card"><span>LAST SIGNAL</span><strong>{lastGame?.realm.toUpperCase() ?? "NO RUNS RECORDED"}</strong><small>{stats.totalGames ? `${stats.totalGames} total runs · ${stats.wins} cleared` : "Your first Realm is waiting."}</small></div></div></section>
          <footer className="launcher-footer"><span><kbd>↑</kbd><kbd>↓</kbd> NAVIGATE</span><span><kbd>ENTER</kbd> SELECT</span><span>GUEST PROFILE · LOCAL PROGRESS</span></footer>
        </motion.div>}

        {!booting && screen === "roulette" && <motion.div key="roulette" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><RouletteScreen onSelect={selectGame} onBack={() => setScreen("menu")} /></motion.div>}
        {!booting && screen === "collection" && <motion.div key="collection" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><CollectionScreen onBack={() => setScreen("menu")} onPlay={selectGame} /></motion.div>}
        {!booting && screen === "statistics" && <motion.div key="statistics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><StatisticsScreen onBack={() => setScreen("menu")} /></motion.div>}
        {!booting && screen === "credits" && <motion.div key="credits" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><CreditsScreen onBack={() => setScreen("menu")} /></motion.div>}
        {!booting && screen === "game" && currentGame && <motion.div key={`game-${currentGame.slug}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><GameRuntime game={currentGame} onMenu={() => setScreen("menu")} onRandom={() => setScreen("roulette")} /></motion.div>}
      </AnimatePresence>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </main>
  );
}
