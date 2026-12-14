import {
  RateLimitError,
  SportScoreProvider,
} from "./sportscore.ts";
import {
  getSupabaseAdmin,
  logSyncRun,
} from "./supabaseAdmin.ts";

export async function syncStandings() {
  const startedAt = new Date().toISOString();
  const supabase = getSupabaseAdmin();
  const provider = new SportScoreProvider();
  let requestsUsed = 0;
  let rowsUpserted = 0;

  try {
    const { data: comps, error: compFetchErr } = await supabase
      .from("competitions")
      .select("id, external_id, slug")
      .eq("provider", provider.name)
      .eq("is_active", true)
      .order("standings_checked_at", { ascending: true, nullsFirst: true })
      .order("id")
      .limit(8);

    if (compFetchErr) throw compFetchErr;

    for (const comp of comps ?? []) {
      const slug = comp.slug || comp.external_id;
      const standingRes = await provider.fetchStandings(slug);
      requestsUsed += standingRes.requestsUsed;

      if (standingRes.standings.length > 0) {
        const teamRows = standingRes.standings.map((s) => ({
          provider: provider.name,
          external_id: s.team_external_id,
          name: s.team_name,
          short_name: s.team_name.slice(0, 3).toUpperCase(),
          slug: s.team_slug,
          logo_url: s.team_logo,
          updated_at: new Date().toISOString(),
        }));
        await supabase
          .from("teams")
          .upsert([...new Map(teamRows.map((t) => [t.external_id, t])).values()], {
            onConflict: "provider,external_id",
          })
          .throwOnError();

        const { data: dbTeams } = await supabase
          .from("teams")
          .select("id, external_id")
          .eq("provider", provider.name)
          .in("external_id", teamRows.map((t) => t.external_id))
          .throwOnError();
        const teamIdByExt = new Map(
          (dbTeams ?? []).map((t) => [t.external_id, t.id])
        );

        const upsertStandings = standingRes.standings
          .map((s) => {
            const teamId = teamIdByExt.get(s.team_external_id);
            if (!teamId) return null;
            return {
              competition_id: comp.id,
              season: s.season,
              group_name: s.group_name,
              team_id: teamId,
              position: s.position,
              played: s.played,
              won: s.won,
              drawn: s.drawn,
              lost: s.lost,
              gf: s.gf,
              ga: s.ga,
              gd: s.gd,
              points: s.points,
              form: s.form,
              updated_at: new Date().toISOString(),
            };
          })
          .filter((r): r is NonNullable<typeof r> => r !== null);

        if (upsertStandings.length > 0) {
          const { error: stErr } = await supabase
            .from("standings")
            .upsert(upsertStandings, {
              onConflict: "competition_id,season,group_name,team_id",
            });
          if (stErr) throw stErr;
          rowsUpserted += upsertStandings.length;
        }
      }

      for (const statType of ["SCORER", "ASSIST"] as const) {
        const statRes = await provider.fetchPlayerStats(slug, statType);
        requestsUsed += statRes.requestsUsed;

        if (statRes.stats.length > 0) {
          const { data: dbTeams } = await supabase
            .from("teams")
            .select("id, external_id")
            .eq("provider", provider.name)
            .in("external_id", statRes.stats.map((p) => p.team_external_id))
            .throwOnError();
          const teamIdByExt = new Map(
            (dbTeams ?? []).map((t) => [t.external_id, t.id])
          );

          const statRows = statRes.stats
            .map((p) => {
              const teamId = teamIdByExt.get(p.team_external_id);
              if (!teamId) return null;
              return {
                competition_id: comp.id,
                season: p.season,
                team_id: teamId,
                player_name: p.player_name,
                profile: p.profile,
                stat_type: p.stat_type,
                value: p.value,
                rank: p.rank,
                updated_at: new Date().toISOString(),
              };
            })
            .filter((r): r is NonNullable<typeof r> => r !== null);

          if (statRows.length > 0) {
            const { error: pErr } = await supabase
              .from("player_stats")
              .upsert(statRows, {
                onConflict: "competition_id,season,stat_type,player_name,team_id",
              });
            if (pErr) throw pErr;
            rowsUpserted += statRows.length;
          }
        }
      }
      await supabase
        .from("competitions")
        .update({
          standings_checked_at: new Date().toISOString(),
          ...(standingRes.standings.length ? { has_groups: standingRes.hasGroups } : {}),
        })
        .eq("id", comp.id)
        .throwOnError();
    }

    await logSyncRun(supabase, {
      job_name: "sync-standings",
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
      job_name: "sync-standings",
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
