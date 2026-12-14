-- Scheduled sync jobs & daily season cleanup
-- Secrets are read from Supabase Vault (never stored in migration files).
-- Before running, store `project_url` and `cron_secret` in Supabase Vault.

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- 1. Sync matches every 1 minute
SELECT cron.schedule(
  'sportscore-sync-matches-1m',
  '* * * * *',
  $$
  SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/sync-matches',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);

-- 2. Sync standings and top players every 30 minutes
SELECT cron.schedule(
  'sportscore-sync-standings-30m',
  '*/30 * * * *',
  $$
  SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/sync-standings',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);

-- 3. Daily season cleanup at 03:00 UTC (AGENTS.md data rule)
SELECT cron.schedule(
  'footscore-daily-season-cleanup',
  '0 3 * * *',
  $$
  UPDATE public.competitions
  SET is_active = false, updated_at = now()
  WHERE is_active = true
    AND season_end IS NOT NULL
    AND season_end < CURRENT_DATE;

  DELETE FROM public.matches
  WHERE competition_id IN (SELECT id FROM public.competitions WHERE is_active = false);

  DELETE FROM public.standings
  WHERE competition_id IN (SELECT id FROM public.competitions WHERE is_active = false);

  DELETE FROM public.player_stats
  WHERE competition_id IN (SELECT id FROM public.competitions WHERE is_active = false);
  $$
);
