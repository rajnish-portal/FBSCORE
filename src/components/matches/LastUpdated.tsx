"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { formatUtcTimestamp } from "@/lib/utils/format";

const STALE_THRESHOLD_MS = 5 * 60 * 1000;

export function LastUpdated({ isoTimestamp, live=true }: { isoTimestamp: string | null; live?:boolean }) {
  const [formatted, setFormatted] = useState<string>("");
  const [isStale, setIsStale] = useState<boolean>(false);

  useEffect(() => {
    function evaluate() {
      if (!isoTimestamp) {
        setFormatted("");
        setIsStale(true);
        return;
      }
      const date = new Date(isoTimestamp);
      setFormatted(live ? formatUtcTimestamp(date) : date.toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}));
      setIsStale(live && Date.now() - date.getTime() > STALE_THRESHOLD_MS);
    }

    evaluate();
    const timer = setInterval(evaluate, 30_000);
    return () => clearInterval(timer);
  }, [isoTimestamp,live]);

  if (!isoTimestamp) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-xs text-amber-800">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Waiting for first sync</span>
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
        <RefreshCw className="h-3 w-3 text-accent" aria-hidden="true" />
        <span>Last updated {formatted || "just now"}</span>
      </span>
      {isStale && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-800">
          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Data is older than 5 minutes</span>
        </span>
      )}
    </div>
  );
}
