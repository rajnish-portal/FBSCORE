import { SupabaseFootballProvider } from "@/lib/providers/supabaseProvider";
import { FootballProvider, ProviderName } from "@/lib/providers/types";

export function getActiveProviderName(): ProviderName {
  const raw = process.env.FOOTBALL_PROVIDER;
  if (raw === "football-data" || raw === "api-football") {
    return raw;
  }
  return "sportscore";
}

export function getFootballProvider(): FootballProvider {
  return new SupabaseFootballProvider(getActiveProviderName());
}
