import { TeamLineupColumn } from "../matches/LineupView";
import { MatchDate } from "../home/Media";
import { SeasonStats } from "../SeasonStats";
import Link from "../ui/Link";
import { Banner, Metrics } from "../ui/Directory";
import { TeamBadge } from "../home/Media";
import { Person } from "../Explore";
import { ScoreCard } from "../home/ScoreStrip";
import type { Overview } from "@/lib/publicFootball";
import type { Team, MatchWithRelations } from "@/lib/providers/types";

export function Form({ id, results }: { id: string; results: MatchWithRelations[] }) {
  const games = results
    .filter(
      (m) =>
        m.status === "FT" &&
        m.homeScore != null &&
        m.awayScore != null &&
        (m.homeTeamId === id || m.awayTeamId === id),
    )
    .sort((a, b) => Date.parse(b.kickoffUtc) - Date.parse(a.kickoffUtc))
    .slice(0, 5);
  if (!games.length) return null;
  return (
    <span className="form-line">
      {games.map((m) => {
        const diff = (m.homeScore! - m.awayScore!) * (m.homeTeamId === id ? 1 : -1);
        const outcome = diff > 0 ? "W" : diff < 0 ? "L" : "D";
        return (
          <Link
            key={m.id}
            data-form={outcome}
            href={"/matches/" + m.id}
            title={m.homeTeam.name + " " + m.homeScore + " – " + m.awayScore + " " + m.awayTeam.name}
          >
            {outcome}
          </Link>
        );
      })}
    </span>
  );
}

export function TeamView({ team, matches, d }: { team: Team; matches: MatchWithRelations[]; d: Overview }) {
  const id = team.id;
  const latest = matches.filter(m => ["LIVE","HT","FT"].includes(m.status) &&
    (m.homeTeamId === id || m.awayTeamId === id))
    .sort((a,b) => Date.parse(b.kickoffUtc)-Date.parse(a.kickoffUtc))[0];
  const players = d.players.filter((p) => p.team.id === id);
  const table = d.standings.filter((r) => r.teamId === id);
  const leagues = d.competitions.filter(
    (c) => matches.some((m) => m.competitionId === c.id) || table.some((r) => r.competitionId === c.id),
  );
  return (
    <div className="directory">
      <Banner title={team.name} subtitle={team.country}>
        <TeamBadge id={team.externalId} full />
      </Banner>
      <small className="avatar-note">Original FBScore badge · Unofficial</small>
      {!!leagues.length && (
        <div className="filter-pills">
          {leagues.map((c) => (
            <Link key={c.id} href={"/leagues/" + c.id}>
              {c.name} ↗
            </Link>
          ))}
        </div>
      )}
      {matches.some((m) => m.status === "FT") && (
        <div className="spread panel">
          <h2>Recent form</h2>
          <Form id={id} results={matches} />
        </div>
      )}
      {table.map((r) => (
        <section className="panel" key={r.competitionId + r.groupName}>
          <h2>
            {leagues.find((c) => c.id === r.competitionId)?.name} · {r.groupName || "Standings"}
          </h2>
          <SeasonStats league={leagues.find(c=>c.id===r.competitionId)?.externalId} team={team.name}><Metrics
            values={{
              Position: r.position,
              Played: r.played,
              Wins: r.won,
              Draws: r.drawn,
              Losses: r.lost,
              "Goal difference": r.gd,
              Points: r.points,
            }}
          /></SeasonStats>
        </section>
      ))}
      {latest && <section className="panel">
        <h2>{latest.status === "FT" ? "Last match" : "Live match"} · Starting XI</h2>
        <Link href={"/matches/"+latest.id}>{latest.homeTeam.name} vs {latest.awayTeam.name} · <MatchDate date={latest.kickoffUtc} /> ↗</Link>
        <TeamLineupColumn team={team} lineup={latest.lineups?.[latest.homeTeamId === id ? "home" : "away"]} />
      </section>}
      {["Fixtures", "Recent results"].map((title, i) => {
        const list = matches
          .filter((m) => (i ? m.status === "FT" : m.status !== "FT"))
          .sort((a, b) => (i ? -1 : 1) * (Date.parse(a.kickoffUtc) - Date.parse(b.kickoffUtc)));
        return (
          <section key={title} className="panel">
            <h2>{title}</h2>
            {!list.length ? (
              <p className="caption">No {title.toLowerCase()} in the feed.</p>
            ) : (
              <div className="match-grid">
                {list.map((m) => (
                  <ScoreCard match={m} key={m.id} detailed />
                ))}
              </div>
            )}
          </section>
        );
      })}
      <h2 className="section-title">Squad · players with recorded stats</h2>
      {players.length ? (
        <div className="entity-grid">
          {players.map((p) => (
            <Person key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <p className="panel caption">No player records available.</p>
      )}
    </div>
  );
}
