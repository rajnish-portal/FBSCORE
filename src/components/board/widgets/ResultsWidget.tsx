import Link from "@/components/ui/Link";
import { MatchWithRelations } from "@/lib/providers/types";
import { groupMatchesByCompetition } from "@/lib/utils/format";
import { ScoreCard } from "@/components/home/ScoreStrip";
import { EmptyState } from "@/components/ui/States";

export function ResultsWidget({ matches }: { matches: MatchWithRelations[] }) {
  const grouped = groupMatchesByCompetition(matches);

  if (grouped.length === 0) {
    return (
      <EmptyState
        title="No results yet"
        description="Finished matches for active competitions will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      {grouped.map((group) => (
        <div key={group.competitionId} className="space-y-1.5">
          <Link
            href={`/leagues/${group.competitionId}`}
            className="inline-block text-[11px] font-semibold uppercase tracking-wider text-muted hover:text-foreground"
          >
            {group.country ? `${group.country} · ` : ""}
            <span className="text-foreground">{group.competitionName}</span>
          </Link>
          <div className="space-y-1.5">
            {group.matches.map((m) => (
              <div className="widget-score" key={m.id}><ScoreCard match={m}/></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
