"use client";

import { Award, BarChart3, Clock3, Flame, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { getGame, playableGames } from "@/src/games/registry";
import { useRealmStore } from "@/src/stores/use-realm-store";

export function StatisticsScreen({ onBack }: { onBack: () => void }) {
  const stats = useRealmStore((state) => state.stats);
  const reset = useRealmStore((state) => state.resetProgress);
  const winRate = stats.totalGames ? Math.round((stats.wins / stats.totalGames) * 100) : 0;
  const mostPlayedSlug = Object.entries(stats.playCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const masterySlug = Object.entries(stats.mastery).sort((a, b) => b[1] - a[1])[0]?.[0];
  const highRanks = Object.values(stats.bestRanks).filter((rank) => ["S", "SS", "SSS"].includes(rank)).length;
  const achievements = [
    { label: "FIRST SIGNAL", detail: "Complete one run", done: stats.totalGames >= 1 },
    { label: "MULTIVERSE WALKER", detail: "Play every active Realm", done: stats.playedRealms.length >= playableGames.length },
    { label: "CHAIN REACTION", detail: "Reach a 10 action combo", done: stats.longestCombo >= 10 },
    { label: "S-RANK COLLECTOR", detail: "Earn three S-or-better records", done: highRanks >= 3 },
  ];
  return <section className="stats-screen"><header className="subpage-header"><button className="back-button" onClick={onBack}>← MAIN MENU</button><div><p>GUEST PROFILE // SAVE V2</p><h1>RUN TELEMETRY</h1></div><AlertDialog><AlertDialogTrigger asChild><button className="reset-button"><RotateCcw /> RESET</button></AlertDialogTrigger><AlertDialogContent className="reset-dialog"><AlertDialogHeader><AlertDialogTitle>Reset local progress?</AlertDialogTitle><AlertDialogDescription>This removes run history, high scores, ranks, mastery, favorites, and exclusions from this device. Settings remain.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep progress</AlertDialogCancel><AlertDialogAction onClick={reset}>Reset progress</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></header>
    <div className="stat-hero stat-hero-2"><div><BarChart3 /><span>TOTAL RUNS<strong>{stats.totalGames}</strong></span></div><div><Trophy /><span>VICTORIES<strong>{stats.wins}</strong></span></div><div><Award /><span>WIN RATE<strong>{winRate}%</strong></span></div><div><Clock3 /><span>PLAYTIME<strong>{Math.floor(stats.totalPlaytime / 60)}m {Math.round(stats.totalPlaytime % 60)}s</strong></span></div><div><Flame /><span>LONGEST COMBO<strong>{stats.longestCombo}</strong></span></div><div><Sparkles /><span>S+ RECORDS<strong>{highRanks}</strong></span></div></div>
    <div className="profile-highlights"><span>MOST PLAYED<strong>{getGame(mostPlayedSlug ?? "")?.realm ?? "—"}</strong></span><span>HIGHEST MASTERY<strong>{getGame(masterySlug ?? "")?.realm ?? "—"}</strong></span><span>TOTAL SCORE<strong>{stats.totalScore.toLocaleString()}</strong></span></div>
    <div className="stats-columns"><article><h2>RECENT SIGNALS</h2>{stats.recentGames.length ? stats.recentGames.map((run) => <div className="recent-run" key={run.at}><span><i style={{ background: getGame(run.slug)?.accent }} />{getGame(run.slug)?.realm}<b>{run.rank}</b></span><strong>{run.score.toLocaleString()}</strong><small>{run.won ? "CLEARED" : "ENDED"} · {run.duration}s</small></div>) : <div className="empty-state">No run data yet. Open a play protocol to begin.</div>}</article><article><h2>ACHIEVEMENTS</h2>{achievements.map((achievement) => <div key={achievement.label} className={"achievement " + (achievement.done ? "unlocked" : "")}><Award /><span><strong>{achievement.label}</strong><small>{achievement.done ? "UNLOCKED" : achievement.detail}</small></span></div>)}</article></div>
  </section>;
}
