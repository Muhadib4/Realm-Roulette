"use client";

import { CalendarDays, Compass, Heart, Shuffle, Sparkles, Zap } from "lucide-react";
import { motion } from "framer-motion";
import type { RouletteMode } from "@/src/systems/roulette/selector";
import { useRealmStore } from "@/src/stores/use-realm-store";

interface PlayModeScreenProps {
  onRoulette: (mode: RouletteMode) => void;
  onChoose: () => void;
  onQuick: () => void;
  onBack: () => void;
}

export function PlayModeScreen({ onRoulette, onChoose, onQuick, onBack }: PlayModeScreenProps) {
  const favorites = useRealmStore((state) => state.favorites);
  return (
    <section className="mode-select-screen">
      <header className="subpage-header">
        <button className="back-button" onClick={onBack}>← MAIN MENU</button>
        <div><p>SELECT PLAY PROTOCOL</p><h1>HOW WILL YOU ENTER?</h1></div>
        <span>5 ACTIVE SIGNALS</span>
      </header>
      <div className="mode-grid">
        <motion.button className="mode-card mode-random" whileHover={{ y: -7 }} onClick={() => onRoulette("random")}>
          <span>01 / PRIMARY PROTOCOL</span><Shuffle /><h2>RANDOM REALM</h2>
          <p>The full cinematic spin. The protocol builds a fair pool, prevents immediate repeats, then locks one Realm.</p>
          <strong>OPEN THE ROULETTE →</strong>
        </motion.button>
        <motion.button className="mode-card" whileHover={{ y: -7 }} onClick={onChoose}>
          <span>02 / MANUAL SIGNAL</span><Compass /><h2>CHOOSE REALM</h2>
          <p>Browse playable worlds, inspect controls and records, then open the exact Realm you want.</p>
          <strong>OPEN REALM INDEX →</strong>
        </motion.button>
        <motion.button className="mode-card" whileHover={{ y: -7 }} onClick={onQuick}>
          <span>03 / RAPID DEPLOY</span><Zap /><h2>QUICK PLAY</h2>
          <p>Skip the ceremony and launch a fair random playable Realm immediately.</p>
          <strong>DEPLOY NOW →</strong>
        </motion.button>
        <motion.button className="mode-card" whileHover={{ y: -7 }} onClick={() => onRoulette("favorites")} disabled={!favorites.length}>
          <span>04 / PERSONAL POOL</span><Heart /><h2>FAVORITES</h2>
          <p>{favorites.length ? "Randomize across your " + favorites.length + " favorite signal" + (favorites.length === 1 ? "." : "s.") : "Favorite a playable Realm in Collection or Choose Realm to activate this pool."}</p>
          <strong>{favorites.length ? "SPIN FAVORITES →" : "NO FAVORITES YET"}</strong>
        </motion.button>
        <motion.button className="mode-card mode-daily" whileHover={{ y: -7 }} onClick={() => onRoulette("daily")}>
          <span>05 / SHARED SEED</span><CalendarDays /><h2>DAILY REALM</h2>
          <p>One deterministic Realm per UTC day. Guest play works with no account or network request.</p>
          <strong>TODAY&apos;S SIGNAL →</strong>
        </motion.button>
      </div>
      <div className="mode-footer"><Sparkles /> FAIR ODDS · LOCAL PROGRESS · NO WAGERS OR PURCHASES</div>
    </section>
  );
}
