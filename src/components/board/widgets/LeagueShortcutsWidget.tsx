import Link from "@/components/ui/Link";
import { Trophy } from "lucide-react";
import { Competition } from "@/lib/providers/types";
import { EmptyState } from "@/components/ui/States";

export function LeagueShortcutsWidget({
  competitions,
}: {
  competitions: Competition[];
}) {
  if (competitions.length === 0) {
    return (
      <EmptyState
        title="No running leagues"
        description="Active competitions will appear here once synced."
      />
    );
  }

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {competitions.map((comp) => (
        <Link
          key={comp.id}
          href={`/leagues/${comp.id}`}
          className="flex min-h-[52px] items-center justify-between gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2.5 transition-colors duration-150 hover:border-accent/60"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            {comp.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={comp.logoUrl}
                alt=""
                width={20}
                height={20}
                loading="lazy"
                className="h-5 w-5 shrink-0 object-contain"
              />
            ) : (
              <Trophy
                className="h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
            )}
            <span className="truncate text-xs font-medium text-foreground">
              {comp.name}
            </span>
          </span>
          {comp.country && (
            <span className="shrink-0 rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-muted">
              {comp.country}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}
