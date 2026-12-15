import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getOverview } from "@/lib/football";
import { isSupplementalCompetition } from "@/lib/majorLeagues";
import { getFootballProvider } from "@/lib/providers";
import { LeagueDetailClient } from "@/components/leagues/LeagueDetailClient";
import { LoadingState } from "@/components/ui/States";

async function LeagueDetailContent({ id }: { id: string }) {
  await connection();
  const provider = getFootballProvider();
  const overview = await getOverview();
  const supplemental = isSupplementalCompetition(id);
  const competition = supplemental
    ? overview.competitions.find((c) => c.id === id)
    : await provider.getCompetitionById(id);

  if (!competition) {
    notFound();
  }

  const stats = (field: "goals" | "assists") =>
    overview.players
      .filter((p) => p.competition.id === id && p[field] != null)
      .sort((a, b) => (b[field] ?? 0) - (a[field] ?? 0))
      .map((p, i) => ({
        competitionId: id,
        season: p.season,
        teamId: p.team.id,
        team: p.team,
        playerName: p.name,
        statType: field === "goals" ? ("SCORER" as const) : ("ASSIST" as const),
        value: p[field] ?? 0,
        rank: i + 1,
      }));
  const [standings, matches, topScorers, topAssists] = supplemental
    ? [
        overview.standings.filter((r) => r.competitionId === id),
        [...overview.live, ...overview.upcoming, ...overview.results].filter((m) => m.competitionId === id),
        stats("goals"),
        stats("assists"),
      ]
    : await Promise.all([
        provider.capabilities.standings ? provider.getStandings(competition.id) : Promise.resolve([]),
        provider.getMatchesByCompetition(competition.id),
        provider.getPlayerStats(competition.id, "SCORER"),
        provider.capabilities.topAssists
          ? provider.getPlayerStats(competition.id, "ASSIST")
          : Promise.resolve([]),
      ]);

  return (
    <LeagueDetailClient
      competition={competition}
      capabilities={provider.capabilities}
      standings={standings}
      matches={matches}
      topScorers={topScorers}
      topAssists={topAssists}
    />
  );
}

async function PageContent({ params }: { params: Promise<{ id: string }> }) {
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

export default function Page(props: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div role="status" className="rounded-3xl bg-white p-6 text-muted">
          Loading…
        </div>
      }
    >
      <PageContent {...props} />
    </Suspense>
  );
}
