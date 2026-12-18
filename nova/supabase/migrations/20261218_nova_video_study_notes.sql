-- Apply after 20261218_nova_video_academy.sql on NOVA's existing project only.
-- Uses the same founder-only write policy and the existing public approved index.
begin;
alter table public.nova_published_videos add column if not exists study_notes jsonb;
commit;
