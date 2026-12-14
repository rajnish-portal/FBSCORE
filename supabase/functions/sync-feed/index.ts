import { getSupabaseAdmin, logSyncRun, requestFeed } from "../_shared/supabaseAdmin.ts";
import { syncMatches } from "../_shared/matches.ts";
import { syncStandings } from "../_shared/standings.ts";
import { fetchJsonWithBackoff } from "../_shared/sportscore.ts";

interface Article {
  headline: string;
  published: string;
  images?: {url:string}[];
  links?: {web?: {href:string}};
}
async function syncNews() {
  const response = await requestFeed("https://site.api.espn.com/apis/site/v2/sports/soccer/all/news");
  if (!response.ok) throw new Error("News HTTP " + response.status);
  const { articles } = await response.json() as { articles: Article[] };
  const rows = articles.flatMap(a => {
    const url = a.links?.web?.href;
    if (!url || !/^https:\/\/(www\.)?espn\.com\//.test(url)) return [];
    const category = /transfer|signing|loan deal/i.test(a.headline) ? "Transfers"
      : /beat |win |draw |defeat|victory/i.test(a.headline) ? "Match reports" : "Football";
    return [{url, headline:a.headline, published:a.published, image:a.images?.[0]?.url ?? null, category, source:"ESPN"}];
  });
  if (rows.length) await getSupabaseAdmin().from("football_news").upsert(rows,{onConflict:"url"}).throwOnError();
  return rows.length;
}

async function syncDetails() {
  const db = getSupabaseAdmin();
  const {data} = await db.from("matches").select("id,external_id,status")
    .eq("provider","sportscore")
    .or("status.in.(LIVE,HT),and(status.eq.FT,detail_checked_at.is.null)")
    .order("detail_checked_at",{nullsFirst:true}).order("kickoff_utc",{ascending:false}).limit(4).throwOnError();
  let count = 0;
  for (const row of data) {
    const {data: payload} = await fetchJsonWithBackoff("https://sportscore.com/api/widget/match/?sport=football&id="+encodeURIComponent(row.external_id));
    const match = payload?.match as Record<string,unknown> | undefined;
    const detail = match ? {incidents:match.incidents,stats:match.stats,lineups:match.lineups,round:match.round, status:match.status} : null;
    await db.from("matches").update({...(detail ? {detail}:{}),detail_checked_at:new Date().toISOString()}).eq("id",row.id).throwOnError();
    count++;
  }
  return count;
}

Deno.serve(async req => {
  const candidate = req.headers.get("x-cron-secret");
  if (!candidate || req.method !== "POST") return new Response("Unauthorized",{status:401});
  const db = getSupabaseAdmin();
  const {data:allowed} = await db.rpc("fbscore_authorized",{candidate});
  if (allowed !== true) return new Response("Unauthorized",{status:401});
  const job = new URL(req.url).searchParams.get("job");
  if (!job || !["matches","standings","news","details"].includes(job)) return new Response("Unknown job",{status:400});
  EdgeRuntime.waitUntil(executeJob(job, db));
  return Response.json({queued:true},{status:202});
});

async function executeJob(job: string, db: ReturnType<typeof getSupabaseAdmin>) {
  if (job === "matches") return syncMatches();
  if (job === "standings") return syncStandings();
  if (job !== "news" && job !== "details") return new Response("Unknown job",{status:400});
  const run = {job_name:"sync-"+job, started_at:new Date().toISOString(), provider:job==="news"?"espn":"sportscore"};
  try {
    const n = job === "news" ? await syncNews() : await syncDetails();
    await logSyncRun(db,{...run,status:"SUCCESS",requests_used:job==="news"?1:n,rows_upserted:n});
    return Response.json({rows:n});
  } catch(error) {
    await logSyncRun(db,{...run,status:"ERROR",requests_used:1,rows_upserted:0,error_message:String(error)});
    return new Response("Sync failed",{status:500});
  }
}
