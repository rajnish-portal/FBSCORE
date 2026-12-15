import { readFile } from "node:fs/promises";

type Player = {id:number; aliases:string[]; club:string; stats:Record<string,number|null>};
type Season = {year:string; table:{name:string}[]; players:Player[]};
const normalize = (s:string) => s.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g,"").replace(/^afcbournemouth$/, "bournemouth");

export async function GET(request:Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null,{status:404});
  const params = new URL(request.url).searchParams;
  const player = normalize(params.get("player") || "");
  const team = normalize(params.get("team") || "");
  const raw = await readFile(".local-history.json","utf8").catch(()=> "[]");
  const seasons:Season[] = JSON.parse(raw);
  const ids = new Set<number>();
  if (player) {
    for (const season of seasons) {
      for (const p of season.players) {
        if (p.aliases.some(a=>a && normalize(a)===player)) ids.add(p.id);
      }
    }
    if (ids.size !== 1) return Response.json([]);
  }
  return Response.json(seasons.flatMap<object>(({year,table,players})=>{
    if (player) {
      const p = players.find(row=>ids.has(row.id));
      return p ? [{year,club:p.club,stats:p.stats}] : [];
    }
    const rows = team ? table.filter(r=>normalize(r.name)===team) : table;
    return rows.length ? [{year,rows}] : [];
  }));
}
