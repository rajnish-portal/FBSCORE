import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {readFileSync,writeFileSync,renameSync,existsSync} from "node:fs";
const exec=promisify(execFile);
const entries=JSON.parse(readFileSync("src/data/major-leagues.json","utf8")).entries;
const file="src/data/major-fixtures.json";
const previous=existsSync(file)?JSON.parse(readFileSync(file,"utf8")):{matches:[]};
const matches=new Map(previous.matches.map(m=>[m.externalId,m]));
let successes=0;
for(const entry of entries){
 const slug=entry.competition.externalId;
 for(const team of entry.teams.slice(0,2)){
  try{
   const url="https://sportscore.com/api/widget/team/?"+new URLSearchParams({sport:"football",slug:team.externalId,limit:"30"});
   const {stdout}=await exec("curl",["-fsS","--max-time","20",url],{maxBuffer:5e6});
   const data=JSON.parse(stdout);
   if(!Array.isArray(data.matches))throw Error("No matches");
   for(const r of data.matches){
    if(r.competition_slug!==slug||!r.url||!r.home_slug||!r.away_slug||!Number.isFinite(Date.parse(r.time)))continue;
    const status=({finished:"FT",ended:"FT",ft:"FT",upcoming:"SCHEDULED",scheduled:"SCHEDULED",not_started:"SCHEDULED",postponed:"PST",cancelled:"CANC"})[String(r.status).toLowerCase()];
    if(!status)continue;
    const externalId=r.url.split("/").filter(Boolean).at(-1);
    const num=v=>v==null||v===""||!Number.isFinite(Number(v))?null:Number(v);
    matches.set(externalId,{externalId,competitionSlug:slug,homeSlug:r.home_slug,awaySlug:r.away_slug,home:r.home,away:r.away,homeLogo:r.home_logo||null,awayLogo:r.away_logo||null,kickoffUtc:r.time,status,homeScore:num(r.home_score),awayScore:num(r.away_score),updatedAt:new Date().toISOString()});
   }
   successes++;
  }catch{console.warn("Fixtures unavailable",slug,team.externalId)}
  await new Promise(resolve=>setTimeout(resolve,1200));
 }
}
if(!successes)throw Error("No fixture requests succeeded");
const cutoff=Date.now()-14*86400000, end=Date.now()+14*86400000;
const retained=[...matches.values()].filter(m=>Date.parse(m.kickoffUtc)>=cutoff&&Date.parse(m.kickoffUtc)<=end);
writeFileSync(file+".tmp",JSON.stringify({matches:retained}));renameSync(file+".tmp",file);
console.log("Verified fixture records",retained.length);
