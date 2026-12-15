import {BoardView} from "@/components/views/BoardView";
import { Suspense } from "react";
import { connection } from "next/server";
import { getOverview } from "@/lib/football";
import { LoadingState } from "@/components/ui/States";

async function Board() {
  await connection();
  return <BoardView data={await getOverview()} />;
}

export default function SettingsPage() {
  return <Suspense fallback={<LoadingState rows={6} />}><Board /></Suspense>;
}
