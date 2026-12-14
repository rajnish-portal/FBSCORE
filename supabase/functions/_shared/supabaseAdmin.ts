import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export function getSupabaseAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
}

export function verifyCronRequest(req: Request): boolean {
  const expected = Deno.env.get("CRON_SECRET");
  if (!expected) return false;
  const provided = req.headers.get("x-cron-secret");
  return provided === expected;
}

export async function logSyncRun(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  entry: {
    job_name: string;
    provider: string;
    status: "SUCCESS" | "RATE_LIMITED" | "ERROR";
    requests_used: number;
    rows_upserted: number;
    error_message?: string | null;
    started_at: string;
  }
) {
  await supabase.from("sync_log").insert({
    job_name: entry.job_name,
    provider: entry.provider,
    status: entry.status,
    requests_used: entry.requests_used,
    rows_upserted: entry.rows_upserted,
    error_message: entry.error_message ?? null,
    started_at: entry.started_at,
    finished_at: new Date().toISOString(),
  });
}

// Use the project's fixed database network for the two allowlisted feeds.
export async function requestFeed(endpoint: string): Promise<Response> {
  const client = getSupabaseAdmin();
  const { data: rid } = await client.rpc("fbscore_fetch", { endpoint }).throwOnError();
  for (let i = 0; i < 16; i++) {
    await new Promise(resolve => setTimeout(resolve, Math.min(1000, 300 + i * 100)));
    const { data } = await client.rpc("fbscore_response", { rid }).throwOnError();
    if (data) return new Response(data.body, { status: data.status });
  }
  throw new Error("Feed timed out");
}
