-- Replace READER_DIGEST with the SHA-256 digest of the server's reader header.
-- Compute locally at the repo root, including after rotating SCRAPBOOK_SESSION_SECRET:
-- node --env-file=.env.local -e "const c=require('node:crypto');console.log(c.createHash('sha256').update(c.createHmac('sha256',process.env.SCRAPBOOK_SESSION_SECRET).update('aiseil-storage-reader-v1').digest('hex')).digest('hex'))"
-- Never paste the session secret or the header itself here.
-- Stage 1: before deploying. The reader has no service-role key or write grants.
begin;
create schema if not exists private;
create table if not exists private.scrapbook_attempts (
  address_hash text primary key, started timestamptz not null, attempts int not null
);
alter table private.scrapbook_attempts enable row level security;
create or replace function public.scrapbook_try(client text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if encode(sha256(convert_to(nullif(current_setting('request.headers',true),'')::json->>'x-aiseil-reader','UTF8')),'hex') is distinct from 'READER_DIGEST'
    or client is null or client !~ '^[a-f0-9]{64}$' then return false; end if;
  delete from private.scrapbook_attempts where started < now() - interval '10 minutes';
  insert into private.scrapbook_attempts as a values (client, now(), 1)
    on conflict (address_hash) do update set attempts=a.attempts+1 returning attempts into n;
  return n <= 10;
end $$;
revoke all on function public.scrapbook_try(text) from public, authenticated;
grant execute on function public.scrapbook_try(text) to anon;
drop policy if exists "Scrapbook server reads images" on storage.objects;
create policy "Scrapbook server reads images" on storage.objects for select to anon
  using (bucket_id = 'site-photos' and (select encode(sha256(convert_to(nullif(current_setting('request.headers',true),'')::json->>'x-aiseil-reader','UTF8')),'hex')) = 'READER_DIGEST');
commit;
-- Stage 2: after the app is deployed, mark site-photos and photobooth private
-- in Storage. The legacy empty photobooth bucket is no longer used.
begin;
drop policy if exists "Anyone can view photo slots" on public.site_photos;
drop policy if exists "Scrapbook server reads slots" on public.site_photos;
create policy "Scrapbook server reads slots" on public.site_photos for select to anon
  using ((select encode(sha256(convert_to(nullif(current_setting('request.headers',true),'')::json->>'x-aiseil-reader','UTF8')),'hex')) = 'READER_DIGEST');
drop policy if exists "Allow anon uploads 1qoh22s_0" on storage.objects;
drop policy if exists "Allow anon uploadss 1qoh22s_0" on storage.objects;
commit;
