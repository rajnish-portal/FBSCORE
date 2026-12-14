-- FootScore initial schema for SportScore & FootballProvider adapters
-- Follows AGENTS.md & SUPABASE_MCP.md

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Competitions
CREATE TABLE IF NOT EXISTS public.competitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  external_id text NOT NULL,
  name text NOT NULL,
  slug text,
  country text NOT NULL DEFAULT '',
  country_code text,
  logo_url text,
  description text NOT NULL DEFAULT '',
  current_season integer NOT NULL DEFAULT EXTRACT(YEAR FROM NOW())::integer,
  season_end date,
  is_active boolean NOT NULL DEFAULT true,
  has_groups boolean NOT NULL DEFAULT false,
  is_popular boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT competitions_provider_external_id_key UNIQUE (provider, external_id)
);

-- 2. Teams
CREATE TABLE IF NOT EXISTS public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  external_id text NOT NULL,
  name text NOT NULL,
  short_name text NOT NULL,
  slug text,
  logo_url text,
  country text NOT NULL DEFAULT '',
  badge_color text NOT NULL DEFAULT '#22C55E',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT teams_provider_external_id_key UNIQUE (provider, external_id)
);

-- 3. Matches
CREATE TABLE IF NOT EXISTS public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  external_id text NOT NULL,
  competition_id uuid NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
  home_team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  away_team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  kickoff_utc timestamptz NOT NULL,
  status text NOT NULL CHECK (status IN ('SCHEDULED', 'LIVE', 'HT', 'FT', 'PST', 'CANC')),
  status_text text,
  minute integer,
  home_score integer,
  away_score integer,
  season integer NOT NULL DEFAULT EXTRACT(YEAR FROM NOW())::integer,
  round text,
  venue text,
  lineups_json jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT matches_provider_external_id_key UNIQUE (provider, external_id)
);

-- 4. Match Events
CREATE TABLE IF NOT EXISTS public.match_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  external_id text NOT NULL,
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  minute integer NOT NULL,
  extra_minute integer,
  type text NOT NULL CHECK (type IN ('GOAL', 'OWN_GOAL', 'PENALTY', 'YELLOW_CARD', 'RED_CARD', 'SUB')),
  player_name text NOT NULL,
  assist_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT match_events_provider_external_id_key UNIQUE (provider, external_id)
);

-- 5. Standings
CREATE TABLE IF NOT EXISTS public.standings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id uuid NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
  season integer NOT NULL DEFAULT EXTRACT(YEAR FROM NOW())::integer,
  group_name text NOT NULL DEFAULT 'Overall',
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  position integer NOT NULL,
  played integer NOT NULL DEFAULT 0,
  won integer NOT NULL DEFAULT 0,
  drawn integer NOT NULL DEFAULT 0,
  lost integer NOT NULL DEFAULT 0,
  gf integer NOT NULL DEFAULT 0,
  ga integer NOT NULL DEFAULT 0,
  gd integer NOT NULL DEFAULT 0,
  points integer NOT NULL DEFAULT 0,
  form text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT standings_comp_season_group_team_key UNIQUE (competition_id, season, group_name, team_id)
);

-- 6. Player Stats (Top Scorers & Top Assists)
CREATE TABLE IF NOT EXISTS public.player_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id uuid NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
  season integer NOT NULL DEFAULT EXTRACT(YEAR FROM NOW())::integer,
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  player_name text NOT NULL,
  stat_type text NOT NULL CHECK (stat_type IN ('SCORER', 'ASSIST')),
  value integer NOT NULL DEFAULT 0,
  rank integer NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT player_stats_comp_season_type_player_team_key UNIQUE (competition_id, season, stat_type, player_name, team_id)
);

-- 7. Sync Log (private, no public access)
CREATE TABLE IF NOT EXISTS public.sync_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_name text NOT NULL,
  provider text NOT NULL,
  status text NOT NULL CHECK (status IN ('SUCCESS', 'RATE_LIMITED', 'ERROR')),
  requests_used integer NOT NULL DEFAULT 0,
  rows_upserted integer NOT NULL DEFAULT 0,
  error_message text,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_matches_status_kickoff ON public.matches (status, kickoff_utc);
CREATE INDEX IF NOT EXISTS idx_matches_competition_kickoff ON public.matches (competition_id, kickoff_utc);
CREATE INDEX IF NOT EXISTS idx_match_events_match_minute ON public.match_events (match_id, minute);
CREATE INDEX IF NOT EXISTS idx_standings_comp_group_pos ON public.standings (competition_id, group_name, position);
CREATE INDEX IF NOT EXISTS idx_competitions_active_name ON public.competitions (is_active, name);
CREATE INDEX IF NOT EXISTS idx_teams_name ON public.teams (name);

-- Row Level Security (RLS)
ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_log ENABLE ROW LEVEL SECURITY;

-- Public read-only access for football data
DROP POLICY IF EXISTS "Public read competitions" ON public.competitions;
CREATE POLICY "Public read competitions" ON public.competitions FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read teams" ON public.teams;
CREATE POLICY "Public read teams" ON public.teams FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read matches" ON public.matches;
CREATE POLICY "Public read matches" ON public.matches FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read match_events" ON public.match_events;
CREATE POLICY "Public read match_events" ON public.match_events FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read standings" ON public.standings;
CREATE POLICY "Public read standings" ON public.standings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read player_stats" ON public.player_stats;
CREATE POLICY "Public read player_stats" ON public.player_stats FOR SELECT TO anon, authenticated USING (true);

-- Note: sync_log intentionally has NO public policies.

-- Realtime publication for live score & event updates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'matches'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'match_events'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.match_events;
  END IF;
END $$;
