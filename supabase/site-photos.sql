-- Run in the Supabase SQL editor, then add your Auth user's UUID to site_admins.
create table if not exists public.site_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.site_admins enable row level security;
create policy "Admins can see their own membership" on public.site_admins for select to authenticated using (user_id = auth.uid());
create table if not exists public.site_photos (slot text primary key, url text not null, updated_at timestamptz not null default now());
alter table public.site_photos enable row level security;
create policy "Anyone can view photo slots" on public.site_photos for select to anon, authenticated using (true);
create policy "Admins can change photo slots" on public.site_photos for all to authenticated using (exists (select 1 from public.site_admins where user_id = auth.uid())) with check (exists (select 1 from public.site_admins where user_id = auth.uid()));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('site-photos', 'site-photos', true, 10485760, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "Admins can upload site photos" on storage.objects for insert to authenticated with check (bucket_id = 'site-photos' and exists (select 1 from public.site_admins where user_id = auth.uid()));
-- After creating your user in Authentication, run this with its UUID:
-- insert into public.site_admins (user_id) values ('YOUR-USER-UUID');
