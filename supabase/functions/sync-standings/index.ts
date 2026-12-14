import { verifyCronRequest } from "../_shared/supabaseAdmin.ts";
import { syncStandings } from "../_shared/standings.ts";

Deno.serve((req) => verifyCronRequest(req)
  ? syncStandings()
  : new Response("Unauthorized", { status: 401 }));
