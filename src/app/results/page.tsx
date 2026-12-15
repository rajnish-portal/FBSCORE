import { Suspense } from "react";
import { connection } from "next/server";
import Link from "@/components/ui/Link";
import { getFootballProvider } from "@/lib/providers";
import { groupMatchesByCompetition } from "@/lib/utils/format";
import { MatchRow } from "@/components/matches/MatchRow";
import { LastUpdated } from "@/components/matches/LastUpdated";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { SportScoreAttribution } from "@/components/ui/SportScoreAttribution";

export const metadata = {
  title: "Results — FBScore",
  description: "Finished matches of the current season.",
};

async function ResultsContent() {
  await connection();
  const provider = getFootballProvider();
  const [results, latestUpdateIso] = await Promise.all([
    provider.getResultMatches(),
    provider.getLatestUpdateIso(),
  ]);
  const grouped = groupMatchesByCompetition(results);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <LastUpdated isoTimestamp={latestUpdateIso} />
        <SportScoreAttribution />
      </div>

      {grouped.length === 0 ? (
        <EmptyState
          title="No results yet"
          description="Completed matches for active competitions will appear here."
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.competitionId} className="space-y-2.5">
              <Link
                href={`/leagues/${group.competitionId}`}
                className="inline-block text-xs font-semibold uppercase tracking-wider text-muted transition-colors duration-150 hover:text-foreground"
              >
                {group.country ? `${group.country} · ` : ""}
                <span className="text-foreground">{group.competitionName}</span>
              </Link>
              <div className="space-y-2">
                {group.matches.map((match) => (
                  <MatchRow key={match.id} match={match} showEvents={false} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Results
        </h1>
        <p className="mt-1 text-xs text-muted">
          Finished matches from currently running seasons.
        </p>
      </div>

      <Suspense fallback={<LoadingState rows={5} />}>
        <ResultsContent />
      </Suspense>
    </div>
  );
}
