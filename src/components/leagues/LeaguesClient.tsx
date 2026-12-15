"use client";
import {Photo} from "@/components/ui/Photo";

import { useMemo, useState } from "react";
import Link from "@/components/ui/Link";
import { Search } from "lucide-react";
import { Competition } from "@/lib/providers/types";
import { EmptyState } from "@/components/ui/States";

export function LeaguesClient({
  competitions,
}: {
  competitions: Competition[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return competitions;
    return competitions.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [competitions, query]);

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter running competitions..."
          className="min-h-[44px] w-full rounded-full border border-border bg-surface pl-10 pr-4 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No competitions found"
          description="Try a different league or country name."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((comp) => (
            <Link
              key={comp.id}
              href={`/leagues/${comp.id}`}
              className="flex min-h-[104px] flex-col justify-between rounded-xl border border-border bg-surface p-4 transition-colors duration-150 hover:border-accent/60"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Photo src={comp.logoUrl} size={38}/>
                  <h2 className="text-sm font-semibold text-foreground">
                    {comp.name}
                  </h2>
                </div>
                <span className="rounded-full border border-border bg-background px-2 py-0.5 font-mono text-[10px] text-muted">
                  {comp.country}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-muted">
                Season {comp.currentSeason} {comp.description}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
