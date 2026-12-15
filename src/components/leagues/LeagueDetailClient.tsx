"use client";
import { useState } from "react";
import type {
  Competition,
  MatchWithRelations,
  PlayerStatWithTeam,
  ProviderCapabilities,
  StandingRowWithTeam,
} from "@/lib/providers/types";
import { snapshotUpdated } from "@/lib/majorLeagues";
import { StandingsTable } from "./StandingsTable";
import { TopStatsTable } from "./TopStatsTable";
import { ScoreCard } from "../home/ScoreStrip";
import { MatchDate, Media } from "../home/Media";
import { Banner, Metrics, None, Pills } from "../ui/Directory";
import { SeasonStats } from "../SeasonStats";
import Link from "../ui/Link";

interface Props {
  competition: Competition;
  capabilities: ProviderCapabilities;
  standings: StandingRowWithTeam[];
  matches: MatchWithRelations[];
  topScorers: PlayerStatWithTeam[];
  topAssists: PlayerStatWithTeam[];
}
export function LeagueDetailClient({
  competition: c,
  capabilities,
  standings,
  matches,
  topScorers,
  topAssists,
}: Props) {
  const [tab, setTab] = useState("");
  const fixtures = matches
    .filter((m) => m.status !== "FT")
    .sort((a, b) => Date.parse(a.kickoffUtc) - Date.parse(b.kickoffUtc));
  const results = matches
    .filter((m) => m.status === "FT")
    .sort((a, b) => Date.parse(b.kickoffUtc) - Date.parse(a.kickoffUtc));
  const panels = new Map<string, React.ReactNode>();
  if (capabilities.standings && standings.length)
    panels.set("Standings", <SeasonStats league={c.externalId}><StandingsTable rows={standings} /></SeasonStats>);
  for (const [label, list] of [
    ["Fixtures", fixtures],
    ["Results", results],
  ] as const) {
    if (list.length)
      panels.set(
        label,
        <div className="match-grid">
          {list.map((m) => (
            <ScoreCard key={m.id} match={m} detailed />
          ))}
        </div>,
      );
  }
  if (topScorers.length)
    panels.set("Top scorers", <TopStatsTable title="Top scorers" valueLabel="Goals" rows={topScorers} />);
  if (capabilities.topAssists && topAssists.length)
    panels.set("Top assists", <TopStatsTable title="Top assists" valueLabel="Assists" rows={topAssists} />);
  if (standings.length) {
    const groups = [...new Set(standings.map((r) => r.groupName))];
    panels.set(
      "Statistics",
      <div className="tables">
        {groups.map((group) => {
          const list = standings.filter((r) => r.groupName === group);
          return (
            <section className="panel" key={group}>
              <h2>{group || "Overall"}</h2>
              <Metrics
                values={{
                  Teams: list.length,
                  "Goals scored": list.reduce((n, r) => n + r.gf, 0),
                  "Most wins": Math.max(...list.map((r) => r.won)),
                  "Most points": Math.max(...list.map((r) => r.points)),
                }}
              />
            </section>
          );
        })}
      </div>,
    );
  }
  const selected = panels.has(tab) ? tab : [...panels.keys()][0];
  const updated = snapshotUpdated(c.id);
  return (
    <section className="directory">
      <Link className="caption" href="/leagues">
        ← All competitions
      </Link>
      <Banner title={c.name} subtitle={[c.country, "Season " + c.currentSeason].filter(Boolean).join(" · ")}>
        <Media id={c.externalId} />
      </Banner>
      {c.description && <p>{c.description}</p>}
      {panels.size ? (
        <>
          <div className="tools">
            <Pills
              label="Competition details"
              value={selected}
              items={[...panels.keys()]}
              onChange={setTab}
            />
            {updated && (
              <small className="caption">
                Standings snapshot · <MatchDate date={updated} />
              </small>
            )}
          </div>
          {panels.get(selected)}
        </>
      ) : (
        <None name="competition data" />
      )}
    </section>
  );
}
