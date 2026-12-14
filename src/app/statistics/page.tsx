import { Suspense } from "react";
import {connection} from "next/server";
import {Explore} from "@/components/Explore";
import {getOverview} from "@/lib/football";
async function PageContent(){
  await connection();
  return <Explore kind="Statistics" data={await getOverview()}/>;
}

export default function Page() {
  return <Suspense fallback={<div role="status" className="rounded-3xl bg-white p-6 text-muted">Loading…</div>}><PageContent /></Suspense>;
}
