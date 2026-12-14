"use client";

import { ErrorState } from "@/components/ui/States";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <ErrorState
        message={error.message || "Unexpected error loading match data."}
        onRetry={reset}
      />
    </div>
  );
}
