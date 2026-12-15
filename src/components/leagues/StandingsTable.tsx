import Link from "@/components/ui/Link";
import { TeamBadge } from "../home/Media";
import { None } from "../ui/Directory";
import type { StandingRowWithTeam } from "@/lib/providers/types";

export function StandingsTable({ rows }: { rows: StandingRowWithTeam[] }) {
  if (!rows.length) return <None name="standings" />;
  const groups = new Map<string, StandingRowWithTeam[]>();
  for (const row of rows) {
    const list = groups.get(row.groupName) ?? [];
    list.push(row);
    groups.set(row.groupName, list);
  }
  return (
    <div className="tables">
      {[...groups].map(([group, list]) => (
        <section key={group} className="panel">
          <h2>{group && group !== "Overall" ? group : "Standings"}</h2>
          <table className="mini-table full-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Team</th>
                <th>P</th>
                {["W", "D", "L", "GF", "GA"].map((col) => (
                  <th key={col} className="extended">
                    {col}
                  </th>
                ))}
                <th>GD</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody>
              {list
                .sort((a, b) => a.position - b.position)
                .map((row) => (
                  <tr key={row.teamId}>
                    <td>{row.position}</td>
                    <td>
                      <Link href={"/teams/" + row.teamId}>
                        <TeamBadge id={row.team.externalId} />
                        <span>{row.team.name}</span>
                      </Link>
                    </td>
                    <td>{row.played}</td>
                    {(["won", "drawn", "lost", "gf", "ga"] as const).map((key) => (
                      <td className="extended" key={key}>
                        {row[key]}
                      </td>
                    ))}
                    <td>
                      {row.gd > 0 ? "+" : ""}
                      {row.gd}
                    </td>
                    <td>{row.points}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
