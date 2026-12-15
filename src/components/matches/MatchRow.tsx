import Link from "@/components/ui/Link";
import { MatchWithRelations, Team } from "@/lib/providers/types";
import { LocalTime } from "@/components/ui/LocalTime";

function TeamCrest({ team }: { team: Team }) {
  if (team.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={team.logoUrl}
        alt=""
        width={18}
        height={18}
        loading="lazy"
        className="h-[18px] w-[18px] shrink-0 rounded-full object-contain"
      />
    );
  }
  return (
    <span
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-white/15"
      style={{ backgroundColor: team.badgeColor }}
      aria-hidden="true"
    />
  );
}

export function MatchRow({
  match,
  showEvents = false,
  flashGoal = false,
}: {
  match: MatchWithRelations;
  showEvents?: boolean;
  flashGoal?: boolean;
}) {
  const isLive = match.status === "LIVE";
  const isHt = match.status === "HT";
  const isFinished = match.status === "FT";
  const isPostponed = match.status === "PST";
  const isCancelled = match.status === "CANC";
  const hasScore = isLive || isHt || isFinished;

  const keyEvents = showEvents
    ? match.events.filter(
        (e) =>
          e.type === "GOAL" ||
          e.type === "PENALTY" ||
          e.type === "OWN_GOAL" ||
          e.type === "RED_CARD"
      )
    : [];

  return (
    <Link
      href={`/matches/${match.id}`}
      className={`block rounded-lg border border-border bg-surface px-3 py-3 transition-colors duration-150 hover:border-foreground/25 sm:px-4 ${
        flashGoal ? "animate-goal-flash" : ""
      }`}
    >
      <div className="grid min-h-[44px] grid-cols-[58px_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[84px_minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-4">
        {/* Column 1: Time or minute */}
        <div className="flex items-center gap-1.5">
          {isLive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-live/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-live">
              <span
                className="h-1.5 w-1.5 rounded-full bg-live"
                aria-hidden="true"
              />
              <span>LIVE {match.minute ? `${match.minute}'` : ""}</span>
            </span>
          )}
          {isHt && (
            <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800">
              HT
            </span>
          )}
          {isFinished && (
            <span className="font-mono text-xs text-muted">FT</span>
          )}
          {isPostponed && (
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-800">
              PST
            </span>
          )}
          {isCancelled && (
            <span className="rounded bg-live/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-live">
              CANC
            </span>
          )}
          {match.status === "SCHEDULED" && (
            <LocalTime utcIso={match.kickoffUtc} />
          )}
        </div>

        {/* Column 2: Home team */}
        <div className="flex min-w-0 items-center justify-end gap-2 text-right">
          <span className="break-words text-xs font-medium text-foreground sm:text-sm">
            {match.homeTeam.name}
          </span>
          <TeamCrest team={match.homeTeam} />
        </div>

        {/* Column 3: Score */}
        <div className="min-w-[52px] text-center font-mono text-sm font-semibold tabular-nums text-foreground sm:min-w-[60px] sm:text-base">
          {hasScore ? (
            <span>
              {match.homeScore ?? "–"} - {match.awayScore ?? "–"}
            </span>
          ) : (
            <span className="text-xs font-normal text-muted">vs</span>
          )}
        </div>

        {/* Column 4: Away team */}
        <div className="flex min-w-0 items-center gap-2 text-left">
          <TeamCrest team={match.awayTeam} />
          <span className="break-words text-xs font-medium text-foreground sm:text-sm">
            {match.awayTeam.name}
          </span>
        </div>
      </div>

      {keyEvents.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/60 pt-2 text-[11px] text-muted">
          {keyEvents.map((ev) => (
            <span key={ev.id} className="inline-flex items-center gap-1">
              <span className="font-mono text-foreground/80">
                {ev.minute}&apos;
              </span>
              <span>
                {ev.type === "RED_CARD" ? "🟥" : "⚽"} {ev.playerName}
                {ev.type === "PENALTY" ? " (P)" : ""}
                {ev.type === "OWN_GOAL" ? " (OG)" : ""}
              </span>
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
