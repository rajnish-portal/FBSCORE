"use client";

import { useEffect, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  Competition,
  MatchStatus,
  MatchWithRelations,
  PlayerStatWithTeam,
  StandingRowWithTeam,
} from "@/lib/providers/types";
import { useBoard } from "@/lib/board/BoardContext";
import { WidgetTile } from "@/components/board/WidgetTile";
import { AddWidgetModal } from "@/components/board/AddWidgetModal";
import { LiveMatchesWidget } from "@/components/board/widgets/LiveMatchesWidget";
import { UpcomingWidget } from "@/components/board/widgets/UpcomingWidget";
import { ResultsWidget } from "@/components/board/widgets/ResultsWidget";
import { LeagueTableWidget } from "@/components/board/widgets/LeagueTableWidget";
import { TopScorersWidget } from "@/components/board/widgets/TopScorersWidget";
import { TopAssistsWidget } from "@/components/board/widgets/TopAssistsWidget";
import { LeagueShortcutsWidget } from "@/components/board/widgets/LeagueShortcutsWidget";

interface DashboardBoardProps {
  initialLive: MatchWithRelations[];
  initialUpcoming: MatchWithRelations[];
  initialResults: MatchWithRelations[];
  competitions: Competition[];
  standingsByComp: Record<string, StandingRowWithTeam[]>;
  scorersByComp: Record<string, PlayerStatWithTeam[]>;
  assistsByComp: Record<string, PlayerStatWithTeam[]>;
  supportsAssists: boolean;
  initialUpdatedAt: string | null;
}

