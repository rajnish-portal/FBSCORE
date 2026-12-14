import { AlertTriangle, CalendarX2 } from "lucide-react";

export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 w-full animate-pulse rounded-lg border border-border bg-surface/80"
        />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-12 text-center">
      <CalendarX2 className="mb-3 h-7 w-7 text-muted" aria-hidden="true" />
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-muted">{description}</p>
    </div>
  );
}

export function ErrorState({
  message = "Could not load match data right now.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-live/30 bg-surface px-6 py-12 text-center">
      <AlertTriangle className="mb-3 h-7 w-7 text-live" aria-hidden="true" />
      <h3 className="text-sm font-medium text-foreground">Something went wrong</h3>
      <p className="mt-1 max-w-md text-xs text-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 min-h-[44px] rounded-full border border-border bg-background px-5 text-xs font-medium text-foreground transition-colors duration-150 hover:border-accent"
        >
          Try again
        </button>
      )}
    </div>
  );
}
