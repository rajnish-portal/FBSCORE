export type ProviderName = "sportscore" | "football-data" | "api-football";

export interface ProviderCapabilities {
  live: boolean;
  events: boolean;
  lineups: boolean;
  topAssists: boolean;
  standings: boolean;
}

export type MatchStatus =
  | "LIVE"
  | "HT"
  | "SCHEDULED"
  | "FT"
  | "PST"
  | "CANC";

export type MatchEventType =
  | "GOAL"
  | "OWN_GOAL"
  | "PENALTY"
  | "YELLOW_CARD"
  | "RED_CARD"
  | "SUB";

export interface Competition {
  id: string;
  provider: string;
  externalId: string;
  name: string;
  country: string;
  countryCode: string | null;
  logoUrl: string | null;
  description: string;
  currentSeason: number;
  seasonEnd: string | null;
  isActive: boolean;
  hasGroups: boolean;
}

export interface Team {
  id: string;
  provider: string;
  externalId: string;
  name: string;
  shortName: string;
  logoUrl: string | null;
  country: string;
  badgeColor: string;
}

export interface LineupPlayer {
  slug?: string;
  captain?: boolean;
  number: number | null;
  name: string;
  position: "" | "GK" | "DEF" | "MID" | "FWD";
}

export interface TeamLineup {
  confirmed?: boolean;
  formation: string;
  startingXi: LineupPlayer[];
  substitutes: LineupPlayer[];
}

export interface Match {
  id: string;
  provider: string;
  externalId: string;
  competitionId: string;
  homeTeamId: string;
  awayTeamId: string;
  kickoffUtc: string;
  status: MatchStatus;
  statusText: string | null;
  minute: number | null;
  homeScore: number | null;
  awayScore: number | null;
  season: number;
  round: string | null;
  venue: string | null;
  updatedAt: string;
  lineups: {
    home: TeamLineup;
    away: TeamLineup;
  } | null;
}

export interface MatchEvent {
  id: string;
  matchId: string;
  teamId: string;
  minute: number;
  extraMinute?: number;
  type: MatchEventType;
  playerName: string;
  assistName?: string;
}

export interface StandingRow {
  competitionId: string;
  season: number;
  groupName: string;
  teamId: string;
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

export interface PlayerStat {
  competitionId: string;
  season: number;
  teamId: string;
  playerName: string;
  statType: "SCORER" | "ASSIST";
  value: number;
  rank: number;
}

export interface MatchWithRelations extends Match {
  competition: Competition;
  homeTeam: Team;
  awayTeam: Team;
  statistics?: {label:string;home:number;away:number;suffix:string}[];
  events: MatchEvent[];
}

export interface StandingRowWithTeam extends StandingRow {
  team: Team;
}

export interface PlayerStatWithTeam extends PlayerStat {
  team: Team;
}

export interface FootballProvider {
  readonly name: ProviderName;
  readonly capabilities: ProviderCapabilities;
  getCompetitions(): Promise<Competition[]>;
  getCompetitionById(id: string): Promise<Competition | null>;
  getTeams(): Promise<Team[]>;
  getLiveMatches(): Promise<MatchWithRelations[]>;
  getUpcomingMatches(days?: number): Promise<MatchWithRelations[]>;
  getResultMatches(competitionId?: string): Promise<MatchWithRelations[]>;
  getMatchesByCompetition(competitionId: string): Promise<MatchWithRelations[]>;
  getMatchById(id: string): Promise<MatchWithRelations | null>;
  getStandings(competitionId: string): Promise<StandingRowWithTeam[]>;
  getPlayerStats(
    competitionId: string,
    statType: "SCORER" | "ASSIST"
  ): Promise<PlayerStatWithTeam[]>;
  getLatestUpdateIso(): Promise<string | null>;
}
