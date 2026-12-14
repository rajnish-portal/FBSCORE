-- Only the server can enqueue or read these requests.
create schema if not exists fbscore_private;
create table fbscore_private.fetches (url text primary key, request_id bigint unique not null);
alter table fbscore_private.fetches enable row level security;
create function public.fbscore_fetch(endpoint text) returns bigint language plpgsql security definer set search_path='' as $$
declare rid bigint;
begin
 if endpoint is null or not (endpoint like 'https://sportscore.com/api/widget/%' or endpoint='https://site.api.espn.com/apis/site/v2/sports/soccer/all/news') then raise exception 'Invalid feed'; end if;
 rid:=net.http_get(endpoint,headers:='{"Accept":"application/json","User-Agent":"FBScore/1.0"}'::jsonb,timeout_milliseconds:=10000);
 insert into fbscore_private.fetches values(endpoint,rid) on conflict(url) do update set request_id=excluded.request_id;
 return rid;
end $$;
create function public.fbscore_response(rid bigint) returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('status',coalesce(r.status_code,504),'body',r.content)
 from net._http_response r join fbscore_private.fetches f on f.request_id=r.id where r.id=rid
$$;
revoke all on function public.fbscore_fetch(text),public.fbscore_response(bigint) from public,anon,authenticated;
grant execute on function public.fbscore_fetch(text),public.fbscore_response(bigint) to service_role;
