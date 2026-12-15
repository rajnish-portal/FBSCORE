"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/ui/Link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { MatchStatus, MatchWithRelations } from "@/lib/providers/types";
import { groupMatchesByCompetition } from "@/lib/utils/format";
import { LastUpdated } from "@/components/matches/LastUpdated";
import { MatchRow } from "@/components/matches/MatchRow";
import { EmptyState } from "@/components/ui/States";

interface LiveMatchesClientProps {
  initialMatches: MatchWithRelations[];
  initialUpdatedAt: string | null;
}

export function LiveMatchesClient({
  initialMatches,
  initialUpdatedAt,
}: LiveMatchesClientProps) {
  const [matches, setMatches] = useState<MatchWithRelations[]>(initialMatches);
  const [lastUpdated, setLastUpdated] = useState<string | null>(
    initialUpdatedAt
  );
  const [flashedIds, setFlashedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel("live-matches-feed")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "matches" },
        (payload) => {
          const row = payload.new as Record<string, unknown> | undefined;
          if (!row || !row.id) return;

          const updatedId = String(row.id);
          const nextStatus = row.status as MatchStatus;
          const nextHome =
            row.home_score !== null && row.home_score !== undefined
              ? Number(row.home_score)
              : null;
          const nextAway =
            row.away_score !== null && row.away_score !== undefined
              ? Number(row.away_score)
              : null;
          const nextMinute =
            row.minute !== null && row.minute !== undefined
              ? Number(row.minute)
              : null;
          const nextUpdatedAt = row.updated_at
            ? String(row.updated_at)
            : new Date().toISOString();

          setLastUpdated(nextUpdatedAt);

          setMatches((prev) => {
            const idx = prev.findIndex((m) => m.id === updatedId);
            if (idx === -1) return prev;

            const current = prev[idx];
            const scoreChanged =
              current.homeScore !== nextHome || current.awayScore !== nextAway;

            if (scoreChanged) {
              setFlashedIds((s) => new Set(s).add(updatedId));
              setTimeout(() => {
                setFlashedIds((s) => {
                  const copy = new Set(s);
                  copy.delete(updatedId);
                  return copy;
                });
              }, 1500);
            }

            if (nextStatus !== "LIVE" && nextStatus !== "HT") {
              return prev.filter((m) => m.id !== updatedId);
            }

            const copy = [...prev];
            copy[idx] = {
              ...current,
              status: nextStatus,
              minute: nextMinute,
              homeScore: nextHome,
              awayScore: nextAway,
              updatedAt: nextUpdatedAt,
            };
            return copy;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const groupedLive = useMemo(
    () => groupMatchesByCompetition(matches),
    [matches]
  );

  return (
    <section id="live-matches" className="space-y-6 scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full bg-live"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Live Matches
          </h2>
        </div>
        <LastUpdated isoTimestamp={lastUpdated} />
      </div>

      {groupedLive.length === 0 ? (
        <EmptyState
          title="No live matches right now"
          description="Check Fixtures for upcoming matches or Results for finished games."
        />
      ) : (
        <div className="space-y-6">
          {groupedLive.map((group) => (
            <div key={group.competitionId} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Link
                  href={`/leagues/${group.competitionId}`}
                  className="text-xs font-semibold uppercase tracking-wider text-muted transition-colors duration-150 hover:text-foreground"
                >
                  {group.country ? `${group.country} · ` : ""}
                  <span className="text-foreground">
                    {group.competitionName}
                  </span>
                </Link>
              </div>
              <div className="space-y-2">
                {group.matches.map((match) => (
                  <MatchRow
                    key={match.id}
                    match={match}
                    showEvents={false}
                    flashGoal={flashedIds.has(match.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
