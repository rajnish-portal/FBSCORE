import {cache} from "react";
import {cacheLife} from "next/cache";
import {getFootballProvider} from "./providers";
import {getSupabaseServerClient} from "./supabase/server";
import {mapTeam,mapCompetition} from "./providers/supabaseProvider";
import type {Competition,Team,StandingRowWithTeam,MatchWithRelations} from "./providers/types";

export interface Player {
  id:string; name:string; photo:string|null; team:Team; competition:Competition; season:number;
  goals:number|null; assists:number|null; appearances:number|null; minutes:number|null;
  nationality:string|null; position:string|null; yellow:number|null; red:number|null;
}
export interface Article {url:string;headline:string;image:string|null;published:string;category:string;source:string}
export interface Overview {
  competitions:Competition[];teams:Team[];live:MatchWithRelations[];upcoming:MatchWithRelations[];results:MatchWithRelations[];
  standings:StandingRowWithTeam[];players:Player[];news:Article[];updated:string|null;unavailable:boolean;
}
function numeric(value:unknown){
  return value==null || value==="" || !Number.isFinite(Number(value)) ? null : Number(value);
}
async function directory(){
  "use cache";
  cacheLife({stale:60,revalidate:180,expire:900});
  const db=getSupabaseServerClient();
  if(!db) throw Error("Football database unavailable");
  const provider=getFootballProvider();
  const [competitions,teams,standings,stats,news]=await Promise.all([
    provider.getCompetitions(),provider.getTeams(),
    db.from("standings").select("*,team:teams!inner(*),competition:competitions!inner(provider,is_active,current_season)").eq("competition.provider",provider.name).eq("competition.is_active",true).order("position").throwOnError(),
    db.from("player_stats").select("*,team:teams!inner(*),competition:competitions!inner(*)").eq("competition.provider",provider.name).eq("competition.is_active",true).order("rank").throwOnError(),
    db.from("football_news").select("*").order("published",{ascending:false}).limit(36).throwOnError()
  ]);
  const table:StandingRowWithTeam[]=standings.data.filter(r=>r.season===r.competition.current_season).map(r=>({
    competitionId:r.competition_id,season:r.season,groupName:r.group_name,teamId:r.team_id,position:r.position,
    played:r.played,won:r.won,drawn:r.drawn,lost:r.lost,gf:r.gf,ga:r.ga,gd:r.gd,points:r.points,form:r.form,team:mapTeam(r.team)
  }));
  const people=new Map<string,Player>();
  for(const r of stats.data){
    if(r.season!==r.competition.current_season)continue;
    const p=r.profile??{};
    const key=[r.competition_id,r.season,r.team_id,p.player_slug||r.player_name].join("/");
    const person=people.get(key)??{
      id:r.id,name:r.player_name,photo:p.player_logo||null,team:mapTeam(r.team),competition:mapCompetition(r.competition),season:r.season,
      goals:numeric(p.goals),assists:numeric(p.assists),appearances:numeric(p.matches)||null,minutes:numeric(p.minutes)||null,
      nationality:p.nationality||null,position:p.position||null,yellow:numeric(p.yellow_cards),red:numeric(p.red_cards)
    };
    if(r.stat_type==="SCORER"){person.goals=r.value;person.id=r.id}
    else person.assists=r.value;
    people.set(key,person);
  }
  const players=[...people.values()].sort((a,b)=>(b.goals??-1)-(a.goals??-1));
  return {competitions,teams,standings:table,players,news:news.data as Article[]};
}
async function scores(){
  "use cache";
  cacheLife({stale:15,revalidate:25,expire:90});
  const p=getFootballProvider();
  const [live,upcoming,results,updated]=await Promise.all([p.getLiveMatches(),p.getUpcomingMatches(),p.getResultMatches(),p.getLatestUpdateIso()]);
  return {live,upcoming,results,updated};
}
export const getOverview=cache(async ():Promise<Overview>=>{
  const [d,m]=await Promise.allSettled([directory(),scores()]);
  const unavailable=d.status==="rejected"||m.status==="rejected"||!getSupabaseServerClient();
  if(unavailable)console.error("FBScore could not load one or more public feeds");
  return {...(d.status==="fulfilled"?d.value:{teams:[],competitions:[],standings:[],players:[],news:[]}),
    ...(m.status==="fulfilled"?m.value:{live:[],upcoming:[],results:[],updated:null}),unavailable};
});
