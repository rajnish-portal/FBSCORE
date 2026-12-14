-- Run in the target project after deploying sync-feed. Set the public project URL in Vault.
create function public.fbscore_dispatch(job text) returns bigint language sql security definer set search_path='' as $$
 select net.http_post(url := (select decrypted_secret from vault.decrypted_secrets where name='fbscore_url') || '/functions/v1/sync-feed?job=' || job,
 headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='fbscore_job_key')),
 body := '{}'::jsonb, timeout_milliseconds := 95000)
$$;
revoke all on function public.fbscore_dispatch(text) from public, anon, authenticated;
select cron.schedule('fbscore-matches','* * * * *',$$select public.fbscore_dispatch('matches')$$);
select cron.schedule('fbscore-details','* * * * *',$$select public.fbscore_dispatch('details') where exists(select 1 from public.matches where status in ('LIVE','HT') or (status='FT' and detail_checked_at is null))$$);
select cron.schedule('fbscore-standings','*/15 * * * *',$$select public.fbscore_dispatch('standings')$$);
select cron.schedule('fbscore-news','*/30 * * * *',$$select public.fbscore_dispatch('news')$$);
