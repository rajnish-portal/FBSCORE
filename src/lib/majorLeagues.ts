import snapshot from "@/data/major-leagues.json";
import playerSnapshot from "@/data/major-players.json";
import fixtureSnapshot from "@/data/major-fixtures.json";
import type {Overview} from "./publicFootball";
import type {Competition,StandingRowWithTeam,Team,MatchWithRelations,MatchStatus} from "./providers/types";

type Entry={competition:Competition;teams:Team[];standings:StandingRowWithTeam[];updated:string};
type Fixture={externalId:string;competitionSlug:string;homeSlug:string;awaySlug:string;home:string;away:string;homeLogo:string|null;awayLogo:string|null;kickoffUtc:string;status:MatchStatus;homeScore:number|null;awayScore:number|null;updatedAt:string};
const entries=snapshot.entries as unknown as Entry[];
const fixtures=fixtureSnapshot.matches as Fixture[];
type SnapshotPlayer={key:string;competitionSlug:string;playerSlug:string;name:string;teamSlug:string;teamName:string;teamLogo:string|null;goals:number|null;assists:number|null;appearances:number|null;minutes:number|null;updatedAt:string};
const snapshotPlayers=playerSnapshot.players as SnapshotPlayer[];

/** Supplement the live directory with the last verified provider standings. */
export function mergeMajorLeagues(data:Overview):Overview {
 const competitions=[...data.competitions],teams=[...data.teams],standings=[...data.standings];
 const teamMap=new Map(teams.filter(t=>t.provider==="sportscore").map(t=>[t.externalId,t]));
 const compMap=new Map(competitions.filter(c=>c.provider==="sportscore").map(c=>[c.externalId,c]));
 const priority=new Map<string,number>();
 entries.forEach((entry,index)=>{
  const source=entry.competition;
  priority.set(source.externalId,index);
  let comp=compMap.get(source.externalId);
  if(!comp){comp=source;competitions.push(comp);compMap.set(source.externalId,comp)}
  if(standings.some(r=>r.competitionId===comp.id))return;
  for(const row of entry.standings){
   let team=teamMap.get(row.team.externalId);
   if(!team){team=row.team;teams.push(team);teamMap.set(team.externalId,team)}
   standings.push({...row,competitionId:comp.id,teamId:team.id,team});
  }
 });
 competitions.sort((a,b)=>(priority.get(a.externalId)??9999)-(priority.get(b.externalId)??9999)||a.name.localeCompare(b.name));
 function resolveTeam(slug:string,name:string,logo:string|null):Team {
  let team=teamMap.get(slug);
  if(!team){
   team={id:"snapshot-team-"+slug,provider:"sportscore",externalId:slug,name,shortName:name.slice(0,3).toUpperCase(),logoUrl:logo,country:"",badgeColor:"#20a464"};
   teams.push(team);teamMap.set(slug,team);
  }
  return team;
 }
 const live=[...data.live],upcoming=[...data.upcoming],results=[...data.results];
 const known=new Set([...live,...upcoming,...results].map(m=>m.externalId));
 const now=Date.now();
 for(const f of fixtures){
  const comp=compMap.get(f.competitionSlug),time=Date.parse(f.kickoffUtc);
  if(!comp||known.has(f.externalId)||!Number.isFinite(time))continue;
  if(f.status==="FT"&&(time>now||time<now-14*86400000))continue;
  if(f.status==="SCHEDULED"&&(time<=now||time>now+14*86400000))continue;
  if(f.status!=="FT"&&f.status!=="SCHEDULED")continue;
  const home=resolveTeam(f.homeSlug,f.home,f.homeLogo),away=resolveTeam(f.awaySlug,f.away,f.awayLogo);
  const match:MatchWithRelations={id:"snapshot-match-"+f.externalId,externalId:f.externalId,provider:"sportscore",competitionId:comp.id,
   homeTeamId:home.id,awayTeamId:away.id,homeTeam:home,awayTeam:away,competition:comp,kickoffUtc:f.kickoffUtc,status:f.status,
   statusText:null,minute:null,homeScore:f.homeScore,awayScore:f.awayScore,season:comp.currentSeason,round:null,venue:null,updatedAt:f.updatedAt,lineups:null,events:[]};
  (f.status==="FT"?results:upcoming).push(match);known.add(f.externalId);
 }
 results.sort((a,b)=>Date.parse(b.kickoffUtc)-Date.parse(a.kickoffUtc));
 upcoming.sort((a,b)=>Date.parse(a.kickoffUtc)-Date.parse(b.kickoffUtc));
 const players=[...data.players];
 const playerMap=new Map(players.map(p=>[p.competition.id+"/"+p.team.externalId+"/"+p.name.toLowerCase(),p]));
 for(const p of snapshotPlayers){
  const comp=compMap.get(p.competitionSlug);
  if(!comp)continue;
  const key=comp.id+"/"+p.teamSlug+"/"+p.name.toLowerCase();
  const existing=playerMap.get(key);
  if(existing){
   const artworkId=p.playerSlug+"--"+p.teamSlug;
   if(existing.artworkId!==artworkId||existing.goals==null||existing.assists==null){
    const merged={...existing,artworkId,goals:existing.goals??p.goals,assists:existing.assists??p.assists};
    players[players.indexOf(existing)]=merged;playerMap.set(key,merged);
   }
   continue;
  }
  const team=resolveTeam(p.teamSlug,p.teamName,p.teamLogo);
  const player={id:"snapshot-player-"+p.competitionSlug+"--"+p.playerSlug+"--"+p.teamSlug,name:p.name,artworkId:p.playerSlug+"--"+p.teamSlug,team,competition:comp,season:comp.currentSeason,
   goals:p.goals,assists:p.assists,appearances:p.appearances,minutes:p.minutes,nationality:null,position:null,yellow:null,red:null};
  players.push(player);playerMap.set(key,player);
 }
 return {...data,competitions,teams,standings,live,upcoming,results,players};
}
export function isSupplementalCompetition(id:string){return entries.some(e=>e.competition.id===id)}
export function isSupplementalTeam(id:string){return id.startsWith("snapshot-team-")||entries.some(e=>e.teams.some(t=>t.id===id))}
export function isSnapshotMatch(id:string){return id.startsWith("snapshot-match-")}
export function snapshotUpdated(id:string){return entries.find(e=>e.competition.id===id)?.updated}

export function playerSnapshotDate(competitionId:string){
 const slug=entries.find(e=>e.competition.id===competitionId)?.competition.externalId;
 return slug?snapshotPlayers.find(p=>p.competitionSlug===slug)?.updatedAt:undefined;
}
