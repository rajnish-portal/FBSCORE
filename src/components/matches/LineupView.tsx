import { TeamLineup } from "@/lib/providers/types";

interface LineupViewProps {
  homeTeamName: string;
  awayTeamName: string;
  homeLineup: TeamLineup;
  awayLineup: TeamLineup;
}

function TeamLineupColumn({
  teamName,
  lineup,
}: {
  teamName: string;
  lineup: TeamLineup;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
        <h3 className="text-sm font-semibold text-foreground">{teamName}</h3>
        <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-xs text-muted">
          {lineup.formation}
        </span>
      </div>

      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted">
        Starting XI
      </p>
      <ul className="space-y-1.5">
        {lineup.startingXi.map((player) => (
          <li
            key={`${player.number}-${player.name}`}
            className="flex items-center justify-between rounded-md px-2 py-1 text-xs hover:bg-background/50"
          >
            <span className="flex items-center gap-2.5">
              <span className="w-6 font-mono text-muted tabular-nums">
                {player.number}
              </span>
              <span className="font-medium text-foreground">{player.name}</span>
            </span>
            <span className="font-mono text-[11px] text-muted">
              {player.position}
            </span>
          </li>
        ))}
      </ul>

      {lineup.substitutes.length > 0 && (
        <>
          <p className="mb-2 mt-5 text-[11px] font-medium uppercase tracking-wider text-muted">
            Substitutes
          </p>
          <ul className="space-y-1">
            {lineup.substitutes.map((player) => (
              <li
                key={`${player.number}-${player.name}`}
                className="flex items-center justify-between rounded-md px-2 py-1 text-xs text-muted"
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-6 font-mono tabular-nums">
                    {player.number}
                  </span>
                  <span>{player.name}</span>
                </span>
                <span className="font-mono text-[11px]">
                  {player.position}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function LineupView({
  homeTeamName,
  awayTeamName,
  homeLineup,
  awayLineup,
}: LineupViewProps) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-foreground">Lineups</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <TeamLineupColumn teamName={homeTeamName} lineup={homeLineup} />
        <TeamLineupColumn teamName={awayTeamName} lineup={awayLineup} />
      </div>
    </section>
  );
}