export function DashboardBoard({
  initialLive,
  initialUpcoming,
  initialResults,
  competitions,
  standingsByComp,
  scorersByComp,
  assistsByComp,
  supportsAssists,
  initialUpdatedAt,
}: DashboardBoardProps) {
  const {
    isEditMode,
    addModalOpen,
    setAddModalOpen,
    widgets,
    hydrated,
    addWidget,
    removeWidget,
    resizeWidget,
    setWidgetCompetition,
    moveWidget,
    resetLayout,
  } = useBoard();

  const [liveMatches, setLiveMatches] =
    useState<MatchWithRelations[]>(initialLive);
  const [lastUpdated, setLastUpdated] = useState<string | null>(
    initialUpdatedAt
  );
  const [flashedIds, setFlashedIds] = useState<Set<string>>(new Set());
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel("dashboard-live-matches")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "matches" },
        (payload) => {
          const row = payload.new as Record<string, unknown> | undefined;
          if (!row || !row.id) return;

          const updatedId = String(row.id);
          const nextStatus = row.status as MatchStatus;
          const nextHome =
            row.home_score !== null && row.home_score !== undefined
              ? Number(row.home_score)
              : null;
          const nextAway =
            row.away_score !== null && row.away_score !== undefined
              ? Number(row.away_score)
              : null;
          const nextMinute =
            row.minute !== null && row.minute !== undefined
              ? Number(row.minute)
              : null;
          const nextUpdatedAt = row.updated_at
            ? String(row.updated_at)
            : new Date().toISOString();

          setLastUpdated(nextUpdatedAt);

          setLiveMatches((prev) => {
            const idx = prev.findIndex((m) => m.id === updatedId);
            if (idx === -1) return prev;

            const current = prev[idx];
            if (
              current.homeScore !== nextHome ||
              current.awayScore !== nextAway
            ) {
              setFlashedIds((s) => new Set(s).add(updatedId));
              setTimeout(() => {
                setFlashedIds((s) => {
                  const copy = new Set(s);
                  copy.delete(updatedId);
                  return copy;
                });
              }, 1500);
            }

            if (nextStatus !== "LIVE" && nextStatus !== "HT") {
              return prev.filter((m) => m.id !== updatedId);
            }

            const copy = [...prev];
            copy[idx] = {
              ...current,
              status: nextStatus,
              minute: nextMinute,
              homeScore: nextHome,
              awayScore: nextAway,
              updatedAt: nextUpdatedAt,
            };
            return copy;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fallbackCompId = competitions[0]?.id ?? "";

  function renderCompetitionSelect(widgetId: string, selectedId?: string) {
    if (competitions.length === 0) return null;
    const value =
      selectedId && competitions.some((c) => c.id === selectedId)
        ? selectedId
        : fallbackCompId;

    return (
      <select
        aria-label="Select competition"
        value={value}
        onChange={(e) => setWidgetCompetition(widgetId, e.target.value)}
        className="min-h-[36px] max-w-[160px] truncate rounded-lg border border-border bg-background px-2 text-[11px] text-foreground focus:border-accent focus:outline-none"
      >
        {competitions.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-6">
      {isEditMode && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/30 bg-accent/5 px-4 py-2.5 text-xs text-foreground">
          <span>
            <strong className="text-accent">Edit mode:</strong> Drag widgets to
            reorder, resize width/height, or add and remove tiles. Saved
            automatically in your browser.
          </span>
        </div>
      )}

      {widgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <p className="text-sm font-semibold text-foreground">
            Your dashboard is empty
          </p>
          <p className="mt-1 text-xs text-muted">
            Add widgets or reset to the default layout.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent/10 px-4 text-xs font-medium text-accent hover:bg-accent/20"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add widget</span>
            </button>
            <button
              type="button"
              onClick={resetLayout}
              className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:border-foreground/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset layout</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {widgets.map((widget) => {
            const compId =
              widget.competitionId &&
              competitions.some((c) => c.id === widget.competitionId)
                ? widget.competitionId
                : fallbackCompId;

            let headerRight: React.ReactNode = null;
            let body: React.ReactNode = null;

            switch (widget.kind) {
              case "live-matches":
                headerRight = (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-live/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-live">
                    <span className="h-1.5 w-1.5 rounded-full bg-live" />
                    <span>LIVE {liveMatches.length}</span>
                  </span>
                );
                body = (
                  <LiveMatchesWidget
                    matches={liveMatches}
                    flashedIds={flashedIds}
                  />
                );
                break;

              case "upcoming":
                body = <UpcomingWidget matches={initialUpcoming} />;
                break;

              case "results":
                body = <ResultsWidget matches={initialResults} />;
                break;

              case "league-table":
                headerRight = renderCompetitionSelect(widget.id, compId);
                body = (
                  <LeagueTableWidget rows={standingsByComp[compId] ?? []} />
                );
                break;

              case "top-scorers":
                headerRight = renderCompetitionSelect(widget.id, compId);
                body = (
                  <TopScorersWidget rows={scorersByComp[compId] ?? []} />
                );
                break;

              case "top-assists":
                headerRight = renderCompetitionSelect(widget.id, compId);
                body = (
                  <TopAssistsWidget
                    rows={assistsByComp[compId] ?? []}
                    supported={supportsAssists}
                  />
                );
                break;

              case "league-shortcuts":
                body = <LeagueShortcutsWidget competitions={competitions} />;
                break;
            }

            return (
              <WidgetTile
                key={widget.id}
                widget={widget}
                isEditMode={isEditMode}
                isLoading={!hydrated}
                lastUpdatedIso={lastUpdated}
                headerRight={headerRight}
                onRemove={removeWidget}
                onResize={resizeWidget}
                onDragStart={(id) => setDraggingId(id)}
                onDragOver={(e) => {
                  if (isEditMode) e.preventDefault();
                }}
                onDrop={(targetId) => {
                  if (draggingId) {
                    moveWidget(draggingId, targetId);
                    setDraggingId(null);
                  }
                }}
              >
                {body}
              </WidgetTile>
            );
          })}
        </div>
      )}

      <AddWidgetModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        competitions={competitions}
        onAdd={addWidget}
      />
    </div>
  );
}
