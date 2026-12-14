import {matchDetails} from "./details";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  Competition,
  FootballProvider,
  MatchEvent,
  MatchStatus,
  MatchWithRelations,
  PlayerStatWithTeam,
  ProviderCapabilities,
  ProviderName,
  StandingRowWithTeam,
  Team,
} from "@/lib/providers/types";

type DbRow = Record<string, unknown>;

export function mapCompetition(row: DbRow): Competition {
  return {
    id: String(row.id),
    provider: String(row.provider),
    externalId: String(row.external_id),
    name: String(row.name),
    country: String(row.country ?? ""),
    countryCode: row.country_code ? String(row.country_code) : null,
    logoUrl: row.logo_url ? String(row.logo_url) : null,
    description: String(row.description ?? ""),
    currentSeason: Number(row.current_season ?? new Date().getUTCFullYear()),
    seasonEnd: row.season_end ? String(row.season_end) : null,
    isActive: Boolean(row.is_active),
    hasGroups: Boolean(row.has_groups),
  };
}

export function mapTeam(row: DbRow): Team {
  return {
    id: String(row.id),
    provider: String(row.provider),
    externalId: String(row.external_id),
    name: String(row.name),
    shortName: String(row.short_name ?? ""),
    logoUrl: row.logo_url ? String(row.logo_url) : null,
    country: String(row.country ?? ""),
    badgeColor: String(row.badge_color ?? "#22C55E"),
  };
}

export function mapMatch(row: DbRow): MatchWithRelations {
  const details=matchDetails(row);
  const comp = row.competition as DbRow;
  const home = row.home_team as DbRow;
  const away = row.away_team as DbRow;
  const eventsRaw = Array.isArray(row.match_events)
    ? (row.match_events as DbRow[])
    : [];

  const events: MatchEvent[] = eventsRaw.map((e) => ({
    id: String(e.id),
    matchId: String(e.match_id),
    teamId: String(e.team_id),
    minute: Number(e.minute),
    extraMinute: e.extra_minute ? Number(e.extra_minute) : undefined,
    type: e.type as MatchEvent["type"],
    playerName: String(e.player_name),
    assistName: e.assist_name ? String(e.assist_name) : undefined,
  }));

  return {
    id: String(row.id),
    provider: String(row.provider),
    externalId: String(row.external_id),
    competitionId: String(row.competition_id),
    homeTeamId: String(row.home_team_id),
    awayTeamId: String(row.away_team_id),
    kickoffUtc: String(row.kickoff_utc),
    status: row.status as MatchStatus,
    statusText: row.status_text ? String(row.status_text) : null,
    minute: row.minute !== null && row.minute !== undefined ? Number(row.minute) : null,
    homeScore:
      row.home_score !== null && row.home_score !== undefined
        ? Number(row.home_score)
        : null,
    awayScore:
      row.away_score !== null && row.away_score !== undefined
        ? Number(row.away_score)
        : null,
    season: Number(row.season ?? new Date().getUTCFullYear()),
    round: row.round ? String(row.round) : details.round,
    venue: row.venue ? String(row.venue) : null,
    updatedAt: String(row.updated_at),
    lineups: details.lineups,
    statistics: details.statistics,
    competition: mapCompetition(comp),
    homeTeam: mapTeam(home),
    awayTeam: mapTeam(away),
    events: (events.length?events:details.events).sort((a, b) => a.minute - b.minute),
  };
}

export const MATCH_SELECT = `
  *,
  competition:competitions!inner(*),
  home_team:teams!matches_home_team_id_fkey(*),
  away_team:teams!matches_away_team_id_fkey(*),
  match_events(*)
`;

export class SupabaseFootballProvider implements FootballProvider {
  readonly name: ProviderName;
  readonly capabilities: ProviderCapabilities;

  constructor(providerName: ProviderName) {
    this.name = providerName;
    this.capabilities = {
      live: true,
      events: providerName !== "football-data",
      lineups: providerName !== "football-data",
      topAssists: providerName !== "football-data",
      standings: true,
    };
  }

