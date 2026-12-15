"use client";

import { useMemo, useState } from "react";
import Link from "@/components/ui/Link";
import { MatchWithRelations } from "@/lib/providers/types";
import {
  formatLocalDateKey,
  formatLocalDateLabel,
  groupMatchesByCompetition,
} from "@/lib/utils/format";
import { ScoreCard } from "@/components/home/ScoreStrip";
import { EmptyState } from "@/components/ui/States";

export function UpcomingWidget({
  matches,
}: {
  matches: MatchWithRelations[];
}) {
  const dateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const m of matches) {
      if (m.status === "SCHEDULED") {
        keys.add(formatLocalDateKey(m.kickoffUtc));
      }
    }
    return Array.from(keys).sort().slice(0, 7);
  }, [matches]);

  const [selectedDate, setSelectedDate] = useState<string>("all");

  const filtered = useMemo(() => {
    return matches.filter((m) => {
      if (selectedDate !== "all") {
        if (m.status !== "SCHEDULED") return false;
        return formatLocalDateKey(m.kickoffUtc) === selectedDate;
      }
      return true;
    });
  }, [matches, selectedDate]);

  const scheduled = filtered.filter((m) => m.status === "SCHEDULED");
  const disrupted = filtered.filter(
    (m) => m.status === "PST" || m.status === "CANC"
  );
  const grouped = groupMatchesByCompetition(scheduled);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedDate("all")}
          className={`min-h-[36px] shrink-0 rounded-full border px-3 text-[11px] font-medium transition-colors duration-150 ${
            selectedDate === "all"
              ? "border-accent bg-accent/10 text-accent"
              : "border-border bg-background text-muted hover:text-foreground"
          }`}
        >
          14 days
        </button>
        {dateKeys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedDate(key)}
            className={`min-h-[36px] shrink-0 rounded-full border px-3 font-mono text-[11px] transition-colors duration-150 ${
              selectedDate === key
                ? "border-accent bg-accent/10 text-accent"
                : "border-border bg-background text-muted hover:text-foreground"
            }`}
          >
            {formatLocalDateLabel(key)}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <EmptyState
          title="No upcoming fixtures"
          description="No scheduled matches for this date."
        />
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <div key={group.competitionId} className="space-y-1.5">
              <Link
                href={`/leagues/${group.competitionId}`}
                className="inline-block text-[11px] font-semibold uppercase tracking-wider text-muted hover:text-foreground"
              >
                {group.country ? `${group.country} · ` : ""}
                <span className="text-foreground">{group.competitionName}</span>
              </Link>
              <div className="space-y-1.5">
                {group.matches.map((m) => (
                  <div className="widget-score" key={m.id}><ScoreCard match={m}/></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {disrupted.length > 0 && (
        <div className="space-y-1.5 border-t border-border pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Postponed &amp; Cancelled
          </p>
          {disrupted.map((m) => (
            <div className="widget-score" key={m.id}><ScoreCard match={m}/></div>
          ))}
        </div>
      )}
    </div>
  );
}
