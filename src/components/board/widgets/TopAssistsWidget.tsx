import { PlayerStatWithTeam } from "@/lib/providers/types";
import { TopStatsTable } from "@/components/leagues/TopStatsTable";
import { EmptyState } from "@/components/ui/States";

export function TopAssistsWidget({
  rows,
  supported,
}: {
  rows: PlayerStatWithTeam[];
  supported: boolean;
}) {
  if (!supported) {
    return (
      <EmptyState
        title="Top assists unavailable"
        description="The active data provider does not supply assist leaders."
      />
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="No top assists yet"
        description="Assist stats for this competition will appear once synced."
      />
    );
  }

  return (
    <TopStatsTable title="Top Assists" valueLabel="Assists" rows={rows} />
  );
}
