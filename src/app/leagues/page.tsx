import { Suspense } from "react";
import { connection } from "next/server";
import { getFootballProvider } from "@/lib/providers";
import { LeaguesClient } from "@/components/leagues/LeaguesClient";
import { LoadingState } from "@/components/ui/States";
import { SportScoreAttribution } from "@/components/ui/SportScoreAttribution";

export const metadata = {
  title: "Running Leagues — FBScore",
  description: "Browse and search currently running football competitions.",
};

async function LeaguesContent() {
  await connection();
  const provider = getFootballProvider();
  const competitions = await provider.getCompetitions();

  return (
    <div className="space-y-6">
      <LeaguesClient competitions={competitions} />
      <div className="flex justify-end border-t border-border pt-4">
        <SportScoreAttribution />
      </div>
    </div>
  );
}

export default function LeaguesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Running Leagues
        </h1>
        <p className="mt-1 text-xs text-muted">
          Only currently active competitions are listed.
        </p>
      </div>

      <Suspense fallback={<LoadingState rows={4} />}>
        <LeaguesContent />
      </Suspense>
    </div>
  );
}
