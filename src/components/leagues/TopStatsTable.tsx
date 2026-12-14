import { PlayerStatWithTeam } from "@/lib/providers/types";

export function TopStatsTable({
  title,
  valueLabel,
  rows,
}: {
  title: string;
  valueLabel: string;
  rows: PlayerStatWithTeam[];
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center text-xs text-muted">
        No {title.toLowerCase()} data available yet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="border-b border-border bg-background/50 px-4 py-3 text-xs font-semibold text-foreground">
        {title}
      </div>
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted">
            <th className="px-4 py-2.5 font-medium">#</th>
            <th className="px-4 py-2.5 font-medium">Player</th>
            <th className="px-4 py-2.5 font-medium">Team</th>
            <th className="px-4 py-2.5 text-right font-medium">
              {valueLabel}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.map((row) => (
            <tr
              key={`${row.statType}-${row.playerName}-${row.teamId}`}
              className="hover:bg-background/40"
            >
              <td className="px-4 py-3 font-mono text-muted tabular-nums">
                {row.rank}
              </td>
              <td className="px-4 py-3 font-medium text-foreground">
                {row.playerName}
              </td>
              <td className="px-4 py-3 text-muted">{row.team.shortName}</td>
              <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-accent">
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
