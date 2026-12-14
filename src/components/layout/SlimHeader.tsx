"use client";

import { Check, Pencil, Plus, RotateCcw } from "lucide-react";
import { useBoard } from "@/lib/board/BoardContext";

export function BoardToolbar() {
  const { isEditMode, toggleEditMode, setAddModalOpen, resetLayout } = useBoard();
  return (
    <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-3 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Your board</h1>
        <p className="mt-1 text-sm text-muted">Customize your widgets on this device.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {isEditMode && (
          <>
            <button type="button" className="pill bg-surface" onClick={() => setAddModalOpen(true)}>
              <Plus size={16} aria-hidden /> Add widget
            </button>
            <button type="button" className="pill bg-surface" onClick={resetLayout}>
              <RotateCcw size={16} aria-hidden /> Reset layout
            </button>
          </>
        )}
        <button type="button" className="pill bg-foreground text-surface" aria-pressed={isEditMode}
          onClick={toggleEditMode}>
          {isEditMode ? <><Check size={16} aria-hidden />Done</> : <><Pencil size={16} aria-hidden />Edit</>}
        </button>
      </div>
    </header>
  );
}
