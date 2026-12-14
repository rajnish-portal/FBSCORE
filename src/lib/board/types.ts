export type WidgetKind =
  | "live-matches"
  | "upcoming"
  | "results"
  | "league-table"
  | "top-scorers"
  | "top-assists"
  | "league-shortcuts";

export type WidgetColSpan = 4 | 6 | 8 | 12;
export type WidgetRowSpan = 1 | 2 | 3;

export interface DashboardWidgetConfig {
  id: string;
  kind: WidgetKind;
  title: string;
  colSpan: WidgetColSpan;
  rowSpan: WidgetRowSpan;
  competitionId?: string;
}

export interface WidgetCatalogItem {
  kind: WidgetKind;
  label: string;
  description: string;
  defaultColSpan: WidgetColSpan;
  defaultRowSpan: WidgetRowSpan;
  needsCompetition?: boolean;
}
