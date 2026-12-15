"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, CalendarDays, RefreshCw } from "lucide-react";
import { formatLocalDateKey } from "@/lib/utils/format";
import { useHydrated } from "@/lib/utils/useHydrated";
import type { Overview } from "@/lib/publicFootball";
import type { MatchWithRelations } from "@/lib/providers/types";
import { Banner, includes, None, Picker, Pills, SearchField } from "../ui/Directory";
import { Photo } from "../ui/Photo";
import { ScoreCard } from "../home/ScoreStrip";
import { LastUpdated } from "./LastUpdated";
import Link from "../ui/Link";

export function MatchBrowser({
  data,
  initial = "All",
  refresh,
}: {
  data: Overview;
  initial?: string;
  refresh?: () => Promise<void>;
}) {
  const params = useSearchParams();
  const [query, search] = useState(params.get("team")?.trim() ?? ""),
    [league, choose] = useState(""),
    [day, setDay] = useState(""),
    [tab, setTab] = useState(initial);
  const [busy, start] = useTransition();
  const router = useRouter(),
    hydrated = useHydrated(),
    calendar = useRef<HTMLInputElement>(null);
  const dates = hydrated
    ? Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() + index - 2);
        return {
          key: formatLocalDateKey(date.toISOString()),
          title: index === 2 ? "Today" : date.toLocaleDateString("en-GB", { weekday: "short" }),
          number: date.getDate(),
        };
      })
    : [];
  const groups = new Map<string, MatchWithRelations[]>();
  const sources: Record<string, MatchWithRelations[]> = {
    Live: data.live,
    Upcoming: data.upcoming,
    Finished: data.results,
  };
  for (const match of sources[tab] ?? Object.values(sources).flat()) {
    if (league && match.competitionId !== league) continue;
    if (day && formatLocalDateKey(match.kickoffUtc) !== day) continue;
    if (!includes([match.homeTeam.name, match.awayTeam.name, match.competition.name].join(" "), query))
      continue;
    const list = groups.get(match.competitionId) ?? [];
    list.push(match);
    groups.set(match.competitionId, list);
  }
  const liveIds = new Set(data.live.map((m) => m.competitionId));
  const selected = data.competitions
    .filter((c) => groups.has(c.id))
    .sort((a, b) => Number(liveIds.has(b.id)) - Number(liveIds.has(a.id)));
  return (
    <section className="directory">
      <Banner
        title="Matches"
        subtitle={data.live.length + " live · " + data.upcoming.length + " upcoming"}
        photo
      />
      <div className="tools">
        <div className="filters">
          <SearchField name="Matches" value={query} onChange={search} />
          <Picker
            label="Competition"
            items={data.competitions}
            value={league}
            onChange={choose}
            placeholder="All competitions"
          />
        </div>
        <div className="date-tools">
          <div className="dates" role="group" aria-label="Match days">
            <button aria-pressed={!day} onClick={() => setDay("")}>
              All dates
            </button>
            {dates.map((d) => (
              <button
                key={d.key}
                aria-label={d.key}
                aria-pressed={day === d.key}
                onClick={() => setDay(d.key)}
              >
                {d.title}
                <b>{d.number}</b>
              </button>
            ))}
          </div>
          <label className="calendar">
            <CalendarDays size={19} />
            <input
              aria-label="Match date"
              ref={calendar}
              type="date"
              value={day}
              onClick={() => {
                if (window.top === window) calendar.current?.showPicker?.();
              }}
              onChange={(e) => setDay(e.target.value)}
            />
          </label>
        </div>
        {day && !dates.some((d) => d.key === day) && (
          <button className="pill bg-background justify-self-start" onClick={() => setDay("")}>
            {day} ×
          </button>
        )}
        <div className="spread">
          <Pills
            label="Match status"
            items={["All", ...Object.keys(sources)]}
            value={tab}
            onChange={setTab}
          />
          <div className="refresh">
            <LastUpdated isoTimestamp={data.updated} />
            <button
              aria-label="Refresh matches"
              disabled={busy}
              onClick={() =>
                start(async () => {
                  if (refresh) await refresh();
                  else router.refresh();
                })
              }
            >
              <RefreshCw size={17} className={busy ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </div>
      {!selected.length && <None name="matches" />}
      {selected.map((c) => (
        <section className="match-group" key={c.id}>
          <h2>
            <Link href={"/leagues/" + c.id}>
              <Photo id={c.externalId} />
              {c.name}
              <ArrowUpRight size={16} />
            </Link>
          </h2>
          <div className="match-grid">
            {groups.get(c.id)?.map((m) => (
              <ScoreCard key={m.id} match={m} />
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
