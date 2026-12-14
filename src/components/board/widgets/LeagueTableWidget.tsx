import { StandingRowWithTeam } from "@/lib/providers/types";
import { StandingsTable } from "@/components/leagues/StandingsTable";
import { EmptyState } from "@/components/ui/States";

export function LeagueTableWidget({
  rows,
}: {
  rows: StandingRowWithTeam[];
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="No table synced yet"
        description="Standings for this competition will appear once synced."
      />
    );
  }

  return <StandingsTable rows={rows} />;
}
