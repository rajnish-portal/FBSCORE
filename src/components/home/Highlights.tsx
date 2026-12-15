"use client";

import {snapshotUpdated} from "@/lib/majorLeagues";
import Link from "@/components/ui/Link";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, Newspaper, Shirt, Trophy } from "lucide-react";
import type { Overview, Player } from "@/lib/football";
import { MatchDate, Media } from "./Media";

type HighlightsProps = Pick<Overview, "competitions" | "standings" | "players" | "news">;

function CardHeading({ title, href, icon: Icon }: { title: string; href: string; icon: typeof Shirt }) {
  return (
    <header className="card-heading">
      <h2><span><Icon size={18} aria-hidden /></span>{title}</h2>
      <Link href={href} aria-label={`View all ${title.toLowerCase()}`}>View all <ArrowUpRight size={15} aria-hidden /></Link>
    </header>
  );
}

function Leaders({ players }: { players: Player[] }) {
  const [metric, setMetric] = useState<"goals" | "assists">("goals");
  const rows = players.filter((p) => p[metric] != null)
    .sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0)).slice(0, 5);
  return (
    <section className="highlight">
      <CardHeading title="Top players" href="/players" icon={Shirt} />
      <div className="leaders-tabs">
        <button aria-pressed={metric === "goals"} onClick={() => setMetric("goals")}>Goals</button>
        <button aria-pressed={metric === "assists"} onClick={() => setMetric("assists")}>Assists</button>
      </div>
      {!rows.length && <p className="highlight-empty">Player statistics unavailable.</p>}
      {rows.map((player) => (
        <Link key={player.id} className="leader-row" href={`/players/${player.id}`}>
          <Media type="player" src={player.photo} />
          <div className="min-w-0 grow">
            <h3 className="truncate">{player.name}</h3>
            <p className="truncate">{player.team.name} · {player.competition.name}</p>
          </div>
          <strong>{player[metric]}</strong>
        </Link>
      ))}
    </section>
  );
}

function TablePreview({ competitions, standings }: Pick<Overview, "competitions" | "standings">) {
  const [selected, setSelected] = useState("");
  const available = competitions.filter((c) => standings.some((row) => row.competitionId === c.id));
  const current = available.find((c) => c.id === selected) ?? available[0];
  const table = standings.filter((row) => row.competitionId === current?.id);
  const group = table[0]?.groupName;
  const rows = table.filter((row) => row.groupName === group).sort((a, b) => a.position - b.position);
  return (
    <section className="highlight">
      <CardHeading title="Standings" href={current ? `/leagues/${current.id}` : "/leagues"} icon={Trophy} />
      {!current ? <p className="highlight-empty">No standings available.</p> : (
        <>
          <label className="league-picker">
            <Media src={current.logoUrl} />
            <select aria-label="Select league" value={current.id} onChange={(e) => setSelected(e.target.value)}>
              {available.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden />
          </label>
          {snapshotUpdated(current.id)&&<p className="highlight-empty">Standings snapshot · <MatchDate date={snapshotUpdated(current.id)!}/></p>}
          <table className="mini-table">
            <thead><tr><th>#</th><th>{group || "Team"}</th><th>P</th><th>GD</th><th>Pts</th></tr></thead>
            <tbody>
              {rows.slice(0, 6).map((row) => (
                <tr key={row.teamId}>
                  <td>{row.position}</td>
                  <td>
                    <Link href={`/teams/${row.teamId}`}>
                      <Media src={row.team.logoUrl} /><span className="truncate">{row.team.name}</span>
                    </Link>
                  </td>
                  <td>{row.played}</td><td>{row.gd > 0 ? "+" : ""}{row.gd}</td><td>{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

export function Highlights({ competitions, standings, players, news }: HighlightsProps) {
  return (
    <div className="highlights">
      <Leaders players={players} />
      <TablePreview competitions={competitions} standings={standings} />
      <section className="highlight">
        <CardHeading title="Latest news" href="/news" icon={Newspaper} />
        {!news.length && <p className="highlight-empty">No news available.</p>}
        {news.filter((a) => a.url.startsWith("https://")).map((article) => (
          <a key={article.url} className="news-row" href={article.url} target="_blank" rel="noopener noreferrer">
            <Media type="article" src={article.image} />
            <div className="min-w-0">
              <h3 className="line-clamp-2">{article.headline}</h3>
              <p className="truncate">{article.source} · <MatchDate date={article.published} /></p>
            </div>
          </a>
        ))}
      </section>
    </div>
  );
}
