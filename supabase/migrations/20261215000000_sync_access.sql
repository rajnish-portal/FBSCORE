-- Give new projects explicit Data API permissions alongside existing RLS.
REVOKE ALL ON public.sync_log FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.competitions, public.teams, public.matches,
  public.match_events, public.standings, public.player_stats
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.competitions, public.teams, public.matches,
  public.match_events, public.standings, public.player_stats TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.competitions, public.teams,
  public.matches, public.standings, public.player_stats TO service_role;
GRANT INSERT ON public.sync_log TO service_role;

-- Match refreshes change updated_at every minute, so track standings separately.
ALTER TABLE public.competitions
  ADD COLUMN IF NOT EXISTS standings_checked_at timestamptz;
