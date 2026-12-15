"use client";

import Link from "@/components/ui/Link";
import { useRef } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Radio } from "lucide-react";
import type { MatchWithRelations } from "@/lib/providers/types";
import { MatchDate, Media, TeamBadge } from "./Media";

export function ScoreCard({ match, detailed = false }: { match: MatchWithRelations; detailed?: boolean }) {
  const pending = !["FT", "HT", "LIVE"].includes(match.status);
  return (
    <Link href={`/matches/${match.id}`} className="score-card">
      <div className="score-meta">
        {detailed && <Media id={match.competition.externalId} />}
        <span className="truncate grow">{match.competition.name}</span>
        {pending ? (
          <span>
            <MatchDate date={match.kickoffUtc} /> ·{" "}
            {match.status === "SCHEDULED" ? (
              <MatchDate date={match.kickoffUtc} format="time" />
            ) : (
              match.status
            )}
          </span>
        ) : match.status === "FT" ? (
          <span>
            <MatchDate date={match.kickoffUtc} /> · FT
          </span>
        ) : (
          <span className="in-play">
            <i />
            {match.status === "HT" ? "HT" : match.minute != null ? `${match.minute}′` : "LIVE"}
          </span>
        )}
      </div>
      {[match.homeTeam, match.awayTeam].map((team, i) => (
        <div key={team.id} className="score-team">
          <TeamBadge id={team.externalId} side={i === 0 ? "home" : "away"} />
          <span className="truncate">{team.name}</span>
          {!pending && <strong>{(i === 0 ? match.homeScore : match.awayScore) ?? "–"}</strong>}
        </div>
      ))}
    </Link>
  );
}

function Scores({
  matches,
  live,
  unavailable,
}: {
  matches: MatchWithRelations[];
  live?: boolean;
  unavailable: boolean;
}) {
  const row = useRef<HTMLDivElement>(null);
  function scroll(step: number) {
    const strip = row.current;
    if (!strip) return;
    const card = strip.firstElementChild?.clientWidth ?? 0;
    const end = strip.scrollWidth - strip.clientWidth;
    const left =
      step === 1 && strip.scrollLeft >= end - 1
        ? 0
        : step === -1 && strip.scrollLeft < 1
          ? end
          : strip.scrollLeft + (card + 10) * step;
    strip.scrollTo({ left, behavior: "auto" });
  }
  return (
    <section className="score-section" data-count={Math.min(matches.length, 3)}>
      <div className="score-header">
        <h2>
          <Link href={live ? "/matches" : "/results"}>
            {live && <i />}
            {live ? "LIVE" : "RECENT RESULTS"} <ArrowUpRight size={15} aria-hidden />
          </Link>
        </h2>
        {matches.length > 1 && (
          <div className="carousel-buttons">
            <button
              aria-label={live ? "Previous live matches" : "Previous results"}
              onClick={() => scroll(-1)}
            >
              <ChevronLeft />
            </button>
            <button aria-label={live ? "Next live matches" : "Next results"} onClick={() => scroll(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {matches.length ? (
        <div ref={row} className="score-row">
          {matches.map((match) => (
            <ScoreCard key={match.id} match={match} />
          ))}
        </div>
      ) : (
        <div className="score-empty">
          <Radio size={20} aria-hidden />
          <div>
            <p>{unavailable ? "Scores unavailable" : live ? "No live matches" : "No recent results"}</p>
            <Link href="/upcoming">
              View fixtures <ArrowUpRight size={14} aria-hidden />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

export function ScoreStrip({
  live,
  results,
  unavailable,
}: {
  live: MatchWithRelations[];
  results: MatchWithRelations[];
  unavailable: boolean;
}) {
  return (
    <div className="score-strip">
      <Scores live matches={live} unavailable={unavailable} />
      <Scores matches={results} unavailable={unavailable} />
    </div>
  );
}
