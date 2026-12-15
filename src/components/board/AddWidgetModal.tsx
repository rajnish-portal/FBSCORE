"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { Competition } from "@/lib/providers/types";
import { WIDGET_CATALOG } from "@/lib/board/defaultLayout";
import { WidgetKind } from "@/lib/board/types";

interface AddWidgetModalProps {
  open: boolean;
  onClose: () => void;
  competitions: Competition[];
  onAdd: (kind: WidgetKind, competitionId?: string) => void;
}

export function AddWidgetModal({
  open,
  onClose,
  competitions,
  onAdd,
}: AddWidgetModalProps) {
  const [selectedComp, setSelectedComp] = useState<string>(
    competitions[0]?.id ?? ""
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex overflow-y-auto items-start justify-center bg-black/75 px-4 py-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Add dashboard widget"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Add Widget
            </h2>
            <p className="text-xs text-muted">
              Choose a football widget to place on your dashboard.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {competitions.length > 0 && (
          <div className="border-b border-border bg-background/50 px-5 py-3">
            <label className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>Competition for table &amp; player widgets:</span>
              <select
                value={selectedComp}
                onChange={(e) => setSelectedComp(e.target.value)}
                className="min-h-[44px] max-w-full rounded-full border border-border bg-surface px-3 text-xs text-foreground focus:border-accent focus:outline-none"
              >
                {competitions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.country ? `${c.country} · ` : ""}
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        <div className="grid max-h-[60vh] gap-2.5 overflow-y-auto p-4 sm:grid-cols-2">
          {WIDGET_CATALOG.map((item) => (
            <button
              key={item.kind}
              type="button"
              onClick={() => {
                onAdd(
                  item.kind,
                  item.needsCompetition ? selectedComp : undefined
                );
                onClose();
              }}
              className="flex min-h-[84px] items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5 text-left transition-colors duration-150 hover:border-accent"
            >
              <div>
                <p className="text-xs font-semibold text-foreground">
                  {item.label}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
              <Plus className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
