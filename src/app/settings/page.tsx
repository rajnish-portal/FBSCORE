import { Suspense } from "react";
import { connection } from "next/server";
import { BoardProvider } from "@/lib/board/BoardContext";
import { getOverview } from "@/lib/football";
import type { PlayerStatWithTeam, StandingRowWithTeam } from "@/lib/providers/types";
import { DashboardBoard } from "@/components/board/DashboardBoard";
import { BoardToolbar } from "@/components/layout/SlimHeader";
import { LoadingState } from "@/components/ui/States";

async function Board() {
  await connection();
  const { competitions, standings, players, live, upcoming, results, updated } = await getOverview();
  const tables: Record<string, StandingRowWithTeam[]> = {};
  for (const row of standings) (tables[row.competitionId] ??= []).push(row);

  function leaders(field: "goals" | "assists") {
    const stats: Record<string, PlayerStatWithTeam[]> = {};
    for (const player of players) {
      const value = player[field];
      if (value == null) continue;
      const competitionId = player.competition.id;
      (stats[competitionId] ??= []).push({
        competitionId, value, playerName: player.name, team: player.team,
        teamId: player.team.id, season: player.season, rank: 0,
        statType: field === "goals" ? "SCORER" : "ASSIST",
      });
    }
    for (const rows of Object.values(stats)) {
      rows.sort((a, b) => b.value - a.value).forEach((row, i) => { row.rank = i + 1; });
    }
    return stats;
  }

  return (
    <BoardProvider defaultCompetitionId={competitions[0]?.id}>
      <BoardToolbar />
      <DashboardBoard
        competitions={competitions}
        initialLive={live}
        initialUpcoming={upcoming}
        initialResults={results}
        standingsByComp={tables}
        scorersByComp={leaders("goals")}
        assistsByComp={leaders("assists")}
        supportsAssists={players.some((p) => p.assists != null)}
        initialUpdatedAt={updated}
      />
    </BoardProvider>
  );
}

export default function SettingsPage() {
  return <Suspense fallback={<LoadingState rows={6} />}><Board /></Suspense>;
}
