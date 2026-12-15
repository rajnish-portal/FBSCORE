import type { MatchWithRelations, Team, TeamLineup, LineupPlayer } from "@/lib/providers/types";
import { PlayerAvatar } from "../home/Media";

export function TeamLineupColumn({team, lineup}: {team: Team; lineup?: TeamLineup}) {
  function roster(players: LineupPlayer[]) {
    return <ul>{players.map((p,i) => (
      <li key={i} className="flex items-center gap-3 py-1.5 text-sm">
        <span className="w-6 text-center tabular-nums">{p.number ?? "–"}</span>
        <PlayerAvatar name={p.name} club={team.externalId} size={36} id={p.slug ? p.slug+"--"+team.externalId : ""} />
        <span className="min-w-0 flex-1 wrap-anywhere">{p.name || "Name unavailable"}{p.captain && " (C)"}</span>
        <small>{p.position}</small>
      </li>
    ))}</ul>;
  }
  const count = lineup?.startingXi.length ?? 0;
  return <section className="panel min-w-0">
    <h3>{team.name} {lineup?.formation}</h3>
    <p className="caption">{count
      ? `Starting XI · ${count}/11 · ${lineup?.confirmed ? "Confirmed" : "Unconfirmed"}`
      : "Starting XI unavailable for this match."}</p>
    {lineup && roster(lineup.startingXi)}
    {!!lineup?.substitutes.length && <details>
      <summary className="cursor-pointer py-2">Substitutes ({lineup.substitutes.length})</summary>
      {roster(lineup.substitutes)}
    </details>}
  </section>;
}

export function LineupView({match}: {match: MatchWithRelations}) {
  return <div className="grid gap-4 md:grid-cols-2">
    <TeamLineupColumn team={match.homeTeam} lineup={match.lineups?.home} />
    <TeamLineupColumn team={match.awayTeam} lineup={match.lineups?.away} />
  </div>;
}
