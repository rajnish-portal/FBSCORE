import { Suspense } from "react";
import Link from "next/link";
import {notFound} from "next/navigation";
import {connection} from "next/server";
import {getOverview} from "@/lib/football";
import {Photo} from "@/components/ui/Photo";
async function PageContent({params}:{params:Promise<{id:string}>}){
 await connection();
 const {id}=await params;
 const p=(await getOverview()).players.find(player=>player.id===id);
 if(!p)notFound();
 return <article className="space-y-5">
 <section className="flex flex-wrap items-center gap-6 rounded-3xl bg-white p-8"><Photo src={p.photo} size={112}/><div><p className="text-sm text-muted">{[p.position,p.nationality].filter(Boolean).join(" · ")}</p><h1 className="mb-3 text-3xl font-bold">{p.name}</h1><Link href={"/teams/"+p.team.id} className="inline-flex items-center gap-2 font-semibold"><Photo src={p.team.logoUrl} size={22}/>{p.team.name} ↗</Link></div></section>
 <Link className="block text-xl font-semibold" href={"/leagues/"+p.competition.id}>{p.competition.name} · {p.season} ↗</Link>
 <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">{Object.entries({Goals:p.goals,Assists:p.assists,Appearances:p.appearances,Minutes:p.minutes,"Yellow cards":p.yellow,"Red cards":p.red}).map(([k,v])=>v!=null&&<div key={k} className="rounded-3xl bg-white p-6"><dt className="text-sm text-muted">{k}</dt><dd className="mt-4 text-4xl font-semibold">{v}</dd></div>)}</dl></article>
}

export default function Page(props:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<div role="status" className="rounded-3xl bg-white p-6 text-muted">Loading…</div>}><PageContent {...props}/></Suspense>;
}
