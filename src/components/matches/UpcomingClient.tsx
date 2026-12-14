"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MatchWithRelations } from "@/lib/providers/types";
import { MatchRow } from "@/components/matches/MatchRow";
import { EmptyState } from "@/components/ui/States";
import {
  formatLocalDateKey,
  formatLocalDateLabel,
  groupMatchesByCompetition,
} from "@/lib/utils/format";

export function UpcomingClient({ matches }: { matches: MatchWithRelations[] }) {
  const searchParams = useSearchParams();
  const teamFilter = searchParams.get("team")?.trim() ?? "";

  const dateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const m of matches) {
      if (m.status === "SCHEDULED") {
        keys.add(formatLocalDateKey(m.kickoffUtc));
      }
    }
    return Array.from(keys).sort();
  }, [matches]);

  const [selectedDate, setSelectedDate] = useState<string>("all");

  const filtered = useMemo(() => {
    return matches.filter((m) => {
      if (teamFilter) {
        const q = teamFilter.toLowerCase();
        const hit =
          m.homeTeam.name.toLowerCase().includes(q) ||
          m.awayTeam.name.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (selectedDate !== "all") {
        if (m.status !== "SCHEDULED") return false;
        return formatLocalDateKey(m.kickoffUtc) === selectedDate;
      }
      return true;
    });
  }, [matches, selectedDate, teamFilter]);

  const scheduled = filtered.filter((m) => m.status === "SCHEDULED");
  const disrupted = filtered.filter(
    (m) => m.status === "PST" || m.status === "CANC"
  );

  const groupedScheduled = useMemo(
    () => groupMatchesByCompetition(scheduled),
    [scheduled]
  );

  return (
    <div className="space-y-6">
      {/* 14-day horizontal date picker */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedDate("all")}
          className={`min-h-[44px] shrink-0 rounded-full border px-4 text-xs font-medium transition-colors duration-150 ${
            selectedDate === "all"
              ? "border-accent bg-accent/10 text-accent"
              : "border-border bg-surface text-muted hover:text-foreground"
          }`}
        >
          Next 14 days
        </button>
        {dateKeys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedDate(key)}
            className={`min-h-[44px] shrink-0 rounded-full border px-4 font-mono text-xs transition-colors duration-150 ${
              selectedDate === key
                ? "border-accent bg-accent/10 text-accent"
                : "border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {formatLocalDateLabel(key)}
          </button>
        ))}
      </div>

      {teamFilter && (
        <p className="text-xs text-muted">
          Filtering fixtures for{" "}
          <span className="font-medium text-foreground">{teamFilter}</span>
        </p>
      )}

      {groupedScheduled.length === 0 ? (
        <EmptyState
          title="No upcoming fixtures"
          description="No scheduled matches found for the selected date range."
        />
      ) : (
        <div className="space-y-6">
          {groupedScheduled.map((group) => (
            <section key={group.competitionId} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {group.country} ·{" "}
                  <span className="text-foreground">
                    {group.competitionName}
                  </span>
                </h2>
              </div>
              <div className="space-y-2">
                {group.matches.map((match) => (
                  <MatchRow key={match.id} match={match} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {disrupted.length > 0 && (
        <section className="space-y-2.5 border-t border-border pt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Postponed &amp; Cancelled
          </h2>
          <div className="space-y-2">
            {disrupted.map((match) => (
              <MatchRow key={match.id} match={match} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
