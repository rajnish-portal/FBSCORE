import { Suspense } from "react";
import Link from "next/link";
import {notFound} from "next/navigation";
import {connection} from "next/server";
import {getOverview} from "@/lib/football";
import {Photo} from "@/components/ui/Photo";
import {Person} from "@/components/Explore";
import {MatchRow} from "@/components/matches/MatchRow";
import {getSupabaseServerClient} from "@/lib/supabase/server";
import {mapMatch,MATCH_SELECT} from "@/lib/providers/supabaseProvider";

async function PageContent({params}:{params:Promise<{id:string}>}){
 await connection();
 const {id}=await params;
 const d=await getOverview();
 const team=d.teams.find(t=>t.id===id);
 const db=getSupabaseServerClient();
 if(!team||!db)notFound();
 const {data}=await db.from("matches").select(MATCH_SELECT).or(`home_team_id.eq.${team.id},away_team_id.eq.${team.id}`).order("kickoff_utc",{ascending:false}).limit(50).throwOnError();
 const matches=data.map(mapMatch);
 const players=d.players.filter(p=>p.team.id===id);
 const table=d.standings.filter(r=>r.teamId===id);
 const leagues=d.competitions.filter(c=>matches.some(m=>m.competitionId===c.id)||table.some(r=>r.competitionId===c.id));
 return <div className="space-y-5">
 <section className="flex flex-wrap items-center gap-5 rounded-3xl bg-white p-6"><Photo size={78} src={team.logoUrl}/><div><p className="text-sm text-muted">{team.country}</p><h1 className="text-3xl font-bold">{team.name}</h1>{leagues.map(c=><Link key={c.id} className="block text-accent" href={"/leagues/"+c.id}>{c.name} ↗</Link>)}</div></section>
 {table.map(r=><div key={r.competitionId+r.groupName} className="flex flex-wrap gap-6 rounded-3xl bg-white p-5">{Object.entries({Position:r.position,Played:r.played,Wins:r.won,Draws:r.drawn,Losses:r.lost,"Goal difference":r.gd,Points:r.points}).map(([label,value])=><div key={label}><p className="text-xs text-muted">{label}</p><b className="text-2xl">{value}</b></div>)}</div>)}
 {["Recent results","Fixtures"].map((title,i)=>{
 const list=matches.filter(m=>i?m.status!=="FT":m.status==="FT");
 return <section key={title} className="space-y-3"><h2 className="text-xl font-semibold">{title}</h2>{!list.length&&<p className="text-muted">No {title.toLowerCase()} in the feed.</p>}{(i?list.reverse():list).map(m=><MatchRow match={m} key={m.id}/>)}</section>})}
 <h2 className="text-xl font-semibold">Players with recorded stats</h2><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{players.length?players.map(p=><Person key={p.id} p={p}/>):<p className="text-muted">No player records available.</p>}</div>
 </div>
}

export default function Page(props:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<div role="status" className="rounded-3xl bg-white p-6 text-muted">Loading…</div>}><PageContent {...props}/></Suspense>;
}
