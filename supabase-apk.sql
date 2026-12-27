create table if not exists public.app_release(id int primary key check(id=1),version text not null,path text not null,updated_at timestamptz default now());
alter table public.app_release enable row level security;
create policy "rilis_baca" on public.app_release for select using(true);
create policy "rilis_owner" on public.app_release for all to authenticated using(public.is_owner()) with check(public.is_owner());
insert into storage.buckets(id,name,public) values('apk','apk',true) on conflict do nothing;
create policy "apk_owner" on storage.objects for all to authenticated using(bucket_id='apk' and public.is_owner()) with check(bucket_id='apk' and public.is_owner());
