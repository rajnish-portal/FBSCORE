import {cache} from "react";
import {mergeMajorLeagues} from "./majorLeagues";
import {cacheLife} from "next/cache";
import {getSupabaseServerClient} from "./supabase/server";
import {loadDirectory,loadScores,type Overview} from "./publicFootball";
export type {Overview,Player,Article} from "./publicFootball";

async function directory(){
  "use cache";
  cacheLife({stale:60,revalidate:180,expire:900});
  return loadDirectory();
}
async function scores(){
  "use cache";
  cacheLife({stale:15,revalidate:25,expire:90});
  return loadScores();
}
export const getOverview=cache(async ():Promise<Overview>=>{
  const [d,m]=await Promise.allSettled([directory(),scores()]);
  const unavailable=d.status==="rejected"||m.status==="rejected"||!getSupabaseServerClient();
  if(unavailable)console.error("FBScore could not load one or more public feeds");
  return mergeMajorLeagues({...(d.status==="fulfilled"?d.value:{teams:[],competitions:[],standings:[],players:[],news:[]}),
    ...(m.status==="fulfilled"?m.value:{live:[],upcoming:[],results:[],updated:null}),unavailable});
});
