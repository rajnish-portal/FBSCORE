"use client";
import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "@/components/ui/Link";
import type { Article, Overview, Player } from "@/lib/publicFootball";
import { playerSnapshotDate } from "@/lib/majorLeagues";
import { Banner, includes, None, options, Picker, Pills, SearchField, Spotlight } from "./ui/Directory";
import { MatchDate, Media } from "./home/Media";
import { MatchBrowser } from "./matches/MatchBrowser";
import { Statistics } from "./views/Statistics";

export function Person({ p, metric = "goals" }: { p: Player; metric?: "goals" | "assists" }) {
  return (
    <Link className="entity person" href={"/players/" + p.id} prefetch={false}>
      <Media type="player" src={p.photo} />
      <div>
        <strong>{p.name}</strong>
        <small>
          <Media src={p.team.logoUrl} />
          {p.team.name}
        </small>
        <small>{[p.position, p.nationality, p.competition.name].filter(Boolean).join(" · ")}</small>
      </div>
      <span className="person-stat">
        <b>{p[metric] ?? "–"}</b>
        {metric}
      </span>
    </Link>
  );
}

function ShowMore({ count, onClick }: { count: number; onClick: () => void }) {
  return count > 0 ? (
    <button className="show-more" onClick={onClick}>
      Show more ({count})
    </button>
  ) : null;
}

