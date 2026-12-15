import {createClient} from "@supabase/supabase-js";
import {readFileSync,writeFileSync} from "node:fs";
const read = file=>JSON.parse(readFileSync(file,"utf8"));
const config=read("github/public-config.json");
const db=createClient(config.NEXT_PUBLIC_SUPABASE_URL,config.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const rows=new Map();
function add(priority,name,country,slug){
  if(rows.has(slug)) return;
  if(!/^[a-z0-9_-]+$/i.test(slug)) throw Error("Check competition ID: "+slug);
  rows.set(slug,[priority,name,country,slug,slug+".svg"]);
}
for(const {competition:c} of read("src/data/major-leagues.json").entries)
  add("Major",c.name,c.country,c.externalId);
const major=rows.size;
for(let offset=0;;offset+=500){
  const {data}=await db.from("competitions").select("external_id,name,country")
    .eq("provider","sportscore").eq("is_active",true).order("external_id")
    .range(offset,offset+499).throwOnError();
  for(const c of data) add("Other active",c.name,c.country,c.external_id);
  if(data.length<500) break;
}
const quote=value=>'"'+String(value??"").replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
const csv=[["Group","Competition","Region","SportScore ID","SVG filename"],...rows.values()]
  .map(row=>row.map(quote).join(",")).join("\r\n");
writeFileSync("competitions.csv","\uFEFF"+csv+"\r\n");
console.log(major,"major,",rows.size,"total");
