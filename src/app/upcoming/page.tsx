import { LoadingState } from "@/components/ui/States";
import { Suspense } from "react";
import { connection } from "next/server";
import { Explore } from "@/components/Explore";
import { getOverview } from "@/lib/football";
async function PageContent() {
  await connection();
  return <Explore kind="Matches" initial="Upcoming" data={await getOverview()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PageContent />
    </Suspense>
  );
}
