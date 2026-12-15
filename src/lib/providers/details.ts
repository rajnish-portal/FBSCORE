import type {MatchEvent,Match,TeamLineup} from "./types";

type Row = Record<string,unknown>;
const records = (v:unknown):Row[] => Array.isArray(v) ? v.filter(x=>x&&typeof x==="object") : [];
const kinds:Record<string,MatchEvent["type"]> = {
  goal:"GOAL", "own goal":"OWN_GOAL", "penalty goal":"PENALTY",
  "yellow card":"YELLOW_CARD","red card":"RED_CARD","second yellow card":"RED_CARD",substitution:"SUB"
};
function lineup(v:Row,side:string): TeamLineup {
  const positions={G:"GK",D:"DEF",M:"MID",F:"FWD"} as const;
  const players=(key:string)=>records(v[side+key]).map(p=>({
    slug:String(p.slug??""), captain:p.captain===true || p.captain===1,
    name:String(p.name??""), number:p.number==null?null:Number(p.number),
    position:positions[p.position as keyof typeof positions]??""
  }));
  return {confirmed:v.confirmed===true || v.confirmed===1, formation:String(v[side+"_formation"]??""),startingXi:players("_xi"),substitutes:players("_subs")};
}
export function matchDetails(row:Row){
  const detail=(row.detail??{}) as Row;
  const events:MatchEvent[]=records(detail.incidents).flatMap((i,n)=>{
    const type=kinds[String(i.type).toLowerCase()]??(i.is_goal?"GOAL":undefined);
    if(!type||!["home","away"].includes(String(i.side))||i.time==null||!Number.isFinite(Number(i.time)))return [];
    return [{id:row.id+"-"+n,matchId:String(row.id),teamId:String(i.side==="home"?row.home_team_id:row.away_team_id),
      type,minute:Number(i.time),playerName:String(i.is_sub?[i.player_in,i.player_out].filter(Boolean).join(" for ")||i.type:i.player||i.type)}];
  });
  const raw=detail.lineups as Row|undefined;
  const lineups:Match["lineups"]=raw && (records(raw.home_xi).length || records(raw.away_xi).length)
    ? {home:lineup(raw,"home"),away:lineup(raw,"away")} : (row.lineups_json as Match["lineups"])??null;
  const statistics=records(detail.stats).flatMap(s=>s.label && s.home!=null && s.away!=null &&
    Number.isFinite(Number(s.home)) && Number.isFinite(Number(s.away))
    ? [{label:String(s.label),home:Number(s.home),away:Number(s.away),suffix:String(s.suffix??"")}] : []);
  return {events,lineups,statistics,round:detail.round?String(detail.round):null};
}
