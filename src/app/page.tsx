import {DashboardView} from "@/components/views/DashboardView";
import { Suspense } from "react";
import { connection } from "next/server";
import { getOverview } from "@/lib/football";
import { LoadingState } from "@/components/ui/States";
import "./dashboard.css";

async function Dashboard() {
  await connection();
  return <DashboardView data={await getOverview()} />;
}

export default function HomePage() {
  return <Suspense fallback={<LoadingState rows={6} />}><Dashboard /></Suspense>;
}