function People({ data: d, teams }: { data: Overview; teams: boolean }) {
  const [query, search] = useState(""),
    [league, choose] = useState(""),
    [filter, select] = useState(""),
    [metric, rank] = useState("Goals");
  const [limit, show] = useState(36);
  const field = metric === "Assists" ? "assists" : "goals";
  const membership = useMemo(() => {
    const map = new Map<string, Set<string>>();
    function add(team: string, comp: string) {
      const list = map.get(team) ?? new Set<string>();
      list.add(comp);
      map.set(team, list);
    }
    for (const row of d.standings) add(row.teamId, row.competitionId);
    for (const m of [...d.live, ...d.upcoming, ...d.results]) {
      add(m.homeTeamId, m.competitionId);
      add(m.awayTeamId, m.competitionId);
    }
    for (const p of d.players) add(p.team.id, p.competition.id);
    return map;
  }, [d]);
  const priority = useMemo(() => {
    const priority = new Map<string, number>();
    for (const competition of d.competitions) {
      for (const row of d.standings)
        if (row.competitionId === competition.id && !priority.has(row.teamId))
          priority.set(row.teamId, priority.size);
    }
    return priority;
  }, [d]);
  const clubs = d.teams
    .filter((t) => !league || membership.get(t.id)?.has(league))
    .sort((a, b) => (priority.get(a.id) ?? Infinity) - (priority.get(b.id) ?? Infinity));
  const byId = new Map(d.competitions.map((c) => [c.id, c]));
  const clubInfo = clubs.map((t) => {
    const c = byId.get(league || membership.get(t.id)?.values().next().value || "");
    return { t, c, country: t.country || c?.country || "" };
  });
  const teamRows = clubInfo.filter(
    ({ t, country }) => (!filter || country === filter) && includes(t.name + " " + country, query),
  );
  const eligible = d.players.filter((p) => !league || p.competition.id === league);
  const playerRows = eligible
    .filter((p) => (!filter || p.team.id === filter) && includes(p.name + " " + p.team.name, query))
    .sort((a, b) => (b[field] ?? -1) - (a[field] ?? -1));
  const teamOptions = [...new Map(eligible.map((p) => [p.team.id, p.team])).values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const label = teams ? "Teams" : "Players",
    count = teams ? teamRows.length : playerRows.length;
  const featured = teamRows[0]?.t,
    top = playerRows[0];
  const snapshot = league && playerSnapshotDate(league);
  return (
    <section className="directory">
      <Banner title={label} subtitle={byId.get(league)?.name ?? "All competitions"}>
        {teams
          ? featured && (
              <Spotlight
                name={featured.name}
                src={featured.logoUrl}
                href={"/teams/" + featured.id}
                caption="Featured team"
              />
            )
          : top && (
              <Spotlight
                player
                name={top.name}
                src={top.photo}
                href={"/players/" + top.id}
                caption={top[field] != null ? top[field] + " " + field : top.team.name}
              />
            )}
      </Banner>
      <div className="tools">
        <div className="filters">
          <SearchField
            name={label}
            value={query}
            onChange={(v) => {
              search(v);
              show(36);
            }}
          />
          <Picker
            label="Competition"
            items={d.competitions}
            placeholder="All competitions"
            value={league}
            onChange={(v) => {
              choose(v);
              select("");
              show(36);
            }}
          />
          <Picker
            label={teams ? "Country" : "Team"}
            items={teams ? options(clubInfo.map((r) => r.country)) : teamOptions}
            placeholder={teams ? "All countries" : "All teams"}
            value={filter}
            onChange={(v) => {
              select(v);
              show(36);
            }}
          />
        </div>
        {!teams && (
          <div className="spread">
            <Pills items={["Goals", "Assists"]} label="Rank players by" value={metric} onChange={rank} />
            {snapshot && (
              <small className="caption">
                Player statistics · <MatchDate date={snapshot} />
              </small>
            )}
          </div>
        )}
      </div>
      {!count ? (
        <None name={label.toLowerCase()} />
      ) : (
        <div className="entity-grid">
          {teams
            ? teamRows.slice(0, limit).map(({ t, c, country }) => (
                <Link prefetch={false} key={t.id} href={"/teams/" + t.id} className="entity">
                  <Media src={t.logoUrl} />
                  <div>
                    <strong>{t.name}</strong>
                    {country && <small>{country}</small>}
                    {c && <small>{c.name}</small>}
                  </div>
                  <ChevronRight size={17} />
                </Link>
              ))
            : playerRows.slice(0, limit).map((p) => <Person key={p.id} p={p} metric={field} />)}
        </div>
      )}
      <ShowMore count={count - limit} onClick={() => show(limit + 36)} />
    </section>
  );
}

function Story({ article: a, featured = false }: { article: Article; featured?: boolean }) {
  return (
    <a
      className={featured ? "story feature-story" : "story"}
      href={a.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Media type="article" src={a.image} />
      <div>
        <small>
          {a.source} · {a.category} · <MatchDate date={a.published} /> ·{" "}
          <MatchDate date={a.published} format="time" />
        </small>
        <h2>
          {a.headline} <ArrowUpRight size={17} />
        </h2>
        {a.summary && <p>{a.summary}</p>}
      </div>
    </a>
  );
}
function News({ news }: { news: Article[] }) {
  const [query, search] = useState(""),
    [tab, setTab] = useState("All");
  const rows = new Map(
    news
      .filter(
        (a) =>
          a.url.startsWith("https://") &&
          (tab === "All" || tab === a.category) &&
          includes(a.headline + " " + a.source, query),
      )
      .map((a) => [a.url, a]),
  );
  const [featured, ...rest] = rows.values();
  return (
    <section className="directory">
      <h1 className="section-title">News</h1>
      {featured && <Story featured article={featured} />}
      <div className="tools">
        <div className="filters">
          <SearchField name="News" value={query} onChange={search} />
          <Pills
            label="News categories"
            items={[...new Set(["All", "Football", "Transfers", ...news.map((n) => n.category)])]}
            value={tab}
            onChange={setTab}
          />
        </div>
      </div>
      {!featured ? (
        <None name="articles" />
      ) : (
        <div className="entity-grid news-grid">
          {rest.map((a) => (
            <Story key={a.url} article={a} />
          ))}
        </div>
      )}
    </section>
  );
}

export function Explore({
  kind,
  data,
  initial,
  refresh,
}: {
  kind: string;
  data: Overview;
  initial?: string;
  refresh?: () => Promise<void>;
}) {
  switch (kind) {
    case "News":
      return <News news={data.news} />;
    case "Statistics":
      return <Statistics data={data} />;
    case "Players":
    case "Teams":
      return <People key={kind} teams={kind === "Teams"} data={data} />;
    default:
      return <MatchBrowser data={data} initial={initial} refresh={refresh} />;
  }
}
