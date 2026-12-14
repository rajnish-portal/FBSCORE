import {
  RateLimitError,
  SportScoreProvider,
} from "./sportscore.ts";
import {
  getSupabaseAdmin,
  logSyncRun,
} from "./supabaseAdmin.ts";

export async function syncMatches() {
  const startedAt = new Date().toISOString();
  const supabase = getSupabaseAdmin();
  const provider = new SportScoreProvider();
  let requestsUsed = 0;
  let rowsUpserted = 0;

  try {
    const result = await provider.fetchMatches();
    requestsUsed = result.requestsUsed;

    if (result.competitions.length > 0) {
      const { error: compErr } = await supabase
        .from("competitions")
        .upsert(
          result.competitions.map((c) => ({
            ...c,
            updated_at: new Date().toISOString(),
          })),
          { onConflict: "provider,external_id" }
        );
      if (compErr) throw compErr;
      rowsUpserted += result.competitions.length;
    }

    if (result.teams.length > 0) {
      const { error: teamErr } = await supabase.from("teams").upsert(
        result.teams.map((t) => ({
          ...t,
          updated_at: new Date().toISOString(),
        })),
        { onConflict: "provider,external_id" }
      );
      if (teamErr) throw teamErr;
      rowsUpserted += result.teams.length;
    }

    if (result.matches.length > 0) {
      const { data: dbComps } = await supabase
        .from("competitions")
        .select("id, external_id")
        .eq("provider", provider.name)
        .in("external_id", result.competitions.map((c) => c.external_id))
        .throwOnError();
      const { data: dbTeams } = await supabase
        .from("teams")
        .select("id, external_id")
        .eq("provider", provider.name)
        .in("external_id", result.teams.map((t) => t.external_id))
        .throwOnError();

      const compIdByExt = new Map(
        (dbComps ?? []).map((c) => [c.external_id, c.id])
      );
      const teamIdByExt = new Map(
        (dbTeams ?? []).map((t) => [t.external_id, t.id])
      );

      const matchRows = result.matches.map((m) => {
        const competitionId = compIdByExt.get(m.competition_external_id);
        const homeTeamId = teamIdByExt.get(m.home_team_external_id);
        const awayTeamId = teamIdByExt.get(m.away_team_external_id);
        if (!competitionId || !homeTeamId || !awayTeamId) {
          throw new Error("Missing competition or team for match " + m.external_id);
        }
        return {
          provider: m.provider,
          external_id: m.external_id,
          competition_id: competitionId,
          home_team_id: homeTeamId,
          away_team_id: awayTeamId,
          kickoff_utc: m.kickoff_utc,
          status: m.status,
          status_text: m.status_text,
          minute: m.minute,
          home_score: m.home_score,
          away_score: m.away_score,
          season: m.season,
          updated_at: new Date().toISOString(),
        };
      });

      const { error: matchErr } = await supabase
        .from("matches")
        .upsert(matchRows, { onConflict: "provider,external_id" });
      if (matchErr) throw matchErr;
      rowsUpserted += matchRows.length;
    }

    await logSyncRun(supabase, {
      job_name: "sync-matches",
      provider: provider.name,
      status: "SUCCESS",
      requests_used: requestsUsed,
      rows_upserted: rowsUpserted,
      started_at: startedAt,
    });

    return new Response(
      JSON.stringify({ ok: true, requestsUsed, rowsUpserted }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    const isRateLimit = err instanceof RateLimitError;
    await logSyncRun(supabase, {
      job_name: "sync-matches",
      provider: provider.name,
      status: isRateLimit ? "RATE_LIMITED" : "ERROR",
      requests_used: requestsUsed,
      rows_upserted: rowsUpserted,
      error_message: err instanceof Error ? err.message : String(err),
      started_at: startedAt,
    });

    return new Response(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      }),
      {
        status: isRateLimit ? 429 : 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