  async getCompetitions(): Promise<Competition[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("competitions")
      .select("*")
      .eq("provider", this.name)
      .eq("is_active", true)
      .order("is_popular", { ascending: false })
      .order("name", { ascending: true });

    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map(mapCompetition);
  }

  async getCompetitionById(id: string): Promise<Competition | null> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("competitions")
      .select("*")
      .eq("id", id)
      .eq("provider",this.name)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) return null;
    return mapCompetition(data as DbRow);
  }

  async getTeams(): Promise<Team[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .eq("provider", this.name)
      .order("name", { ascending: true })
      .limit(1000);

    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map(mapTeam);
  }

  async getLiveMatches(): Promise<MatchWithRelations[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("provider", this.name)
      .eq("competition.is_active", true)
      .in("status", ["LIVE", "HT"])
      .order("kickoff_utc", { ascending: true });

    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map(mapMatch);
  }

  async getUpcomingMatches(days = 14): Promise<MatchWithRelations[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    const now = new Date();
    const horizon = new Date(now.getTime() + days * 24 * 3600_000);

    const { data, error } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("provider", this.name)
      .eq("competition.is_active", true)
      .in("status", ["SCHEDULED", "PST", "CANC"])
      .gte("kickoff_utc", now.toISOString())
      .lte("kickoff_utc", horizon.toISOString())
      .order("kickoff_utc", { ascending: true });

    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map(mapMatch);
  }

  async getResultMatches(
    competitionId?: string
  ): Promise<MatchWithRelations[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    let query = supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("provider", this.name)
      .eq("competition.is_active", true)
      .eq("status", "FT")
      .order("kickoff_utc", { ascending: false })
      .limit(100);

    if (competitionId) {
      query = query.eq("competition_id", competitionId);
    }

    const { data, error } = await query;
    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map(mapMatch);
  }

  async getMatchesByCompetition(
    competitionId: string
  ): Promise<MatchWithRelations[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("provider", this.name)
      .eq("competition_id", competitionId)
      .order("kickoff_utc", { ascending: false })
      .limit(50);

    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map(mapMatch);
  }

  async getMatchById(id: string): Promise<MatchWithRelations | null> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("matches")
      .select(MATCH_SELECT)
      .eq("id", id)
      .eq("provider",this.name)
      .maybeSingle();

    if (error || !data) return null;
    return mapMatch(data as DbRow);
  }

  async getStandings(competitionId: string): Promise<StandingRowWithTeam[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("standings")
      .select("*, team:teams!inner(*)")
      .eq("competition_id", competitionId)
      .order("group_name", { ascending: true })
      .order("position", { ascending: true });

    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map((row) => ({
      competitionId: String(row.competition_id),
      season: Number(row.season),
      groupName: String(row.group_name ?? "Overall"),
      teamId: String(row.team_id),
      position: Number(row.position),
      played: Number(row.played),
      won: Number(row.won),
      drawn: Number(row.drawn),
      lost: Number(row.lost),
      gf: Number(row.gf),
      ga: Number(row.ga),
      gd: Number(row.gd),
      points: Number(row.points),
      form: String(row.form ?? ""),
      team: mapTeam(row.team as DbRow),
    }));
  }

  async getPlayerStats(
    competitionId: string,
    statType: "SCORER" | "ASSIST"
  ): Promise<PlayerStatWithTeam[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("player_stats")
      .select("*, team:teams!inner(*)")
      .eq("competition_id", competitionId)
      .eq("stat_type", statType)
      .order("rank", { ascending: true });

    if (error) throw error;
    if (!data) return [];
    return (data as DbRow[]).map((row) => ({
      competitionId: String(row.competition_id),
      season: Number(row.season),
      teamId: String(row.team_id),
      playerName: String(row.player_name),
      statType: row.stat_type as "SCORER" | "ASSIST",
      value: Number(row.value),
      rank: Number(row.rank),
      team: mapTeam(row.team as DbRow),
    }));
  }

  async getLatestUpdateIso(): Promise<string | null> {
    const supabase = getSupabaseServerClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from("matches")
      .select("updated_at")
      .eq("provider", this.name)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return data?.updated_at ? String(data.updated_at) : null;
  }
}
