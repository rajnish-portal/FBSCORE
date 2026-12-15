import Link from "@/components/ui/Link";
import { MatchWithRelations } from "@/lib/providers/types";
import { groupMatchesByCompetition } from "@/lib/utils/format";
import { ScoreCard } from "@/components/home/ScoreStrip";
import { EmptyState } from "@/components/ui/States";

export function LiveMatchesWidget({
  matches,
  flashedIds,
}: {
  matches: MatchWithRelations[];
  flashedIds: Set<string>;
}) {
  const grouped = groupMatchesByCompetition(matches);

  if (grouped.length === 0) {
    return (
      <EmptyState
        title="No live matches right now"
        description="In-play matches will appear here automatically via Realtime."
      />
    );
  }

  return (
    <div className="space-y-4">
      {grouped.map((group) => (
        <div key={group.competitionId} className="space-y-2">
          <Link
            href={`/leagues/${group.competitionId}`}
            className="inline-block text-[11px] font-semibold uppercase tracking-wider text-muted hover:text-foreground"
          >
            {group.country ? `${group.country} · ` : ""}
            <span className="text-foreground">{group.competitionName}</span>
          </Link>
          <div className="space-y-1.5">
            {group.matches.map((match) => (
              <div key={match.id} className={flashedIds.has(match.id)?"widget-score animate-goal-flash":"widget-score"}><ScoreCard match={match}/></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
