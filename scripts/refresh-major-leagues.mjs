import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {createHash} from "node:crypto";
import {existsSync,readFileSync,writeFileSync,renameSync} from "node:fs";
const exec=promisify(execFile);
const catalog=[
 ["english-premier-league","England"],["spanish-la-liga","Spain"],["italian-serie-a","Italy"],
 ["bundesliga","Germany"],["french-ligue-1","France"],["uefa-champions-league","Europe"],
 ["uefa-europa-league","Europe"],["uefa-europa-conference-league","Europe"],["fifa-world-cup","World"],
 ["uefa-european-championship","Europe"],["conmebol-copa-america","South America"],["caf-africa-cup-of-nations","Africa"],
 ["afc-asian-cup","Asia"],["fifa-club-world-cup","World"],["concacaf-gold-cup","North America"],
 ["brazilian-serie-a","Brazil"],["argentina-division-1","Argentina"],["mexico-liga-mx","Mexico"],
 ["saudi-professional-league","Saudi Arabia"],["united-states-major-league-soccer","USA"],["japanese-j1-league","Japan"],
 ["korean-k-league-1","South Korea"],["indian-super-league","India"],["australia-a-league","Australia"],
 ["portuguese-primeria-liga","Portugal"],["netherlands-eredivisie","Netherlands"],["belgian-pro-league","Belgium"],
 ["turkish-super-league","Türkiye"],["scottish-premiership","Scotland"],["english-football-league-championship","England"],
 ["conmebol-copa-libertadores","South America"],["conmebol-copa-sudamericana","South America"],["afc-champions-league","Asia"],
 ["uefa-nations-league","Europe"],["fifa-world-cup-qualification-uefa","World"]
];
const file="src/data/major-leagues.json";
const previous=existsSync(file)?JSON.parse(readFileSync(file,"utf8")):{entries:[]};
const entries=new Map(previous.entries.map(e=>[e.competition.externalId,e]));
function id(type,key){
 const h=createHash("sha256").update("fbscore:"+type+":"+key).digest("hex");
 return [h.slice(0,8),h.slice(8,12),"5"+h.slice(13,16),"a"+h.slice(17,20),h.slice(20,32)].join("-");
}
function convert(raw,slug,country){
 if(raw.competition_slug!==slug||!raw.competition||!Array.isArray(raw.tables)||!raw.tables.some(t=>t.rows?.length))throw Error("No matching table");
 const season=Number(raw.season||new Date().getUTCFullYear());
 const competition={id:id("competition",slug),provider:"sportscore",externalId:slug,name:raw.competition,country,countryCode:null,logoUrl:raw.competition_logo||null,description:"",currentSeason:season,seasonEnd:null,isActive:true,hasGroups:raw.tables.length>1};
 const teams=new Map(),standings=[];
 for(const table of raw.tables)for(const r of table.rows||[]){
  if(!r.team_slug||!r.team)continue;
  const team={id:id("team",r.team_slug),provider:"sportscore",externalId:r.team_slug,name:r.team,shortName:r.team.slice(0,3).toUpperCase(),logoUrl:r.team_logo||null,country,badgeColor:"#20a464"};
  teams.set(team.externalId,team);
  const n=v=>Number.isFinite(Number(v))?Number(v):0;
  standings.push({competitionId:competition.id,season,groupName:table.group||"Overall",teamId:team.id,position:n(r.pos),played:n(r.p),won:n(r.w),drawn:n(r.d),lost:n(r.l),gf:n(r.gf),ga:n(r.ga),gd:n(r.gd),points:n(r.pts),form:r.form||"",team});
 }
 if(!standings.length)throw Error("No usable rows");
 return {competition,teams:[...teams.values()],standings,updated:new Date().toISOString()};
}
const only=process.argv.find(a=>a.startsWith("--only="))?.slice(7).split(",");
for(const [slug,country] of catalog){
 if(only&&!only.includes(slug))continue;
 try{
  let raw;
  const url="https://sportscore.com/api/widget/standings/?"+new URLSearchParams({sport:"football",slug});
  const {stdout}=await exec("curl",["-fsS","--max-time","20",url],{maxBuffer:5e6});
  raw=JSON.parse(stdout);
  entries.set(slug,convert(raw,slug,country));
  console.log("Updated",slug);
 }catch{console.warn("Unavailable",slug);}
 await new Promise(resolve=>setTimeout(resolve,1000));
}
if(!entries.size)throw Error("No usable competition data");
writeFileSync(file+".tmp",JSON.stringify({entries:catalog.flatMap(([slug])=>entries.has(slug)?[entries.get(slug)]:[])}));
renameSync(file+".tmp",file);
console.log("Available competitions",entries.size);
