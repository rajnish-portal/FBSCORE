"use client";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  mergeMajorLeagues,
  isSupplementalCompetition,
  isSupplementalTeam,
  isSnapshotMatch,
} from "@/lib/majorLeagues";
import { loadDirectory, loadScores, type Overview } from "@/lib/publicFootball";
import { getFootballProvider } from "@/lib/providers";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { mapMatch, MATCH_SELECT } from "@/lib/providers/supabaseProvider";
import type { MatchWithRelations } from "@/lib/providers/types";
import { NavigationView } from "./views/NavigationView";
import { DashboardView } from "./views/DashboardView";
import { BoardView } from "./views/BoardView";
import { TeamView } from "./views/TeamView";
import { PlayerView } from "./views/PlayerView";
import { MatchView } from "./views/MatchView";
import { Explore } from "./Explore";
import { LeaguesClient } from "./leagues/LeaguesClient";
import { LeagueDetailClient } from "./leagues/LeagueDetailClient";
import { SportScoreAttribution } from "./ui/SportScoreAttribution";
import { ErrorState, LoadingState } from "./ui/States";

const empty: Overview = {
  competitions: [],
  teams: [],
  live: [],
  upcoming: [],
  results: [],
  standings: [],
  players: [],
  news: [],
  updated: null,
  unavailable: false,
};
async function readOverview() {
  const [directory, scores] = await Promise.all([loadDirectory(), loadScores()]);
  return mergeMajorLeagues({ ...directory, ...scores, unavailable: false });
}
export function StaticSite() {
  const path = usePathname().split("/").filter(Boolean).at(-1) ?? "";
  const id = useSearchParams().get("id");
  const [data, setData] = useState<Overview>(empty);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [detail, setDetail] = useState<{ key: string; matches: MatchWithRelations[] }>();
  async function manualRefresh() {
    try {
      setData(await readOverview());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  useEffect(() => {
    let active = true;
    async function refresh() {
      if (document.visibilityState === "hidden") return;
      try {
        const next = await readOverview();
        if (active) {
          setData(next);
          setStatus("ready");
        }
      } catch {
        if (active) setStatus("error");
      }
    }
    void refresh();
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  useEffect(() => {
    if (!id || !["matches", "teams", "leagues"].includes(path)) return;
    if (
      (path === "matches" && isSnapshotMatch(id)) ||
      (path === "leagues" && isSupplementalCompetition(id)) ||
      (path === "teams" && isSupplementalTeam(id))
    )
      return;
    let active = true;
    async function fetchDetail() {
      const db = getSupabaseBrowserClient();
      if (!db || !id) return;
      try {
        let query = db.from("matches").select(MATCH_SELECT);
        if (path === "matches") query = query.eq("id", id);
        else if (path === "leagues") query = query.eq("competition_id", id);
        else query = query.or(`home_team_id.eq.${id},away_team_id.eq.${id}`);
        const { data: rows } = await query
          .order("kickoff_utc", { ascending: false })
          .limit(50)
          .throwOnError();
        if (active) setDetail({ key: path + id, matches: rows.map(mapMatch) });
      } catch {
        if (active) setDetail({ key: path + id, matches: [] });
      }
    }
    void fetchDetail();
    return () => {
      active = false;
    };
  }, [path, id, data.updated]);
  const allMatches = [...data.live, ...data.upcoming, ...data.results];
  const fallback =
    path === "matches"
      ? allMatches.filter((m) => m.id === id)
      : path === "leagues"
        ? allMatches.filter((m) => m.competitionId === id)
        : allMatches.filter((m) => m.homeTeamId === id || m.awayTeamId === id);
  const fetched = detail?.key === path + id ? detail.matches : [];
  const matches = [...fallback, ...fetched.filter((m) => !fallback.some((f) => f.id === m.id))];
  const team = data.teams.find((t) => t.id === id),
    player = data.players.find((p) => p.id === id),
    league = data.competitions.find((c) => c.id === id);
  let content: React.ReactNode;
  if (status === "loading") content = <LoadingState rows={6} />;
  else if (status === "error" && data === empty)
    content = <ErrorState message="Football data is unavailable." onRetry={manualRefresh} />;
  else if (id && path === "matches") {
    const match = matches[0];
    content = match ? (
      <MatchView match={match} results={data.results} />
    ) : detail?.key !== path + id && !isSnapshotMatch(id) ? (
      <LoadingState />
    ) : (
      <ErrorState message="Match unavailable." />
    );
  } else if (id && path === "teams")
    content = team ? (
      <TeamView team={team} matches={matches} d={data} />
    ) : (
      <ErrorState message="Team unavailable." />
    );
  else if (id && path === "players")
    content = player ? <PlayerView p={player} /> : <ErrorState message="Player unavailable." />;
  else if (id && path === "leagues") {
    const players = data.players.filter((p) => p.competition.id === id);
    const stats = (field: "goals" | "assists") =>
      players
        .filter((p) => p[field] != null)
        .sort((a, b) => (b[field] ?? 0) - (a[field] ?? 0))
        .map((p, i) => ({
          competitionId: id,
          season: p.season,
          teamId: p.team.id,
          team: p.team,
          playerName: p.name,
          statType: field === "goals" ? ("SCORER" as const) : ("ASSIST" as const),
          value: p[field] ?? 0,
          rank: i + 1,
        }));
    content = league ? (
      <LeagueDetailClient
        key={id}
        competition={league}
        capabilities={getFootballProvider().capabilities}
        standings={data.standings.filter((r) => r.competitionId === id)}
        matches={matches}
        topScorers={stats("goals")}
        topAssists={stats("assists")}
      />
    ) : (
      <ErrorState message="Competition unavailable." />
    );
  } else if (!path) content = <DashboardView data={data} />;
  else if (path === "settings") content = <BoardView data={data} />;
  else if (path === "leagues") content = <LeaguesClient competitions={data.competitions} />;
  else {
    const kind: Record<string, string> = {
      matches: "Matches",
      teams: "Teams",
      players: "Players",
      news: "News",
      statistics: "Statistics",
      results: "Matches",
      upcoming: "Matches",
    };
    content = (
      <Explore
        initial={path === "results" ? "Finished" : path === "upcoming" ? "Upcoming" : "All"}
        refresh={manualRefresh}
        key={path}
        kind={kind[path] ?? "Matches"}
        data={data}
      />
    );
  }
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <div className="app-frame">
        <NavigationView data={data} />
        <main id="content">
          {status === "error" && data !== empty && (
            <p className="panel mb-3" role="alert">
              Refresh failed. Showing the last available data.
            </p>
          )}
          {content}
        </main>
        <footer className="app-footer">
          <span>FBScore · All times local</span>
          <SportScoreAttribution />
        </footer>
      </div>
    </>
  );
}
