import {TeamView} from "@/components/views/TeamView";
import { Suspense } from "react";
import {notFound} from "next/navigation";
import {connection} from "next/server";
import {isSupplementalTeam} from "@/lib/majorLeagues";
import {getOverview} from "@/lib/football";
import {getSupabaseServerClient} from "@/lib/supabase/server";
import {mapMatch,MATCH_SELECT} from "@/lib/providers/supabaseProvider";

async function PageContent({params}:{params:Promise<{id:string}>}){
 await connection();
 const {id}=await params;
 const d=await getOverview();
 const team=d.teams.find(t=>t.id===id);
 const db=getSupabaseServerClient();
 if(!team||!db)notFound();
 if(isSupplementalTeam(id))return <TeamView team={team} matches={[...d.live,...d.upcoming,...d.results].filter(m=>m.homeTeamId===id||m.awayTeamId===id)} d={d}/>;
 const {data}=await db.from("matches").select(MATCH_SELECT).or(`home_team_id.eq.${team.id},away_team_id.eq.${team.id}`).order("kickoff_utc",{ascending:false}).limit(50).throwOnError();
 const matches=data.map(mapMatch);
  return <TeamView team={team} matches={matches} d={d} />;
}

export default function Page(props:{params:Promise<{id:string}>}) {
  return <Suspense fallback={<div role="status" className="rounded-3xl bg-white p-6 text-muted">Loading…</div>}><PageContent {...props}/></Suspense>;
}
