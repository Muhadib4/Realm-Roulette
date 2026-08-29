"use client";

import { Award, BarChart3, Clock3, RotateCcw, Trophy } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { getGame, playableGames } from "@/src/games/registry";
import { useRealmStore } from "@/src/stores/use-realm-store";

export function StatisticsScreen({ onBack }: { onBack: () => void }) {
  const stats = useRealmStore((state) => state.stats);
  const reset = useRealmStore((state) => state.resetProgress);
  const winRate = stats.totalGames ? Math.round((stats.wins / stats.totalGames) * 100) : 0;
  const achievements = [{ label: "FIRST RUN", done: stats.totalGames >= 1 }, { label: "WANDERER", done: stats.playedRealms.length >= 3 }, { label: "MULTIVERSE", done: stats.playedRealms.length >= playableGames.length }];
  return <section className="stats-screen"><header className="subpage-header"><button className="back-button" onClick={onBack}>← MAIN MENU</button><div><p>GUEST PROFILE</p><h1>RUN TELEMETRY</h1></div><AlertDialog><AlertDialogTrigger asChild><button className="reset-button"><RotateCcw /> RESET</button></AlertDialogTrigger><AlertDialogContent className="reset-dialog"><AlertDialogHeader><AlertDialogTitle>Reset local progress?</AlertDialogTitle><AlertDialogDescription>This removes run history, high scores, favorites, and exclusions from this device. Audio and accessibility settings will remain.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep progress</AlertDialogCancel><AlertDialogAction onClick={reset}>Reset progress</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></header>
    <div className="stat-hero"><div><BarChart3 /><span>TOTAL RUNS<strong>{stats.totalGames}</strong></span></div><div><Trophy /><span>WINS<strong>{stats.wins}</strong></span></div><div><Award /><span>WIN RATE<strong>{winRate}%</strong></span></div><div><Clock3 /><span>TOTAL SCORE<strong>{stats.totalScore.toLocaleString()}</strong></span></div></div>
    <div className="stats-columns"><article><h2>RECENT SIGNALS</h2>{stats.recentGames.length ? stats.recentGames.map((run) => <div className="recent-run" key={run.at}><span><i style={{ background: getGame(run.slug)?.accent }} />{getGame(run.slug)?.realm}</span><strong>{run.score.toLocaleString()}</strong><small>{run.won ? "CLEARED" : "FAILED"}</small></div>) : <div className="empty-state">No run data yet. Enter the roulette to begin.</div>}</article><article><h2>ACHIEVEMENTS</h2>{achievements.map((achievement) => <div key={achievement.label} className={`achievement ${achievement.done ? "unlocked" : ""}`}><Award /><span><strong>{achievement.label}</strong><small>{achievement.done ? "UNLOCKED" : "LOCKED"}</small></span></div>)}</article></div>
  </section>;
}
