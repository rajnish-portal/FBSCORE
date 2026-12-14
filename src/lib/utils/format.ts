import { MatchWithRelations } from "@/lib/providers/types";

export interface CompetitionGroup {
  competitionId: string;
  competitionName: string;
  country: string;
  matches: MatchWithRelations[];
}

export function groupMatchesByCompetition(
  matches: MatchWithRelations[]
): CompetitionGroup[] {
  const map = new Map<string, CompetitionGroup>();
  for (const match of matches) {
    const existing = map.get(match.competition.id);
    if (existing) {
      existing.matches.push(match);
    } else {
      map.set(match.competition.id, {
        competitionId: match.competition.id,
        competitionName: match.competition.name,
        country: match.competition.country,
        matches: [match],
      });
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    `${a.country} ${a.competitionName}`.localeCompare(
      `${b.country} ${b.competitionName}`
    )
  );
}

export function formatLocalTime(utcIso: string): string {
  const date = new Date(utcIso);
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatLocalDateKey(utcIso: string): string {
  const date = new Date(utcIso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatLocalDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatUtcTimestamp(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}
