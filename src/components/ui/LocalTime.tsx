"use client";

import { useHydrated } from "@/lib/utils/useHydrated";
import { formatLocalTime } from "@/lib/utils/format";

export function LocalTime({ utcIso }: { utcIso: string }) {
  const label = useHydrated() ? formatLocalTime(utcIso) : "--:--";

  return (
    <span className="font-mono text-xs text-muted tabular-nums" title={utcIso}>
      {label}
    </span>
  );
}
