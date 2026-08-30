"use client";

import { Ban, Heart, Play, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { gameRegistry } from "@/src/games/registry";
import type { GameDefinition, GameGenre } from "@/src/games/types";
import { useRealmStore } from "@/src/stores/use-realm-store";

interface CollectionScreenProps { onBack: () => void; onPlay: (game: GameDefinition) => void; }

export function CollectionScreen({ onBack, onPlay }: CollectionScreenProps) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState<"All" | GameGenre>("All");
  const favorites = useRealmStore((state) => state.favorites);
  const excluded = useRealmStore((state) => state.excluded);
  const toggleFavorite = useRealmStore((state) => state.toggleFavorite);
  const toggleExcluded = useRealmStore((state) => state.toggleExcluded);
  const stats = useRealmStore((state) => state.stats);
  const genres: ("All" | GameGenre)[] = ["All", "Fantasy", "Racing", "Survival", "Pixel", "Action", "Relaxing"];
  const filtered = useMemo(() => gameRegistry.filter((game) => (genre === "All" || game.genre === genre) && `${game.realm} ${game.miniGame}`.toLowerCase().includes(query.toLowerCase())), [genre, query]);
  return (
    <section className="archive-screen">
      <header className="subpage-header"><button className="back-button" onClick={onBack}>← MAIN MENU</button><div><p>REALM ARCHIVE</p><h1>THE COLLECTION</h1></div><span>{gameRegistry.filter((game) => game.status === "playable").length} PLAYABLE / {gameRegistry.length} TOTAL</span></header>
      <div className="archive-tools"><label><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a Realm…" /></label><div>{genres.map((item) => <button key={item} className={genre === item ? "active" : ""} onClick={() => setGenre(item)}>{item}</button>)}</div></div>
      <div className="realm-grid">
        {filtered.map((game, index) => <article key={game.slug} className={`realm-card ${game.status}`} style={{ "--realm-accent": game.accent } as React.CSSProperties}>
          <div className="realm-card-top"><span>{String(index + 1).padStart(2, "0")}</span><span className="status-dot">{game.status}</span></div>
          <Sparkles className="card-sigil" />
          <small>{game.genre} · {game.difficulty}</small><h2>{game.realm}</h2><h3>{game.miniGame}</h3><p>{game.description}</p>
          <div className="realm-control-list">{game.controls.slice(0, 3).map((control) => <kbd key={control}>{control}</kbd>)}</div>
          <div className="realm-record"><span>BEST <strong>{stats.bestScores[game.slug]?.toLocaleString() ?? "—"}</strong></span><span>RANK <strong>{stats.bestRanks[game.slug] ?? "—"}</strong></span><span>RUNS <strong>{stats.playCounts[game.slug] ?? 0}</strong></span></div>
          <div className="realm-card-actions"><button className={favorites.includes(game.slug) ? "active" : ""} onClick={() => toggleFavorite(game.slug)} aria-label={`Favorite ${game.realm}`}><Heart /></button><button className={excluded.includes(game.slug) ? "active ban" : ""} onClick={() => toggleExcluded(game.slug)} disabled={game.status !== "playable"} aria-label={`Exclude ${game.realm} from roulette`}><Ban /></button><button className="launch-realm" disabled={game.status !== "playable"} onClick={() => onPlay(game)}><Play /> {game.status === "playable" ? "PLAY" : "PLANNED"}</button></div>
        </article>)}
      </div>
    </section>
  );
}
