-- ============================================================================
-- Once Upon Our Batch — BIST Bhopal
-- Migration 0002: Row Level Security (RLS), Functions, & Storage Policies
-- ============================================================================

-- Helper functions for RLS
create or replace function public.is_admin_or_mod()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'moderator')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_time_capsule_unlocked(p_cohort_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_settings
    where cohort_id = p_cohort_id and now() >= time_capsule_unlock_at
  );
$$;

-- Enable RLS across all tables
alter table public.cohorts enable row level security;
alter table public.profiles enable row level security;
alter table public.semesters enable row level security;
alter table public.campus_locations enable row level security;
alter table public.submissions enable row level security;
alter table public.memories enable row level security;
alter table public.memory_media enable row level security;
alter table public.events enable row level security;
alter table public.audio_memories enable row level security;
alter table public.achievements enable row level security;
alter table public.reports enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_eligibility enable row level security;
alter table public.ballot_tokens enable row level security;
alter table public.anonymous_ballots enable row level security;
alter table public.admin_settings enable row level security;
alter table public.time_capsule_letters enable row level security;
alter table public.moderation_logs enable row level security;

-- Cohorts: Public read, admin write
create policy "cohorts_public_read" on public.cohorts for select using (true);
create policy "cohorts_admin_write" on public.cohorts for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: Authenticated users can view basic profiles; own profile editable (except role)
create policy "profiles_select_authenticated" on public.profiles for select using (auth.uid() = id or public.is_admin_or_mod());
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id and role = 'student');
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));
create policy "profiles_admin_all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Semesters: Public read when published; admin write
create policy "semesters_public_read" on public.semesters for select using (is_published = true or public.is_admin_or_mod());
create policy "semesters_admin_write" on public.semesters for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Campus Locations: Public read; admin write
create policy "campus_locations_public_read" on public.campus_locations for select using (true);
create policy "campus_locations_admin_write" on public.campus_locations for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Submissions (PRIVATE): Submitters insert/read own pending; admins/mods read/update all
create policy "submissions_insert_auth" on public.submissions for insert with check (auth.uid() = submitted_by and status = 'pending');
create policy "submissions_select_own_or_mod" on public.submissions for select using (auth.uid() = submitted_by or public.is_admin_or_mod());
create policy "submissions_mod_update" on public.submissions for update using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());
create policy "submissions_admin_delete" on public.submissions for delete using (public.is_admin());

-- Approved Public Memories: Public read ONLY approved; mod/admin manage
create policy "memories_public_read_approved" on public.memories for select using (status = 'approved' or public.is_admin_or_mod());
create policy "memories_mod_write" on public.memories for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Memory Media: Public read only if parent memory is approved
create policy "memory_media_public_read" on public.memory_media for select using (
  exists (select 1 from public.memories m where m.id = memory_id and (m.status = 'approved' or public.is_admin_or_mod()))
);
create policy "memory_media_mod_write" on public.memory_media for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Events
create policy "events_public_read" on public.events for select using (is_published = true or public.is_admin_or_mod());
create policy "events_mod_write" on public.events for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Audio Memories
create policy "audio_public_read_approved" on public.audio_memories for select using (status = 'approved' or public.is_admin_or_mod());
create policy "audio_mod_write" on public.audio_memories for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Achievements
create policy "achievements_public_read_approved" on public.achievements for select using (status = 'approved' or public.is_admin_or_mod());
create policy "achievements_mod_write" on public.achievements for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Reports: Authenticated or anonymous? Allow authenticated students to submit reports; only mod/admin can read/resolve
create policy "reports_insert_auth" on public.reports for insert with check (auth.uid() is not null);
create policy "reports_mod_all" on public.reports for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Poll Options: Public read; admin write
create policy "poll_options_public_read" on public.poll_options for select using (true);
create policy "poll_options_admin_write" on public.poll_options for all using (public.is_admin()) with check (public.is_admin());

-- Poll Eligibility & Ballot Tokens & Anonymous Ballots:
-- Accessed strictly via server-side API route / RPC to prevent client tampering or correlation
create policy "poll_eligibility_own_read" on public.poll_eligibility for select using (auth.uid() = user_id);
create policy "ballot_tokens_no_direct_client" on public.ballot_tokens for select using (false);
create policy "anonymous_ballots_public_agg_read" on public.anonymous_ballots for select using (true);

-- Admin Settings: Public read; admin write
create policy "admin_settings_public_read" on public.admin_settings for select using (true);
create policy "admin_settings_admin_write" on public.admin_settings for all using (public.is_admin()) with check (public.is_admin());

-- CRITICAL: Time Capsule Letters RLS
-- Letters CANNOT be read by ANYONE via client/API before admin_settings.time_capsule_unlock_at!
-- Authenticated students can insert their own letters, and read ONLY after unlock_at!
create policy "time_capsule_insert_auth" on public.time_capsule_letters
  for insert with check (auth.uid() is not null);

create policy "time_capsule_read_after_unlock" on public.time_capsule_letters
  for select using (
    public.is_time_capsule_unlocked(cohort_id)
  );

create policy "time_capsule_admin_delete" on public.time_capsule_letters
  for delete using (public.is_admin());

-- Moderation Logs: Admin/Mod read & insert
create policy "moderation_logs_mod_read" on public.moderation_logs for select using (public.is_admin_or_mod());
create policy "moderation_logs_mod_insert" on public.moderation_logs for insert with check (public.is_admin_or_mod());

-- Auto-create profile trigger on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cohort_id uuid;
begin
  select id into v_cohort_id from public.cohorts where is_active = true order by created_at asc limit 1;
  insert into public.profiles (id, cohort_id, full_name, roll_number, branch, role)
  values (
    new.id,
    v_cohort_id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'roll_number',
    new.raw_user_meta_data->>'branch',
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================================
-- Storage Buckets (pending-uploads = PRIVATE, approved-archive = PUBLIC READ)
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('pending-uploads', 'pending-uploads', false),
  ('approved-archive', 'approved-archive', true),
  ('campus-assets', 'campus-assets', true)
on conflict (id) do nothing;

-- pending-uploads policies: user can upload to <uid>/*; mod/admin can read/delete all
create policy "pending_upload_user_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'pending-uploads' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "pending_upload_owner_or_mod_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'pending-uploads'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin_or_mod())
  );

create policy "pending_upload_mod_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'pending-uploads' and public.is_admin_or_mod());

-- approved-archive policies: public read; only mod/admin can write/delete
create policy "approved_archive_public_read" on storage.objects
  for select using (bucket_id = 'approved-archive');

create policy "approved_archive_mod_write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'approved-archive' and public.is_admin_or_mod());

create policy "approved_archive_mod_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'approved-archive' and public.is_admin_or_mod());

-- campus-assets policies: public read; admin write
create policy "campus_assets_public_read" on storage.objects
  for select using (bucket_id = 'campus-assets');

create policy "campus_assets_admin_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'campus-assets' and public.is_admin())
  with check (bucket_id = 'campus-assets' and public.is_admin());
