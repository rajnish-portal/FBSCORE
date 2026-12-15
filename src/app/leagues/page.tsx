import { Suspense } from "react";
import { connection } from "next/server";
import { getOverview } from "@/lib/football";
import { LeaguesClient } from "@/components/leagues/LeaguesClient";
import { LoadingState } from "@/components/ui/States";


export const metadata = {
  title: "Competitions — FBScore",
  description: "Browse and search football leagues and tournaments.",
};

async function LeaguesContent() {
  await connection();
  const {competitions} = await getOverview();

  return <LeaguesClient competitions={competitions} />;
}

export default function LeaguesPage() {
  return <Suspense fallback={<LoadingState rows={4}/>}><LeaguesContent/></Suspense>;
}
