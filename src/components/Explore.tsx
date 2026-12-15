"use client";
import {playerSnapshotDate} from "@/lib/majorLeagues";
import Link from "@/components/ui/Link";
import {useState} from "react";
import type {Overview,Player} from "@/lib/football";
import {Photo} from "./ui/Photo";
import {MatchRow} from "./matches/MatchRow";
import {StandingsTable} from "./leagues/StandingsTable";
import {formatLocalDateKey,formatLocalDateLabel} from "@/lib/utils/format";
import {useHydrated} from "@/lib/utils/useHydrated";
import {LastUpdated} from "./matches/LastUpdated";

const pill="rounded-full border border-border bg-white px-4 py-3 text-sm max-w-full";
const tile="flex items-center gap-4 rounded-3xl bg-white p-5 hover:shadow-md transition-shadow min-w-0";
const grid="grid gap-3 md:grid-cols-2 xl:grid-cols-3";
const metrics={goals:"Goals",assists:"Assists",appearances:"Appearances",minutes:"Minutes",yellow:"Yellow cards",red:"Red cards",table:"Team standings"};
export function Person({p}:{p:Player}){
 return <Link className={tile} href={"/players/"+p.id}><Photo src={p.photo} size={62}/><div className="min-w-0"><strong>{p.name}</strong><p className="text-sm text-muted">{p.team.name} · {p.competition.name}</p><p className="mt-2 text-xs font-medium">{p.goals??"–"} goals · {p.assists??"–"} assists{p.appearances!=null&&" · "+p.appearances+" apps"}</p></div></Link>
}
export function Explore({kind,data:d}:{kind:string;data:Overview}){
 const [query,search]=useState(""),[league,choose]=useState(""),[day,date]=useState(""),[tab,setTab]=useState("All");
 const ready=useHydrated();
 const [metric,rank]=useState<keyof typeof metrics>("goals");
 const is=(v:string)=>v.toLowerCase().includes(query.toLowerCase().trim());
 const matches=[...d.live,...d.upcoming,...d.results];
 const tabs=kind==="Matches"?["All","Live","Upcoming","Finished"]:kind==="News"?["All",...new Set(d.news.map(n=>n.category))]:[];
 const relevant=matches.filter(m=>(!league||league===m.competitionId)&&(!day||formatLocalDateKey(m.kickoffUtc)===day)&&is([m.competition.name,m.homeTeam.name,m.awayTeam.name].join(" "))&&(tab==="All"|| (tab==="Live"?["HT","LIVE"].includes(m.status):tab==="Finished"?m.status==="FT":d.upcoming.includes(m))));
 const news=d.news.filter(n=>(tab==="All"||tab===n.category)&&is(n.headline));
 const players=d.players.filter(p=>(!league||league===p.competition.id)&&is(p.name+" "+p.team.name));
 const teams=d.teams.filter(t=>is(t.name+" "+t.country)&&(!league||d.standings.some(r=>r.teamId===t.id&&r.competitionId===league)||matches.some(m=>m.competitionId===league&&[m.homeTeamId,m.awayTeamId].includes(t.id))));
 const rows=d.standings.filter(r=>(league||d.standings[0]?.competitionId)===r.competitionId&&is(r.team.name));
 const empty=<p className="rounded-3xl bg-white p-6 text-muted">No {kind.toLowerCase()} available for this selection.</p>;
 const leaders=metric==="table"?[]:players.filter(p=>p[metric]!=null).sort((a,b)=>Number(b[metric])-Number(a[metric]));
 return <section className="space-y-5 py-3"><h1 className="text-3xl font-bold tracking-tight">{kind}</h1>
 <div className="flex flex-wrap items-center gap-2">
 <input type="search" aria-label={"Search "+kind} placeholder={"Search "+kind.toLowerCase()} value={query} onChange={e=>search(e.target.value)} className={pill}/>
 {kind!=="News"&&<select aria-label="Competition" className={pill} value={league} onChange={e=>choose(e.target.value)}><option value="">{metric==="table"?"Default competition":"All competitions"}</option>{d.competitions.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}
 {kind==="Matches"&&<><input aria-label="Match date" type="date" className={pill} value={day} onChange={e=>date(e.target.value)}/>{day&&<button onClick={()=>date("")}>Clear date</button>}<LastUpdated isoTimestamp={d.updated}/></>}
 {kind==="Statistics"&&<select aria-label="Statistic" className={pill} value={metric} onChange={e=>rank(e.target.value as keyof typeof metrics)}>{Object.entries(metrics).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select>}
 </div>
 {kind==="Players"&&league&&players.some(p=>p.id.startsWith("snapshot-player-"))&&playerSnapshotDate(league)&&<p className="text-xs text-muted">Player statistics snapshot · {playerSnapshotDate(league)?.slice(0,10)}</p>}
 {!!tabs.length&&<div className="flex flex-wrap gap-2">{tabs.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)} className={pill+" aria-pressed:bg-lime"}>{t}</button>)}</div>}
 {kind==="Matches"&&(relevant.length?relevant.map(m=><div key={m.id}><Link className="text-sm text-muted" href={"/leagues/"+m.competitionId}>{m.competition.name} · {ready?formatLocalDateLabel(formatLocalDateKey(m.kickoffUtc)):m.kickoffUtc.slice(0,10)}</Link><MatchRow match={m}/></div>):empty)}
 {kind==="News"&&<div className={grid}>{news.length?news.map(n=><a key={n.url} target="_blank" rel="noopener noreferrer" href={n.url} className="overflow-hidden rounded-3xl bg-white hover:shadow-md">
 {/* eslint-disable-next-line @next/next/no-img-element */}
 {n.image&&<img src={n.image} alt="" className="aspect-video w-full object-cover" loading="lazy"/>}
 <div className="p-5"><p className="mb-2 text-xs text-muted">{n.source} · {n.category} · {ready?new Date(n.published).toLocaleString():n.published.slice(0,10)}</p><strong>{n.headline}</strong></div></a>):empty}</div>}
 {kind==="Teams"&&<div className={grid}>{teams.length?teams.map(t=><Link key={t.id} href={"/teams/"+t.id} className={tile}><Photo src={t.logoUrl} size={42}/><div><strong>{t.name}</strong><p className="text-sm text-muted">{t.country}</p></div></Link>):empty}</div>}
 {kind==="Players"&&<div className={grid}>{players.length?players.map(p=><Person key={p.id} p={p}/>):empty}</div>}
 {kind==="Statistics"&&(metric==="table"?<StandingsTable rows={rows}/>:<div className="space-y-2">{leaders.length?leaders.map((p,i)=><Link key={p.id} href={"/players/"+p.id} className={tile}><span>{i+1}</span><Photo src={p.photo} size={42}/><div className="grow"><b>{p.name}</b><p className="text-sm text-muted">{p.team.name} · {p.competition.name}</p></div><strong>{p[metric]}</strong></Link>):empty}</div>)}
 </section>
}
