import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {readFileSync,writeFileSync,renameSync,existsSync} from "node:fs";
const exec=promisify(execFile);
const entries=JSON.parse(readFileSync("src/data/major-leagues.json","utf8")).entries;
const file="src/data/major-players.json";
const old=existsSync(file)?JSON.parse(readFileSync(file,"utf8")):{players:[]};
const players=new Map(old.players.map(p=>[p.key,p]));
for(const entry of entries){
 const slug=entry.competition.externalId;
 const collected=new Map();
 let successes=0;
 for(const stat of ["goals","assists"]){
  try{
   const url="https://sportscore.com/api/widget/topscorers/?"+new URLSearchParams({sport:"football",slug,stat,limit:"20"});
   const {stdout}=await exec("curl",["-fsS","--max-time","20",url],{maxBuffer:5e6});
   const data=JSON.parse(stdout);
   if(!Array.isArray(data.scorers))throw Error("No player data");
   for(const r of data.scorers){
    if(!r.player||!r.team_slug)continue;
    const playerSlug=r.player_slug||r.player.toLowerCase().replace(/[^a-z0-9]+/g,"-");
    const key=slug+"/"+playerSlug+"/"+r.team_slug;
    collected.set(key,{key,competitionSlug:slug,playerSlug,name:r.player,photo:r.player_logo||null,teamSlug:r.team_slug,teamName:r.team||r.team_slug,teamLogo:r.team_logo||null,
     goals:r.goals==null?null:Number(r.goals),assists:r.assists==null?null:Number(r.assists),appearances:r.matches>0?Number(r.matches):null,minutes:r.minutes>0?Number(r.minutes):null,updatedAt:new Date().toISOString()});
   }
   successes++;
  }catch{console.warn("Player statistics unavailable",slug,stat)}
  await new Promise(resolve=>setTimeout(resolve,1000));
 }
 if(successes===2){
  for(const [key,p] of players)if(p.competitionSlug===slug)players.delete(key);
  for(const [key,p] of collected)players.set(key,p);
 }
}
if(!players.size)throw Error("No player statistics available");
writeFileSync(file+".tmp",JSON.stringify({players:[...players.values()]}));renameSync(file+".tmp",file);
console.log("Verified player records",players.size);
