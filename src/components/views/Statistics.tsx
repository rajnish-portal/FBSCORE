"use client";
import { useState } from "react";
import type { Overview, Player } from "@/lib/publicFootball";
import type { StandingRowWithTeam } from "@/lib/providers/types";
import Link from "../ui/Link";
import { Banner, includes, None, Picker, Pills, SearchField } from "../ui/Directory";
import { StandingsTable } from "../leagues/StandingsTable";
import { PlayerAvatar } from "../home/Media";

const metrics = {
  goals: "Goals",
  assists: "Assists",
  appearances: "Appearances",
  minutes: "Minutes",
  yellow: "Yellow cards",
  red: "Red cards",
};
type Field = keyof typeof metrics;
const fields = Object.keys(metrics) as Field[];

export function Bars({ rows }: { rows: [string, number, number, string?][] }) {
  return (
    <div className="bars">
      {rows.map(([label, left, right, unit = ""]) => {
        const total = left + right;
        return (
          <div key={label}>
            <div className="spread">
              <b>
                {left}
                {unit}
              </b>
              <span>{label}</span>
              <b>
                {right}
                {unit}
              </b>
            </div>
            <div className="bar">
              <i style={{ width: (total ? (100 * left) / total : 0) + "%" }} />
              <i style={{ width: (total ? (100 * right) / total : 0) + "%" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
function Compare({ players, teams }: { players: Player[]; teams: StandingRowWithTeam[] }) {
  const [first, setFirst] = useState(""),
    [second, setSecond] = useState("");
  const items = teams.length ? teams.map((r) => r.team) : players;
  const a = Math.max(
    0,
    items.findIndex((i) => i.id === first),
  );
  const index = items.findIndex((i) => i.id === second);
  const b = index < 0 || index === a ? (a === 0 ? 1 : 0) : index;
  if (items.length < 2) return null;
  const rows: [string, number, number][] = [];
  if (teams.length) {
    const left = teams[a],
      right = teams[b];
    for (const [k, label] of [
      ["played", "Played"],
      ["won", "Wins"],
      ["drawn", "Draws"],
      ["lost", "Losses"],
      ["gf", "Goals scored"],
      ["ga", "Goals conceded"],
      ["points", "Points"],
    ] as const)
      rows.push([label, left[k], right[k]]);
  } else
    for (const field of fields) {
      const left = players[a][field],
        right = players[b][field];
      if (left != null && right != null) rows.push([metrics[field], left, right]);
    }
  return (
    <aside className="comparison">
      <h2>{teams.length ? "Team" : "Player"} comparison</h2>
      <div className="compare-select">
        <Picker label="First selection" items={items} value={items[a].id} onChange={setFirst} />
        <Picker
          label="Second selection"
          items={items.filter((_, i) => i !== a)}
          value={items[b].id}
          onChange={setSecond}
        />
      </div>
      {rows.length ? <Bars rows={rows} /> : <p>No shared statistics available.</p>}
    </aside>
  );
}

export function Statistics({ data: d }: { data: Overview }) {
  const [league, choose] = useState(d.competitions[0]?.id ?? ""),
    [query, search] = useState(""),
    [tab, setTab] = useState("Players"),
    [field, rank] = useState<Field>("goals");
  const [limit, show] = useState(30);
  const competition = d.competitions.find((c) => c.id === league);
  const rows = d.standings.filter((r) => r.competitionId === league);
  const teams = [...new Map(rows.map((r) => [r.teamId, r])).values()];
  const players = d.players.filter((p) => !league || p.competition.id === league);
  const leaders = players.filter((p) => p[field] != null).sort((a, b) => Number(b[field]) - Number(a[field]));
  const filtered = leaders
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => includes(p.name + " " + p.team.name, query));
  const isTeam = tab === "Teams";
  return (
    <section className="directory">
      <Banner title="Statistics" subtitle={competition?.name ?? "All competitions"}>
        {!isTeam && (
          <div className="stat-lead">
            {(["goals", "assists"] as const).map((key) => {
              const top = players
                .filter((p) => p[key] != null)
                .sort((a, b) => Number(b[key]) - Number(a[key]))[0];
              return (
                top && (
                  <Link key={key} href={"/players/" + top.id}>
                    <b>
                      {top[key]} {key}
                    </b>
                    {top.name}
                  </Link>
                )
              );
            })}
          </div>
        )}
      </Banner>
      <div className="tools">
        <div className="filters">
          <SearchField name="Statistics" value={query} onChange={search} />
          <Picker
            label="Competition"
            items={d.competitions}
            placeholder={isTeam ? undefined : "All competitions"}
            value={league}
            onChange={choose}
          />
          {!isTeam && (
            <Picker
              label="Statistic"
              value={field}
              items={fields.map((id) => ({ id, name: metrics[id] }))}
              onChange={(v) => rank(v as Field)}
            />
          )}
          <Pills
            label="Compare"
            value={tab}
            items={["Players", "Teams"]}
            onChange={(v) => {
              if (!league && v === "Teams") choose(d.competitions[0]?.id ?? "");
              setTab(v);
              search("");
            }}
          />
        </div>
      </div>
      <div className="stats-layout">
        <div>
          {isTeam ? (
            <StandingsTable rows={rows.filter((r) => includes(r.team.name, query))} />
          ) : (
            <section className="panel">
              <h2>{metrics[field]} leaderboard</h2>
              {!filtered.length && <None name="records" />}
              {filtered.slice(0, limit).map(({ p, i }) => (
                <Link className="leader-row" href={"/players/" + p.id} key={p.id}>
                  <small>{i + 1}</small>
                  <PlayerAvatar name={p.name} club={p.team.externalId} id={p.artworkId} />
                  <div className="min-w-0 grow">
                    <h3>{p.name}</h3>
                    <p>
                      {p.team.name} · {p.competition.name}
                    </p>
                  </div>
                  <strong>{p[field]}</strong>
                </Link>
              ))}
              {filtered.length > limit && (
                <button className="show-more" onClick={() => show(limit + 30)}>
                  Show more
                </button>
              )}
            </section>
          )}
        </div>
        <Compare key={league + tab + field} players={isTeam ? [] : leaders} teams={isTeam ? teams : []} />
      </div>
    </section>
  );
}
