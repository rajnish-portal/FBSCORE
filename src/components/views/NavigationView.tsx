import { Header } from "@/components/layout/Header";
import type {Overview} from "@/lib/publicFootball";

export function NavigationView({data}:{data:Overview}) {
  const { competitions, teams, players, live, results, unavailable } = data;
  return (
    <Header
      competitions={competitions}
      teams={teams}
      players={players.map(({ id, name, team }) => ({ id, name, club: team.name }))}
      fixtures={[...live,...data.upcoming,...results].map(m=>({
        id:m.id, name:m.homeTeam.name+" vs "+m.awayTeam.name, club:m.competition.name+" · "+m.kickoffUtc.slice(0,10)
      }))}
      updates={[...live, ...results].slice(0, 6).map((match) => ({
        id: match.id,
        competition: match.competition.name,
        home: match.homeTeam.name,
        away: match.awayTeam.name,
        score: `${match.homeScore ?? "–"} – ${match.awayScore ?? "–"}`,
        status: match.status === "LIVE" && match.minute != null ? `${match.minute}′` : match.status,
      }))}
      unavailable={unavailable}
    />
  );
}
