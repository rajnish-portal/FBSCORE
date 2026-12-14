import { PlayerStatWithTeam } from "@/lib/providers/types";
import { TopStatsTable } from "@/components/leagues/TopStatsTable";
import { EmptyState } from "@/components/ui/States";

export function TopScorersWidget({ rows }: { rows: PlayerStatWithTeam[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="No top scorers yet"
        description="Scorer stats for this competition will appear once synced."
      />
    );
  }

  return (
    <TopStatsTable title="Top Scorers" valueLabel="Goals" rows={rows} />
  );
}
