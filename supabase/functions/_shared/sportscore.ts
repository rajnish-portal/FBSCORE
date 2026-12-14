import { requestFeed } from "./supabaseAdmin.ts";
import type {
  FootballProvider,
  MatchStatus,
  NormalizedCompetition,
  NormalizedMatch,
  NormalizedPlayerStat,
  NormalizedStanding,
  NormalizedTeam,
} from "./types.ts";

const BASE_URL = "https://sportscore.com/api/widget";

export class RateLimitError extends Error {
  constructor(message = "SportScore HTTP 429 rate limited") {
    super(message);
    this.name = "RateLimitError";
  }
}

export async function fetchJsonWithBackoff(
  url: string,
  maxRetries = 2
): Promise<{ data: Record<string, unknown> | null; requestsUsed: number }> {
  let requestsUsed = 0;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    requestsUsed++;
    const res = await requestFeed(url);

    if (res.status === 429) {
      if (attempt === maxRetries) {
        throw new RateLimitError(`HTTP 429 on ${url}`);
      }
      const retryAfter = Number(res.headers.get("retry-after") ?? "2");
      const waitMs = Math.max(1000, retryAfter * 1000) * (attempt + 1);
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }

    if (res.status === 404) {
      return { data: null, requestsUsed };
    }

    if (!res.ok) {
      throw new Error(`SportScore HTTP ${res.status} for ${url}`);
    }

    const json = (await res.json()) as Record<string, unknown>;
    if (typeof json.error === "string") {
      return { data: null, requestsUsed };
    }
    return { data: json, requestsUsed };
  }

  return { data: null, requestsUsed };
}

function extractMatchExternalId(url: string, fallback: string): string {
  const parts = url.split("/").filter(Boolean);
  return parts[parts.length - 1] || fallback;
}

function toShortName(name: string): string {
  const cleaned = name.replace(/[^A-Za-z0-9 ]/g, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }
  return cleaned.slice(0, 3).toUpperCase() || "TBD";
}

function mapStatus(rawStatus: string, statusText?: string): MatchStatus {
  const s = (rawStatus || "").toLowerCase();
  const st = (statusText || "").toLowerCase();
  if (s === "ht" || st === "halftime" || st === "half time") return "HT";
  if (s === "live" || s === "inprogress" || s === "in_play") return "LIVE";
  if (s === "finished" || s === "ended" || s === "ft") return "FT";
  if (s === "postponed" || s === "pst") return "PST";
  if (s === "cancelled" || s === "canceled" || s === "canc") return "CANC";
  return "SCHEDULED";
}

