"use client";
import { useState } from "react";
import Link from "../ui/Link";
import { Pills } from "../ui/Directory";
import { MatchDate, Media } from "../home/Media";
import { ScoreCard } from "../home/ScoreStrip";
import { EventTimeline } from "../matches/EventTimeline";
import { LineupView } from "../matches/LineupView";
import { LastUpdated } from "../matches/LastUpdated";
import { Form } from "./TeamView";
import { Bars } from "./Statistics";
import type { MatchWithRelations } from "@/lib/providers/types";

export function MatchView({
  match: m,
  results,
}: {
  match: MatchWithRelations;
  results: MatchWithRelations[];
}) {
  const [tab, select] = useState("Overview");
  const earlier = results.filter((r) => r.id !== m.id && Date.parse(r.kickoffUtc) < Date.parse(m.kickoffUtc));
  const prior = earlier.filter(
    (r) =>
      [r.homeTeamId, r.awayTeamId].includes(m.homeTeamId) &&
      [r.homeTeamId, r.awayTeamId].includes(m.awayTeamId),
  );
  const live = m.status === "LIVE" || m.status === "HT";
  const status = {
    LIVE: m.minute != null ? m.minute + "′" : "LIVE",
    HT: "Half time",
    FT: "Full time",
    SCHEDULED: "Kickoff",
    PST: "Postponed",
    CANC: "Cancelled",
  }[m.status];
  const panels = new Map<string, React.ReactNode>();
  panels.set(
    "Overview",
    <>
      <section className="panel">
        <h2>Match details</h2>
        <p className="caption">
          <MatchDate date={m.kickoffUtc} format="full" /> · <MatchDate date={m.kickoffUtc} format="time" />{" "}
          {m.venue && " · " + m.venue}
        </p>
        {[m.homeTeam, m.awayTeam].map(
          (t) =>
            earlier.some((r) => [r.homeTeamId, r.awayTeamId].includes(t.id)) && (
              <div key={t.id} className="spread mt-4 text-sm">
                {t.name} · recent form <Form id={t.id} results={earlier} />
              </div>
            ),
        )}
      </section>
      {!!m.statistics?.length && (
        <section className="comparison">
          <h2>Match statistics</h2>
          <Bars rows={m.statistics.map((s) => [s.label, s.home, s.away, s.suffix])} />
        </section>
      )}
    </>,
  );
  if (m.events.length)
    panels.set(
      "Timeline",
      <EventTimeline
        events={m.events}
        homeTeamId={m.homeTeam.id}
        homeTeamName={m.homeTeam.name}
        awayTeamName={m.awayTeam.name}
      />,
    );
  if (m.lineups)
    panels.set(
      "Lineups",
      <LineupView
        homeTeamName={m.homeTeam.name}
        awayTeamName={m.awayTeam.name}
        homeLineup={m.lineups.home}
        awayLineup={m.lineups.away}
      />,
    );
  if (prior.length)
    panels.set(
      "Head to head",
      <div className="match-grid">
        {prior.map((r) => (
          <ScoreCard key={r.id} match={r} detailed />
        ))}
      </div>,
    );
  const selected = panels.has(tab) ? tab : "Overview";
  return (
    <article className="directory">
      <section className="scoreboard">
        <h1>
          <Link href={"/leagues/" + m.competitionId}>
            {m.competition.name}
            {m.round && " · " + m.round} ↗
          </Link>
        </h1>
        <div className="focus-score">
          <Link className="focus-club" href={"/teams/" + m.homeTeamId}>
            <Media src={m.homeTeam.logoUrl} />
            <span>{m.homeTeam.name}</span>
          </Link>
          <div className="focus-numbers">
            <strong>
              {live || m.status === "FT" ? (
                (m.homeScore ?? "–") + " – " + (m.awayScore ?? "–")
              ) : m.status === "SCHEDULED" ? (
                <MatchDate date={m.kickoffUtc} format="time" />
              ) : (
                "vs"
              )}
            </strong>
            <span>
              {live && <i />}
              {status}
            </span>
          </div>
          <Link className="focus-club" href={"/teams/" + m.awayTeamId}>
            <Media src={m.awayTeam.logoUrl} />
            <span>{m.awayTeam.name}</span>
          </Link>
        </div>
      </section>
      <div className="spread">
        {panels.size > 1 && (
          <Pills label="Match details" items={[...panels.keys()]} value={selected} onChange={select} />
        )}
        <LastUpdated isoTimestamp={m.updatedAt} live={live} />
      </div>
      {panels.get(selected)}
    </article>
  );
}
