-- Apply to the existing NOVA Supabase project only. No new project or paid service.
-- nova_founder_stats() is the already-used founder authorization gate.
-- It must reject non-founders (as the existing Founder Studio assumes).
begin;
create table if not exists public.nova_published_videos (
  lesson_id text primary key,
  grade integer not null check (grade between 1 and 12),
  subject text not null,
  chapter text not null,
  title text not null,
  object_path text not null,
  published_at timestamptz not null default now()
);
alter table public.nova_published_videos enable row level security;
grant select on public.nova_published_videos to anon, authenticated;
grant insert,update,delete on public.nova_published_videos to authenticated;
create or replace function public.nova_video_is_founder() returns boolean
language plpgsql security invoker set search_path = public, pg_catalog as $$
begin
  if auth.uid() is null then return false; end if;
  perform public.nova_founder_stats();
  return true;
exception when others then return false;
end;
$$;
revoke all on function public.nova_video_is_founder() from public;
grant execute on function public.nova_video_is_founder() to authenticated;
drop policy if exists "nova videos public read" on public.nova_published_videos;
create policy "nova videos public read" on public.nova_published_videos for select to anon, authenticated using (true);
drop policy if exists "nova videos founder write" on public.nova_published_videos;
create policy "nova videos founder write" on public.nova_published_videos for all to authenticated
using (public.nova_video_is_founder()) with check (public.nova_video_is_founder());
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('nova-approved-videos','nova-approved-videos',true,47185920,array['video/webm','video/mp4'])
on conflict (id) do nothing;
drop policy if exists "nova founder video insert" on storage.objects;
create policy "nova founder video insert" on storage.objects for insert to authenticated
with check (bucket_id='nova-approved-videos' and public.nova_video_is_founder());
drop policy if exists "nova founder video delete" on storage.objects;
create policy "nova founder video delete" on storage.objects for delete to authenticated
using (bucket_id='nova-approved-videos' and public.nova_video_is_founder());
drop policy if exists "nova founder video select" on storage.objects;
create policy "nova founder video select" on storage.objects for select to authenticated
using (bucket_id='nova-approved-videos' and public.nova_video_is_founder());
commit;
