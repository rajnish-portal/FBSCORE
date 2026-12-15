"use client";

import Image from "next/image";
import Link from "@/components/ui/Link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import type { MatchWithRelations, Team } from "@/lib/providers/types";
import { Photo } from "../ui/Photo";
import { MatchDate, TeamBadge } from "./Media";

function Club({ team, side }: { team: Team; side: "home" | "away" }) {
  return (
    <Link className="focus-club" href={`/teams/${team.id}`}>
      <TeamBadge id={team.externalId} side={side} />
      <span>{team.name}</span>
    </Link>
  );
}

function MatchFocus({ matches }: { matches: MatchWithRelations[] }) {
  const [selected, setSelected] = useState<string>();
  const index = Math.max(0, matches.findIndex((m) => m.id === selected));
  const match = matches[index];
  if (!match) return null;
  const switchMatch = (step: number) => setSelected(matches[(index + step + matches.length) % matches.length].id);
  const isLive = match.status === "LIVE" || match.status === "HT";
  const scheduled = match.status === "SCHEDULED";
  const stats = match.statistics?.slice(0, 2) ?? [];
  const goals = match.events.filter((event) =>
    ["GOAL", "PENALTY", "OWN_GOAL"].includes(event.type)
  ).sort((a, b) => a.minute - b.minute);

  return (
    <section className="focus-panel" aria-label="Featured matches">
      <div className="focus-top">
        <div className="min-w-0">
          <h2>Match focus</h2>
          <Link className="focus-league" href={`/leagues/${match.competition.id}`}>
            <Photo id={match.competition.externalId} size={21} />
            <span className="truncate">{match.competition.name}</span>
          </Link>
        </div>
        {matches.length > 1 && (
          <div className="carousel-buttons">
            <button aria-label="Previous featured match" onClick={() => switchMatch(-1)}><ChevronLeft /></button>
            <button aria-label="Next featured match" onClick={() => switchMatch(1)}><ChevronRight /></button>
          </div>
        )}
      </div>
      <div className="focus-score" aria-live="polite" aria-atomic="true">
        <Club team={match.homeTeam} side="home" />
        <Link href={`/matches/${match.id}`} className="focus-numbers">
          <strong>
            {scheduled ? <MatchDate date={match.kickoffUtc} format="time" />
              : <>{match.homeScore ?? "–"} <span>–</span> {match.awayScore ?? "–"}</>}
          </strong>
          <span>
            {isLive ? <><i />LIVE {match.status === "HT" ? "HT" : match.minute != null && `${match.minute}′`}</>
              : <>{match.status === "FT" && "FT · "}<MatchDate date={match.kickoffUtc} /></>}
          </span>
        </Link>
        <Club team={match.awayTeam} side="away" />
      </div>
      {stats.length > 0 && (
        <dl className="focus-stats">
          {stats.map(({ label, home, away, suffix }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <span>{home}{suffix}</span><span>{away}{suffix}</span>
                <div aria-hidden className="comparison-track">
                  <span style={{ width: home + away ? `${home * 100 / (home + away)}%` : 0 }} />
                  <span style={{ width: home + away ? `${away * 100 / (home + away)}%` : 0 }} />
                </div>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="focus-bottom">
        {!stats.length && goals.length ? (
          <div className="focus-goals">
            <small>Goal times</small>
            <div>{goals.slice(0, 6).map((g) => (
              <span key={g.id} title={g.playerName}>{g.minute}{g.extraMinute ? `+${g.extraMinute}` : ""}′</span>
            ))}</div>
          </div>
        ) : (
          <span className="focus-location">
            {match.venue ? <><MapPin size={16} aria-hidden />{match.venue}</>
              : <><CalendarDays size={16} aria-hidden /><MatchDate date={match.kickoffUtc} format="full" /></>}
          </span>
        )}
        <Link className="focus-link pill" href={`/matches/${match.id}`}>Match details <ArrowUpRight size={17} aria-hidden /></Link>
      </div>
    </section>
  );
}

export function HeroSection({ matches, liveCount, today }: {
  matches: MatchWithRelations[];
  liveCount: number;
  today: string;
}) {
  return (
    <div className={`dashboard-lead${matches.length ? "" : " single"}`}>
      <section className="dashboard-hero">
        <Image src={(process.env.NEXT_PUBLIC_PAGES_PATH ?? "") + "/footballer.png"} alt="" unoptimized fill fetchPriority="high" loading="eager" />
        <div className="hero-intro">
          <p><CalendarDays size={16} aria-hidden /><MatchDate date={today} format="full" /></p>
          <h1>Your Matchday<br />Starts Here.</h1>
        </div>
        <Link className="hero-link" href="/matches">
          {liveCount ? `Live matches (${liveCount})` : "Explore matches"}
          <span><ArrowRight size={18} aria-hidden /></span>
        </Link>
      </section>
      <MatchFocus matches={matches} />
    </div>
  );
}
