"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useHydrated } from "@/lib/utils/useHydrated";
import {
  DashboardWidgetConfig,
  WidgetColSpan,
  WidgetKind,
  WidgetRowSpan,
} from "@/lib/board/types";
import {
  BOARD_STORAGE_KEY,
  createDefaultLayout,
  WIDGET_CATALOG,
} from "@/lib/board/defaultLayout";

interface BoardContextValue {
  isEditMode: boolean;
  setIsEditMode: (v: boolean) => void;
  toggleEditMode: () => void;
  addModalOpen: boolean;
  setAddModalOpen: (v: boolean) => void;
  widgets: DashboardWidgetConfig[];
  hydrated: boolean;
  addWidget: (kind: WidgetKind, competitionId?: string) => void;
  removeWidget: (id: string) => void;
  resizeWidget: (id: string, colSpan: WidgetColSpan, rowSpan: WidgetRowSpan) => void;
  setWidgetCompetition: (id: string, competitionId: string) => void;
  moveWidget: (fromId: string, toId: string) => void;
  resetLayout: () => void;
}

const BoardContext = createContext<BoardContextValue | null>(null);

export function BoardProvider({
  children,
  defaultCompetitionId,
}: {
  children: React.ReactNode;
  defaultCompetitionId?: string;
}) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const hydrated = useHydrated();
  const [widgets, setWidgets] = useState<DashboardWidgetConfig[]>(() => {
    const defaults = createDefaultLayout(defaultCompetitionId);
    if (typeof window === "undefined") return defaults;
    try {
      const raw = window.localStorage.getItem(BOARD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DashboardWidgetConfig[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore malformed localStorage and keep defaults
    }
    return defaults;
  });

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(widgets));
    } catch {
      // Ignore storage quota errors
    }
  }, [widgets, hydrated]);

  const toggleEditMode = useCallback(() => {
    setIsEditMode((prev) => !prev);
  }, []);

  const addWidget = useCallback(
    (kind: WidgetKind, competitionId?: string) => {
      const meta = WIDGET_CATALOG.find((w) => w.kind === kind);
      if (!meta) return;
      const newWidget: DashboardWidgetConfig = {
        id: `w-${kind}-${Date.now()}`,
        kind,
        title: meta.label,
        colSpan: meta.defaultColSpan,
        rowSpan: meta.defaultRowSpan,
        competitionId: meta.needsCompetition
          ? competitionId ?? defaultCompetitionId
          : undefined,
      };
      setWidgets((prev) => [...prev, newWidget]);
    },
    [defaultCompetitionId]
  );

  const removeWidget = useCallback((id: string) => {
    setWidgets((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const resizeWidget = useCallback(
    (id: string, colSpan: WidgetColSpan, rowSpan: WidgetRowSpan) => {
      setWidgets((prev) =>
        prev.map((w) => (w.id === id ? { ...w, colSpan, rowSpan } : w))
      );
    },
    []
  );

  const setWidgetCompetition = useCallback(
    (id: string, competitionId: string) => {
      setWidgets((prev) =>
        prev.map((w) => (w.id === id ? { ...w, competitionId } : w))
      );
    },
    []
  );

  const moveWidget = useCallback((fromId: string, toId: string) => {
    if (fromId === toId) return;
    setWidgets((prev) => {
      const fromIdx = prev.findIndex((w) => w.id === fromId);
      const toIdx = prev.findIndex((w) => w.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  }, []);

  const resetLayout = useCallback(() => {
    const defaults = createDefaultLayout(defaultCompetitionId);
    setWidgets(defaults);
    try {
      window.localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(defaults));
    } catch {
      // Ignore storage errors
    }
  }, [defaultCompetitionId]);

  return (
    <BoardContext.Provider
      value={{
        isEditMode,
        setIsEditMode,
        toggleEditMode,
        addModalOpen,
        setAddModalOpen,
        widgets: hydrated ? widgets : createDefaultLayout(defaultCompetitionId),
        hydrated,
        addWidget,
        removeWidget,
        resizeWidget,
        setWidgetCompetition,
        moveWidget,
        resetLayout,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  const ctx = useContext(BoardContext);
  if (!ctx) {
    throw new Error("useBoard must be used inside BoardProvider");
  }
  return ctx;
}
