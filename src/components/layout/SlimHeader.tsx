"use client";

import { Settings, Check, Pencil, Plus, RotateCcw } from "lucide-react";
import { useBoard } from "@/lib/board/BoardContext";

export function BoardToolbar() {
  const { isEditMode, toggleEditMode, setAddModalOpen, resetLayout } = useBoard();
  return (
    <header className="panel spread">
      <div>
        <h1 className="section-title flex items-center gap-2"><Settings size={22}/>Settings</h1>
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
