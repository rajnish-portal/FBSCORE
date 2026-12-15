import Link from "@/components/ui/Link";
import {Photo} from "@/components/ui/Photo";
import { StandingRowWithTeam } from "@/lib/providers/types";

export function StandingsTable({ rows }: { rows: StandingRowWithTeam[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center text-xs text-muted">
        No standings available for this competition yet.
      </div>
    );
  }

  const groups = new Map<string, StandingRowWithTeam[]>();
  for (const row of rows) {
    const list = groups.get(row.groupName) ?? [];
    list.push(row);
    groups.set(row.groupName, list);
  }

  return (
    <div className="space-y-6">
      {Array.from(groups.entries()).map(([groupName, groupRows]) => (
        <div
          key={groupName}
          className="overflow-hidden rounded-xl border border-border bg-surface"
        >
          {groups.size > 1 && (
            <div className="border-b border-border bg-background/50 px-4 py-2.5 text-xs font-semibold text-foreground">
              {groupName}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted">
                  <th className="px-3 py-3 font-medium">#</th>
                  <th className="px-3 py-3 font-medium">Team</th>
                  <th className="px-2 py-3 text-center font-medium">P</th>
                  <th className="hidden px-2 py-3 text-center font-medium sm:table-cell">
                    W
                  </th>
                  <th className="hidden px-2 py-3 text-center font-medium sm:table-cell">
                    D
                  </th>
                  <th className="hidden px-2 py-3 text-center font-medium sm:table-cell">
                    L
                  </th>
                  <th className="hidden px-2 py-3 text-center font-medium md:table-cell">
                    GF
                  </th>
                  <th className="hidden px-2 py-3 text-center font-medium md:table-cell">
                    GA
                  </th>
                  <th className="px-2 py-3 text-center font-medium">GD</th>
                  <th className="px-3 py-3 text-right font-medium">PTS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {groupRows.map((row) => (
                  <tr
                    key={`${row.groupName}-${row.teamId}`}
                    className="transition-colors duration-150 hover:bg-background/40"
                  >
                    <td className="px-3 py-3 font-mono text-muted tabular-nums">
                      {row.position}
                    </td>
                    <td className="px-3 py-3 font-medium text-foreground">
                      <Link href={`/teams/${row.teamId}`} className="inline-flex items-center gap-2 hover:underline">
                        <Photo src={row.team.logoUrl} size={24}/>
                        <span>{row.team.name}</span>
                      </Link>
                    </td>
                    <td className="px-2 py-3 text-center font-mono tabular-nums text-muted">
                      {row.played}
                    </td>
                    <td className="hidden px-2 py-3 text-center font-mono tabular-nums text-muted sm:table-cell">
                      {row.won}
                    </td>
                    <td className="hidden px-2 py-3 text-center font-mono tabular-nums text-muted sm:table-cell">
                      {row.drawn}
                    </td>
                    <td className="hidden px-2 py-3 text-center font-mono tabular-nums text-muted sm:table-cell">
                      {row.lost}
                    </td>
                    <td className="hidden px-2 py-3 text-center font-mono tabular-nums text-muted md:table-cell">
                      {row.gf}
                    </td>
                    <td className="hidden px-2 py-3 text-center font-mono tabular-nums text-muted md:table-cell">
                      {row.ga}
                    </td>
                    <td className="px-2 py-3 text-center font-mono tabular-nums text-muted">
                      {row.gd > 0 ? `+${row.gd}` : row.gd}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-foreground">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
