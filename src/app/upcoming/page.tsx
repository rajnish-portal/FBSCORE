import { Suspense } from "react";
import { connection } from "next/server";
import { getFootballProvider } from "@/lib/providers";
import { UpcomingClient } from "@/components/matches/UpcomingClient";
import { LastUpdated } from "@/components/matches/LastUpdated";
import { LoadingState } from "@/components/ui/States";
import { SportScoreAttribution } from "@/components/ui/SportScoreAttribution";

export const metadata = {
  title: "Upcoming Fixtures — FBScore",
  description: "Football fixtures for the next 14 days in your local time.",
};

async function UpcomingContent() {
  await connection();
  const provider = getFootballProvider();
  const [matches, latestUpdateIso] = await Promise.all([
    provider.getUpcomingMatches(14),
    provider.getLatestUpdateIso(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <LastUpdated isoTimestamp={latestUpdateIso} />
        <SportScoreAttribution />
      </div>
      <UpcomingClient matches={matches} />
    </div>
  );
}

export default function UpcomingPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Upcoming Fixtures
        </h1>
        <p className="mt-1 text-xs text-muted">
          Next 14 days · Kickoff times shown in your local timezone.
        </p>
      </div>

      <Suspense fallback={<LoadingState rows={5} />}>
        <UpcomingContent />
      </Suspense>
    </div>
  );
}
