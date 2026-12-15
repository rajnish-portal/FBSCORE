"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Metrics } from "./ui/Directory";

type Row = {name:string; position:number; played:number; won:number; drawn:number; lost:number; gd:number; points:number};
type Season = {year:string; rows?:Row[]; club?:string; stats?:Record<string,number|null>};

function Archive({query,children}:{query:string; children:ReactNode}) {
  const [list,setList] = useState<Season[]>([]);
  const [year,setYear] = useState("");
  useEffect(()=>{
    const controller = new AbortController();
    fetch("/api/history?"+query,{signal:controller.signal})
      .then(r=>r.ok ? r.json() : [])
      .then(data=>{if (!controller.signal.aborted) setList(data)})
      .catch(()=>{ /* Current stats remain available offline. */ });
    return ()=>controller.abort();
  },[query]);
  const prior = list.find(s=>s.year===year);
  const row = prior?.rows?.[0];
  return <>
    {!!list.length && <label className="picker my-3">
      <select aria-label="Season" value={year} onChange={e=>setYear(e.target.value)}>
        <option value="">Current season</option>
        {list.map(s=><option key={s.year} value={s.year}>{s.year}{s.club && " · "+s.club}</option>)}
      </select>
    </label>}
    {!prior ? children : <section className="panel">
      <h3>{prior.club || (row && prior.rows?.length===1 ? row.name : "Premier League")} · {year}</h3>
      {prior.stats ? <Metrics values={prior.stats}/> : row && prior.rows?.length===1 ?
        <Metrics values={{Position:row.position,Played:row.played,Wins:row.won,Draws:row.drawn,Losses:row.lost,"Goal difference":row.gd,Points:row.points}}/> :
        <div className="overflow-x-auto"><table className="mini-table full-table">
          <thead><tr>{["#","Team","P","W","D","L","GD","Pts"].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>{prior.rows?.map(r=><tr key={r.name}>
            {[r.position,r.name,r.played,r.won,r.drawn,r.lost,r.gd,r.points].map((v,i)=><td key={i}>{v}</td>)}
          </tr>)}</tbody>
        </table></div>}
      <small className="caption">Premier League · Historical data from FootyStats</small>
    </section>}
  </>;
}

export function SeasonStats({league,team,player,children}:{
  league?:string; team?:string; player?:string; children:ReactNode;
}) {
  if (process.env.NODE_ENV !== "development" || league !== "english-premier-league") return children;
  const query = new URLSearchParams({player:player||"",team:team||""}).toString();
  return <Archive key={query} query={query}>{children}</Archive>;
}
