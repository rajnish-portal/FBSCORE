import { Photo } from "@/components/ui/Photo";
import {getOverview} from "@/lib/football";
import {MatchRow} from "@/components/matches/MatchRow";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getFootballProvider } from "@/lib/providers";
import { EventTimeline } from "@/components/matches/EventTimeline";
import { LineupView } from "@/components/matches/LineupView";
import { LastUpdated } from "@/components/matches/LastUpdated";
import { LocalTime } from "@/components/ui/LocalTime";
import { LoadingState } from "@/components/ui/States";
import { SportScoreAttribution } from "@/components/ui/SportScoreAttribution";

async function MatchDetailContent({ id }: { id: string }) {
  await connection();
  const provider = getFootballProvider();
  const match = await provider.getMatchById(id);

  if (!match) {
    notFound();
  }

  const prior=(await getOverview()).results.filter(r=>r.id!==id&&r.kickoffUtc<match.kickoffUtc&&[r.homeTeamId,r.awayTeamId].includes(match.homeTeamId)&&[r.homeTeamId,r.awayTeamId].includes(match.awayTeamId));
  const isLive = match.status === "LIVE";
  const isHt = match.status === "HT";
  const hasScore = isLive || isHt || match.status === "FT";

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/leagues/${match.competition.id}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-muted transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {match.competition.name}
            {match.round ? ` · ${match.round}` : ""}
          </span>
        </Link>
        <LastUpdated isoTimestamp={match.updatedAt} />
      </div>

      {/* Scoreboard */}
      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-center gap-2">
          {isLive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-live/15 px-3 py-1 font-mono text-xs font-semibold text-live">
              <span
                className="h-2 w-2 rounded-full bg-live"
                aria-hidden="true"
              />
              <span>LIVE {match.minute ? `${match.minute}'` : ""}</span>
            </span>
          )}
          {isHt && (
            <span className="rounded-full bg-amber-500/15 px-3 py-1 font-mono text-xs font-semibold text-amber-800">
              HALF TIME
            </span>
          )}
          {match.status === "FT" && (
            <span className="rounded-full border border-border bg-background px-3 py-1 font-mono text-xs text-muted">
              FULL TIME
            </span>
          )}
          {match.status === "PST" && (
            <span className="rounded-full bg-amber-500/15 px-3 py-1 font-mono text-xs text-amber-800">
              POSTPONED
            </span>
          )}
          {match.status === "CANC" && (
            <span className="rounded-full bg-live/15 px-3 py-1 font-mono text-xs text-live">
              CANCELLED
            </span>
          )}
          {match.status === "SCHEDULED" && (
            <span className="rounded-full border border-border bg-background px-3 py-1">
              <LocalTime utcIso={match.kickoffUtc} />
            </span>
          )}
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground sm:text-xl">
              <Link className="flex flex-col items-center gap-3 break-words" href={"/teams/"+match.homeTeam.id}><Photo size={58} src={match.homeTeam.logoUrl}/>{match.homeTeam.name}</Link>
            </p>
            <p className="font-mono text-xs text-muted">
              {match.homeTeam.shortName}
            </p>
          </div>

          <div className="font-mono text-3xl font-bold tabular-nums text-foreground sm:text-5xl">
            {hasScore
              ? `${match.homeScore ?? "–"} - ${match.awayScore ?? "–"}`
              : "vs"}
          </div>

          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground sm:text-xl">
              <Link className="flex flex-col items-center gap-3 break-words" href={"/teams/"+match.awayTeam.id}><Photo size={58} src={match.awayTeam.logoUrl}/>{match.awayTeam.name}</Link>
            </p>
            <p className="font-mono text-xs text-muted">
              {match.awayTeam.shortName}
            </p>
          </div>
        </div>

        {match.venue && (
          <p className="mt-6 text-center text-xs text-muted">{match.venue}</p>
        )}
      </section>

      {!!match.statistics?.length&&<section className="space-y-4 rounded-3xl bg-white p-6"><h2 className="text-xl font-semibold">Match statistics</h2>{match.statistics.map(stat=><div key={stat.label}>
        <div className="flex justify-between gap-3 text-sm"><b>{stat.home}{stat.suffix}</b>{stat.label}<b>{stat.away}{stat.suffix}</b></div>
        <div className="mt-2 flex h-2 gap-1 overflow-hidden rounded-full bg-background"><div className="bg-blue-500" style={{flex:stat.home}}/><div className="bg-lime" style={{flex:stat.away}}/></div>
      </div>)}</section>}
      {prior.length>0&&<section><h2 className="mb-3 text-xl font-semibold">Head to head</h2>{prior.map(m=><MatchRow key={m.id} match={m}/>)}</section>}
      {/* Hide events section if provider/match has no events */}
      {provider.capabilities.events && match.events.length > 0 && (
        <EventTimeline
          events={match.events}
          homeTeamId={match.homeTeam.id}
          homeTeamName={match.homeTeam.name}
          awayTeamName={match.awayTeam.name}
        />
      )}

      {/* Hide lineups section if provider or match doesn't have them */}
      {provider.capabilities.lineups && match.lineups && (
        <LineupView
          homeTeamName={match.homeTeam.name}
          awayTeamName={match.awayTeam.name}
          homeLineup={match.lineups.home}
          awayLineup={match.lineups.away}
        />
      )}

      <div className="flex justify-end border-t border-border pt-4">
        <SportScoreAttribution />
      </div>
    </div>
  );
}

async function PageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <LoadingState rows={4} />
        </div>
      }
    >
      <MatchDetailContent id={id} />
    </Suspense>
  );
}

export default function Page(props:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<div role="status" className="rounded-3xl bg-white p-6 text-muted">Loading…</div>}><PageContent {...props}/></Suspense>;
}
