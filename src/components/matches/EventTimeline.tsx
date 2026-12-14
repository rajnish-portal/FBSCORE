import { MatchEvent } from "@/lib/providers/types";

interface EventTimelineProps {
  events: MatchEvent[];
  homeTeamId: string;
  homeTeamName: string;
  awayTeamName: string;
}

function eventIcon(type: MatchEvent["type"]): string {
  switch (type) {
    case "GOAL":
      return "⚽";
    case "PENALTY":
      return "⚽ (P)";
    case "OWN_GOAL":
      return "⚽ (OG)";
    case "YELLOW_CARD":
      return "🟨";
    case "RED_CARD":
      return "🟥";
    case "SUB":
      return "🔄";
  }
}

export function EventTimeline({
  events,
  homeTeamId,
  homeTeamName,
  awayTeamName,
}: EventTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center text-xs text-muted">
        No match events recorded yet.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <h2 className="mb-4 text-sm font-semibold text-foreground">
        Match Events
      </h2>
      <div className="space-y-2.5">
        {events.map((ev) => {
          const isHome = ev.teamId === homeTeamId;
          return (
            <div
              key={ev.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-10 font-mono font-semibold text-accent tabular-nums">
                  {ev.minute}
                  {ev.extraMinute ? `+${ev.extraMinute}` : ""}&apos;
                </span>
                <span aria-hidden="true">{eventIcon(ev.type)}</span>
                <div>
                  <p className="font-medium text-foreground">{ev.playerName}</p>
                  {ev.assistName && (
                    <p className="text-[11px] text-muted">
                      Assist: {ev.assistName}
                    </p>
                  )}
                </div>
              </div>
              <span className="shrink-0 text-[11px] text-muted">
                {isHome ? homeTeamName : awayTeamName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
