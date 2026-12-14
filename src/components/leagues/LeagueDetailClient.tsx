"use client";

import { useState } from "react";
import {
  MatchWithRelations,
  PlayerStatWithTeam,
  ProviderCapabilities,
  StandingRowWithTeam,
} from "@/lib/providers/types";
import { StandingsTable } from "@/components/leagues/StandingsTable";
import { TopStatsTable } from "@/components/leagues/TopStatsTable";
import { MatchRow } from "@/components/matches/MatchRow";
import { EmptyState } from "@/components/ui/States";

interface LeagueDetailClientProps {
  capabilities: ProviderCapabilities;
  standings: StandingRowWithTeam[];
  matches: MatchWithRelations[];
  topScorers: PlayerStatWithTeam[];
  topAssists: PlayerStatWithTeam[];
}

type TabKey = "table" | "fixtures" | "scorers" | "assists";

export function LeagueDetailClient({
  capabilities,
  standings,
  matches,
  topScorers,
  topAssists,
}: LeagueDetailClientProps) {
  const tabs: { key: TabKey; label: string; visible: boolean }[] = [
    {
      key: "table",
      label: "Table",
      visible: capabilities.standings && standings.length > 0,
    },
    {
      key: "fixtures",
      label: "Fixtures & Results",
      visible: matches.length > 0,
    },
    {
      key: "scorers",
      label: "Top Scorers",
      visible: topScorers.length > 0,
    },
    {
      key: "assists",
      label: "Top Assists",
      visible: capabilities.topAssists && topAssists.length > 0,
    },
  ];

  const visibleTabs = tabs.filter((t) => t.visible);
  const [activeTab, setActiveTab] = useState<TabKey>(
    visibleTabs[0]?.key ?? "fixtures"
  );

  if (visibleTabs.length === 0) {
    return (
      <EmptyState
        title="No competition data yet"
        description="Standings, fixtures, and player stats will appear once synced."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div
        className="flex items-center gap-2 overflow-x-auto border-b border-border pb-3"
        role="tablist"
      >
        {visibleTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`min-h-[44px] shrink-0 rounded-full border px-4 text-xs font-medium transition-colors duration-150 ${
              activeTab === tab.key
                ? "border-accent bg-accent/10 text-accent"
                : "border-border bg-surface text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "table" && <StandingsTable rows={standings} />}

      {activeTab === "fixtures" &&
        (matches.length === 0 ? (
          <EmptyState
            title="No matches yet"
            description="No fixtures or results are currently available for this competition."
          />
        ) : (
          <div className="space-y-2">
            {matches.map((match) => (
              <MatchRow key={match.id} match={match} showEvents />
            ))}
          </div>
        ))}

      {activeTab === "scorers" && (
        <TopStatsTable
          title="Top Scorers"
          valueLabel="Goals"
          rows={topScorers}
        />
      )}

      {activeTab === "assists" && capabilities.topAssists && (
        <TopStatsTable
          title="Top Assists"
          valueLabel="Assists"
          rows={topAssists}
        />
      )}
    </div>
  );
}
