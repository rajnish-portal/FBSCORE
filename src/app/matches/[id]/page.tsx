import {MatchView} from "@/components/views/MatchView";
import {isSnapshotMatch} from "@/lib/majorLeagues";
import {getOverview} from "@/lib/football";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getFootballProvider } from "@/lib/providers";
import { LoadingState } from "@/components/ui/States";

async function MatchDetailContent({ id }: { id: string }) {
  await connection();
  const provider = getFootballProvider();
  const overview=await getOverview();
  const match = isSnapshotMatch(id)?[...overview.upcoming,...overview.results].find(m=>m.id===id):await provider.getMatchById(id);

  if (!match) {
    notFound();
  }

  return <MatchView match={match} results={overview.results} />;
}

async function PageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <LoadingState rows={4} />
        </div>
      }
    >
      <MatchDetailContent id={id} />
    </Suspense>
  );
}

export default function Page(props:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<div role="status" className="rounded-3xl bg-white p-6 text-muted">Loading…</div>}><PageContent {...props}/></Suspense>;
}
