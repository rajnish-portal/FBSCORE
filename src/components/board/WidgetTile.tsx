"use client";

import { useRef } from "react";
import { GripVertical, X } from "lucide-react";
import {
  DashboardWidgetConfig,
  WidgetColSpan,
  WidgetRowSpan,
} from "@/lib/board/types";
import { LastUpdated } from "@/components/matches/LastUpdated";
import { ErrorState, LoadingState } from "@/components/ui/States";

interface WidgetTileProps {
  widget: DashboardWidgetConfig;
  isEditMode: boolean;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  lastUpdatedIso: string | null;
  headerRight?: React.ReactNode;
  onRemove: (id: string) => void;
  onResize: (id: string, colSpan: WidgetColSpan, rowSpan: WidgetRowSpan) => void;
  onDragStart: (id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDrop: (id: string) => void;
  children: React.ReactNode;
}

const COL_SPAN_CLASS: Record<WidgetColSpan, string> = {
  4: "lg:col-span-4",
  6: "lg:col-span-6",
  8: "lg:col-span-8",
  12: "lg:col-span-12",
};

const ROW_HEIGHT_CLASS: Record<WidgetRowSpan, string> = {
  1: "lg:min-h-[220px] max-h-[350px]",
  2: "lg:min-h-[380px] max-h-[480px]",
  3: "lg:min-h-[540px] max-h-[680px]",
};

export function WidgetTile({
  widget,
  isEditMode,
  isLoading = false,
  error = null,
  onRetry,
  lastUpdatedIso,
  headerRight,
  onRemove,
  onResize,
  onDragStart,
  onDragOver,
  onDrop,
  children,
}: WidgetTileProps) {
  const tileRef = useRef<HTMLDivElement>(null);

  function handleCornerResize(e: React.PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startCol = widget.colSpan;
    const startRow = widget.rowSpan;

    function onPointerMove(ev: PointerEvent) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      const colSteps: WidgetColSpan[] = [4, 6, 8, 12];
      const curColIdx = colSteps.indexOf(startCol);
      const colDelta = Math.round(dx / 120);
      const nextColIdx = Math.max(
        0,
        Math.min(colSteps.length - 1, curColIdx + colDelta)
      );

      const rowSteps: WidgetRowSpan[] = [1, 2, 3];
      const curRowIdx = rowSteps.indexOf(startRow);
      const rowDelta = Math.round(dy / 120);
      const nextRowIdx = Math.max(
        0,
        Math.min(rowSteps.length - 1, curRowIdx + rowDelta)
      );

      onResize(widget.id, colSteps[nextColIdx], rowSteps[nextRowIdx]);
    }

    function onPointerUp() {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  return (
    <article
      ref={tileRef}
      draggable={isEditMode}
      onDragStart={() => onDragStart(widget.id)}
      onDragOver={(e) => onDragOver(e, widget.id)}
      onDrop={() => onDrop(widget.id)}
      className={`col-span-1 ${COL_SPAN_CLASS[widget.colSpan]} ${
        ROW_HEIGHT_CLASS[widget.rowSpan]
      } relative min-w-0 flex flex-col overflow-hidden rounded-3xl border bg-surface transition-colors duration-150 ${
        isEditMode
          ? "border-accent/40 ring-1 ring-accent/20"
          : "border-border hover:border-foreground/20"
      }`}
    >
      {/* Tile Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {isEditMode && (
            <span
              className="flex min-h-[36px] min-w-[28px] cursor-grab items-center justify-center text-muted active:cursor-grabbing"
              title="Drag to reorder"
              aria-hidden="true"
            >
              <GripVertical className="h-4 w-4" />
            </span>
          )}
          <h2 className="truncate text-sm font-semibold text-foreground">
            {widget.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {headerRight}
          {isEditMode && (
            <div className="flex items-center gap-1">
              <select
                aria-label={`Resize ${widget.title} width`}
                value={widget.colSpan}
                onChange={(e) =>
                  onResize(
                    widget.id,
                    Number(e.target.value) as WidgetColSpan,
                    widget.rowSpan
                  )
                }
                className="min-h-[36px] rounded-md border border-border bg-background px-1.5 font-mono text-[11px] text-muted focus:border-accent focus:outline-none"
              >
                <option value={4}>1/3</option>
                <option value={6}>1/2</option>
                <option value={8}>2/3</option>
                <option value={12}>Full</option>
              </select>
              <select
                aria-label={`Resize ${widget.title} height`}
                value={widget.rowSpan}
                onChange={(e) =>
                  onResize(
                    widget.id,
                    widget.colSpan,
                    Number(e.target.value) as WidgetRowSpan
                  )
                }
                className="min-h-[36px] rounded-md border border-border bg-background px-1.5 font-mono text-[11px] text-muted focus:border-accent focus:outline-none"
              >
                <option value={1}>S</option>
                <option value={2}>M</option>
                <option value={3}>L</option>
              </select>
              <button
                type="button"
                onClick={() => onRemove(widget.id)}
                aria-label={`Remove ${widget.title}`}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-live/15 hover:text-live"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tile Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <LoadingState rows={3} />
        ) : error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : (
          children
        )}
      </div>

      {/* Tile Footer: Last updated */}
      <div className="flex items-center justify-between gap-2 border-t border-border/60 bg-background/40 px-4 py-2">
        <LastUpdated isoTimestamp={lastUpdatedIso} />
        {isEditMode && (
          <button
            type="button"
            onPointerDown={handleCornerResize}
            aria-label={`Drag corner to resize ${widget.title}`}
            title="Drag to resize"
            className="hidden h-6 w-6 cursor-nwse-resize items-center justify-center rounded text-muted hover:text-accent lg:flex"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M9 1L1 9M9 5L5 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
    </article>
  );
}
