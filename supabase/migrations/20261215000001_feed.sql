alter table public.matches add column if not exists detail jsonb;
alter table public.matches add column if not exists detail_checked_at timestamptz;
alter table public.player_stats add column if not exists profile jsonb;
create index if not exists fb_player_slug on public.player_stats ((profile->>'player_slug'));
create index if not exists fb_home on public.matches(home_team_id,kickoff_utc);
create index if not exists fb_away on public.matches(away_team_id,kickoff_utc);
create table if not exists public.football_news (
 url text primary key, headline text not null, image text, published timestamptz not null, category text not null, source text not null
);
alter table public.football_news enable row level security;
create policy "Read football headlines" on public.football_news for select to anon,authenticated using(true);
grant select on public.football_news to anon,authenticated;
grant select,insert,update on public.football_news to service_role;
create extension if not exists pg_cron;
create extension if not exists pg_net;
do $$ begin
 if not exists(select 1 from vault.secrets where name='fbscore_job_key') then
 perform vault.create_secret(gen_random_uuid()::text || gen_random_uuid()::text,'fbscore_job_key');
 end if;
end $$;
create function public.fbscore_authorized(candidate text) returns boolean
language sql security definer set search_path='' as $$
 select exists(select 1 from vault.decrypted_secrets where name='fbscore_job_key' and decrypted_secret=candidate)
$$;
revoke all on function public.fbscore_authorized(text) from public,anon,authenticated;
grant execute on function public.fbscore_authorized(text) to service_role;
