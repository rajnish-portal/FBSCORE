import { Suspense } from "react";
import { connection } from "next/server";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {getOverview} from "@/lib/football";
import {isSupplementalCompetition,snapshotUpdated} from "@/lib/majorLeagues";
import { getFootballProvider } from "@/lib/providers";
import { LeagueDetailClient } from "@/components/leagues/LeagueDetailClient";
import { LoadingState } from "@/components/ui/States";
import { SportScoreAttribution } from "@/components/ui/SportScoreAttribution";

async function LeagueDetailContent({ id }: { id: string }) {
  await connection();
  const provider = getFootballProvider();
  const overview=await getOverview();
  const supplemental=isSupplementalCompetition(id);
  const competition = supplemental?overview.competitions.find(c=>c.id===id):await provider.getCompetitionById(id);

  if (!competition) {
    notFound();
  }

  const stats=(field:"goals"|"assists")=>overview.players.filter(p=>p.competition.id===id&&p[field]!=null)
    .sort((a,b)=>(b[field]??0)-(a[field]??0)).map((p,i)=>({competitionId:id,season:p.season,teamId:p.team.id,team:p.team,playerName:p.name,statType:field==="goals"?"SCORER" as const:"ASSIST" as const,value:p[field]??0,rank:i+1}));
  const [standings, matches, topScorers, topAssists] = supplemental?[overview.standings.filter(r=>r.competitionId===id),[...overview.live,...overview.upcoming,...overview.results].filter(m=>m.competitionId===id),stats("goals"),stats("assists")]:await Promise.all([
    provider.capabilities.standings
      ? provider.getStandings(competition.id)
      : Promise.resolve([]),
    provider.getMatchesByCompetition(competition.id),
    provider.getPlayerStats(competition.id, "SCORER"),
    provider.capabilities.topAssists
      ? provider.getPlayerStats(competition.id, "ASSIST")
      : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/leagues"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-muted transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All leagues</span>
          </Link>
          <SportScoreAttribution />
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            {competition.country ? `${competition.country} · ` : ""}Season{" "}
            {competition.currentSeason}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {competition.name}
          </h1>
          {snapshotUpdated(id)&&<p className="text-xs text-muted">Standings snapshot · {snapshotUpdated(id)?.slice(0,10)}</p>}
          {competition.description && (
            <p className="mt-1 text-xs text-muted">
              {competition.description}
            </p>
          )}
        </div>
      </div>

      <LeagueDetailClient
        capabilities={provider.capabilities}
        standings={standings}
        matches={matches}
        topScorers={topScorers}
        topAssists={topAssists}
      />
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
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <LoadingState rows={5} />
        </div>
      }
    >
      <LeagueDetailContent id={id} />
    </Suspense>
  );
}

export default function Page(props:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<div role="status" className="rounded-3xl bg-white p-6 text-muted">Loading…</div>}><PageContent {...props}/></Suspense>;
}
