"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "../ui/Link";
import type { Competition } from "@/lib/providers/types";
import { Banner, includes, None, options, Picker, SearchField, Spotlight } from "../ui/Directory";
import { Media } from "../home/Media";
import { MajorLeaguesBar } from "../home/MajorLeaguesBar";

export function LeaguesClient({ competitions }: { competitions: Competition[] }) {
  const [query, search] = useState(""),
    [country, setCountry] = useState(""),
    [id, choose] = useState("");
  const available = competitions.filter((c) => !country || c.country === country);
  const filtered = available.filter((c) => (!id || id === c.id) && includes(c.name + " " + c.country, query));
  const groups = new Map<string, Competition[]>();
  for (const c of filtered) {
    const region = c.country || "Other competitions";
    const list = groups.get(region) ?? [];
    list.push(c);
    groups.set(region, list);
  }
  const featured = filtered[0];
  return (
    <section className="directory">
      <Banner title="Competitions" subtitle="Leagues & tournaments">
        {featured && (
          <Spotlight
            href={"/leagues/" + featured.id}
            name={featured.name}
            competitionId={featured.externalId}
            caption="Featured competition"
          />
        )}
      </Banner>
      <MajorLeaguesBar competitions={competitions} discovery />
      <div className="tools">
        <div className="filters">
          <SearchField name="Competitions" value={query} onChange={search} />
          <Picker
            label="Country or region"
            placeholder="All countries & regions"
            items={options(competitions.map((c) => c.country))}
            value={country}
            onChange={(v) => {
              setCountry(v);
              choose("");
            }}
          />
          <Picker
            label="Competition"
            placeholder="All competitions"
            items={available}
            value={id}
            onChange={choose}
          />
        </div>
      </div>
      {!filtered.length && <None name="competitions" />}
      <div className="regions">
        {[...groups].map(([region, items]) => (
          <section className="region" key={region}>
            <h2>{region}</h2>
            {items.map((c) => (
              <Link key={c.id} href={"/leagues/" + c.id} className="entity" prefetch={false}>
                <Media id={c.externalId} />
                <div>
                  <strong>{c.name}</strong>
                  <small>Season {c.currentSeason}</small>
                </div>
                <ArrowUpRight size={17} />
              </Link>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}
