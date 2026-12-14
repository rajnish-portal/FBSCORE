import { DashboardWidgetConfig, WidgetCatalogItem } from "@/lib/board/types";

export const BOARD_STORAGE_KEY = "footscore.dashboard.layout.v1";

export const WIDGET_CATALOG: WidgetCatalogItem[] = [
  {
    kind: "live-matches",
    label: "Live matches",
    description: "In-play matches grouped by league with live score updates.",
    defaultColSpan: 6,
    defaultRowSpan: 2,
  },
  {
    kind: "upcoming",
    label: "Upcoming",
    description: "Next 14 days of fixtures in your local timezone.",
    defaultColSpan: 6,
    defaultRowSpan: 2,
  },
  {
    kind: "results",
    label: "Results",
    description: "Finished matches from currently running seasons.",
    defaultColSpan: 6,
    defaultRowSpan: 2,
  },
  {
    kind: "league-table",
    label: "League table",
    description: "Standings & group tables for a selected competition.",
    defaultColSpan: 6,
    defaultRowSpan: 2,
    needsCompetition: true,
  },
  {
    kind: "top-scorers",
    label: "Top scorers",
    description: "Goal leaders for a selected competition.",
    defaultColSpan: 4,
    defaultRowSpan: 2,
    needsCompetition: true,
  },
  {
    kind: "top-assists",
    label: "Top assists",
    description: "Assist leaders (shown when provided by active data source).",
    defaultColSpan: 4,
    defaultRowSpan: 2,
    needsCompetition: true,
  },
  {
    kind: "league-shortcuts",
    label: "League shortcuts",
    description: "Quick-access cards for all currently running competitions.",
    defaultColSpan: 12,
    defaultRowSpan: 1,
  },
];

export function createDefaultLayout(
  defaultCompetitionId?: string
): DashboardWidgetConfig[] {
  return [
    {
      id: "w-live-matches",
      kind: "live-matches",
      title: "Live Matches",
      colSpan: 6,
      rowSpan: 2,
    },
    {
      id: "w-upcoming",
      kind: "upcoming",
      title: "Upcoming Fixtures",
      colSpan: 6,
      rowSpan: 2,
    },
    {
      id: "w-league-table",
      kind: "league-table",
      title: "League Table",
      colSpan: 6,
      rowSpan: 2,
      competitionId: defaultCompetitionId,
    },
    {
      id: "w-results",
      kind: "results",
      title: "Recent Results",
      colSpan: 6,
      rowSpan: 2,
    },
    {
      id: "w-top-scorers",
      kind: "top-scorers",
      title: "Top Scorers",
      colSpan: 4,
      rowSpan: 2,
      competitionId: defaultCompetitionId,
    },
    {
      id: "w-top-assists",
      kind: "top-assists",
      title: "Top Assists",
      colSpan: 4,
      rowSpan: 2,
      competitionId: defaultCompetitionId,
    },
    {
      id: "w-league-shortcuts",
      kind: "league-shortcuts",
      title: "League Shortcuts",
      colSpan: 4,
      rowSpan: 2,
    },
  ];
}
