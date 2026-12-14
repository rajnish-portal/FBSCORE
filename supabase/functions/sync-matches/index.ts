import { verifyCronRequest } from "../_shared/supabaseAdmin.ts";
import { syncMatches } from "../_shared/matches.ts";

Deno.serve((req) => verifyCronRequest(req)
  ? syncMatches()
  : new Response("Unauthorized", { status: 401 }));