function parseIntOrNull(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

export class SportScoreProvider implements FootballProvider {
  readonly name = "sportscore";

  async fetchMatches() {
    const url = `${BASE_URL}/matches/?sport=football&limit=50`;
    const { data, requestsUsed } = await fetchJsonWithBackoff(url);
    if (!data || !Array.isArray(data.matches)) {
      throw new Error("SportScore did not return a matches array");
    }

    const compMap = new Map<string, NormalizedCompetition>();
    const teamMap = new Map<string, NormalizedTeam>();
    const matches: NormalizedMatch[] = [];
    const currentYear = new Date().getUTCFullYear();

    for (const raw of data.matches as Record<string, unknown>[]) {
      const compSlug = String(raw.competition_slug ?? "");
      const homeSlug = String(raw.home_slug ?? "");
      const awaySlug = String(raw.away_slug ?? "");
      const matchUrl = String(raw.url ?? "");
      if (!compSlug || !homeSlug || !awaySlug) continue;

      const kickoffUtc = String(raw.time ?? "");
      if (!Number.isFinite(Date.parse(kickoffUtc))) continue;
      const season = new Date(kickoffUtc).getUTCFullYear() || currentYear;

      if (!compMap.has(compSlug)) {
        compMap.set(compSlug, {
          provider: this.name,
          external_id: compSlug,
          name: String(raw.competition ?? compSlug),
          slug: compSlug,
          country: String(raw.country ?? ""),
          logo_url: raw.competition_logo ? String(raw.competition_logo) : null,
          current_season: season,
          is_active: true,
          is_popular: Boolean(raw.competition_popular),
        });
      }

      if (!teamMap.has(homeSlug)) {
        const homeName = String(raw.home ?? homeSlug);
        teamMap.set(homeSlug, {
          provider: this.name,
          external_id: homeSlug,
          name: homeName,
          short_name: toShortName(homeName),
          slug: homeSlug,
          logo_url: raw.home_logo ? String(raw.home_logo) : null,
          country: String(raw.country ?? ""),
        });
      }

      if (!teamMap.has(awaySlug)) {
        const awayName = String(raw.away ?? awaySlug);
        teamMap.set(awaySlug, {
          provider: this.name,
          external_id: awaySlug,
          name: awayName,
          short_name: toShortName(awayName),
          slug: awaySlug,
          logo_url: raw.away_logo ? String(raw.away_logo) : null,
          country: String(raw.country ?? ""),
        });
      }

      const fallbackId = `${compSlug}_${homeSlug}_${awaySlug}_${kickoffUtc}`;
      const externalId = extractMatchExternalId(matchUrl, fallbackId);
      const statusText = raw.status_text ? String(raw.status_text) : null;

      matches.push({
        provider: this.name,
        external_id: externalId,
        competition_external_id: compSlug,
        home_team_external_id: homeSlug,
        away_team_external_id: awaySlug,
        kickoff_utc: kickoffUtc,
        status: mapStatus(String(raw.status ?? ""), statusText ?? undefined),
        status_text: statusText,
        minute: parseIntOrNull(raw.live_minute),
        home_score: parseIntOrNull(raw.home_score),
        away_score: parseIntOrNull(raw.away_score),
        season,
      });
    }

    return {
      competitions: Array.from(compMap.values()),
      teams: Array.from(teamMap.values()),
      matches,
      requestsUsed,
    };
  }

  async fetchStandings(competitionSlug: string) {
    const url = `${BASE_URL}/standings/?sport=football&slug=${encodeURIComponent(
      competitionSlug
    )}`;
    const { data, requestsUsed } = await fetchJsonWithBackoff(url);
    if (!data || !Array.isArray(data.tables)) {
      return { standings: [], hasGroups: false, requestsUsed };
    }

    const currentYear = new Date().getUTCFullYear();
    const standings: NormalizedStanding[] = [];
    const tables = data.tables as Record<string, unknown>[];
    const hasGroups = tables.length > 1;

    for (const table of tables) {
      const groupName = String(table.group ?? "").trim() || "Overall";
      const rows = Array.isArray(table.rows)
        ? (table.rows as Record<string, unknown>[])
        : [];
      for (const row of rows) {
        const teamSlug = String(row.team_slug ?? "");
        if (!teamSlug) continue;
        standings.push({
          competition_external_id: competitionSlug,
          season: currentYear,
          group_name: groupName,
          team_external_id: teamSlug,
          team_name: String(row.team ?? teamSlug),
          team_slug: teamSlug,
          team_logo: row.team_logo ? String(row.team_logo) : null,
          position: Number(row.pos ?? 0),
          played: Number(row.p ?? 0),
          won: Number(row.w ?? 0),
          drawn: Number(row.d ?? 0),
          lost: Number(row.l ?? 0),
          gf: Number(row.gf ?? 0),
          ga: Number(row.ga ?? 0),
          gd: Number(row.gd ?? 0),
          points: Number(row.pts ?? 0),
          form: String(row.form ?? ""),
        });
      }
    }

    return { standings, hasGroups, requestsUsed };
  }

  async fetchPlayerStats(
    competitionSlug: string,
    statType: "SCORER" | "ASSIST"
  ) {
    const statParam = statType === "SCORER" ? "goals" : "assists";
    const url = `${BASE_URL}/topscorers/?sport=football&slug=${encodeURIComponent(
      competitionSlug
    )}&stat=${statParam}&limit=20`;
    const { data, requestsUsed } = await fetchJsonWithBackoff(url);
    if (!data || !Array.isArray(data.scorers)) {
      return { stats: [], requestsUsed };
    }

    const currentYear = new Date().getUTCFullYear();
    const stats: NormalizedPlayerStat[] = [];
    for (const row of data.scorers as Record<string, unknown>[]) {
      const teamSlug = String(row.team_slug ?? "");
      const playerName = String(row.player ?? "").trim();
      if (!teamSlug || !playerName) continue;

      const value =
        statType === "SCORER"
          ? Number(row.goals ?? 0)
          : Number(row.assists ?? 0);
      if (value <= 0) continue;

      stats.push({
        profile: row,
        competition_external_id: competitionSlug,
        season: currentYear,
        team_external_id: teamSlug,
        team_name: String(row.team ?? teamSlug),
        team_slug: teamSlug,
        team_logo: row.team_logo ? String(row.team_logo) : null,
        player_name: playerName,
        stat_type: statType,
        value,
        rank: Number(row.rank ?? stats.length + 1),
      });
    }

    return { stats, requestsUsed };
  }
}
