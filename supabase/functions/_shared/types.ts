export type MatchStatus = "SCHEDULED" | "LIVE" | "HT" | "FT" | "PST" | "CANC";

export interface NormalizedCompetition {
  provider: string;
  external_id: string;
  name: string;
  slug: string;
  country: string;
  logo_url: string | null;
  current_season: number;
  is_active: boolean;
  is_popular: boolean;
}

export interface NormalizedTeam {
  provider: string;
  external_id: string;
  name: string;
  short_name: string;
  slug: string;
  logo_url: string | null;
  country: string;
}

export interface NormalizedMatch {
  provider: string;
  external_id: string;
  competition_external_id: string;
  home_team_external_id: string;
  away_team_external_id: string;
  kickoff_utc: string;
  status: MatchStatus;
  status_text: string | null;
  minute: number | null;
  home_score: number | null;
  away_score: number | null;
  season: number;
}

export interface NormalizedStanding {
  competition_external_id: string;
  season: number;
  group_name: string;
  team_external_id: string;
  team_name: string;
  team_slug: string;
  team_logo: string | null;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  form: string;
}

export interface NormalizedPlayerStat {
  profile: Record<string, unknown>;
  competition_external_id: string;
  season: number;
  team_external_id: string;
  team_name: string;
  team_slug: string;
  team_logo: string | null;
  player_name: string;
  stat_type: "SCORER" | "ASSIST";
  value: number;
  rank: number;
}

export interface FootballProvider {
  readonly name: string;
  fetchMatches(): Promise<{
    competitions: NormalizedCompetition[];
    teams: NormalizedTeam[];
    matches: NormalizedMatch[];
    requestsUsed: number;
  }>;
  fetchStandings(competitionSlug: string): Promise<{
    standings: NormalizedStanding[];
    hasGroups: boolean;
    requestsUsed: number;
  }>;
  fetchPlayerStats(
    competitionSlug: string,
    statType: "SCORER" | "ASSIST"
  ): Promise<{
    stats: NormalizedPlayerStat[];
    requestsUsed: number;
  }>;
}
