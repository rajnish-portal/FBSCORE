import { TeamBadge } from "../home/Media";
import Link from "../ui/Link";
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
    <section className="panel">
      <h2>{title}</h2>
      <table className="mini-table leaders-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.statType + row.playerName + row.teamId}>
              <td>{row.rank}</td>
              <td>
                <Link href={"/teams/" + row.team.id}>
                  <TeamBadge id={row.team.externalId} />
                  <span>
                    {row.playerName}
                    <small className="block text-muted">{row.team.name}</small>
                  </span>
                </Link>
              </td>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
