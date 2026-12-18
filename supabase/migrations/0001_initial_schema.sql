-- ============================================================================
-- Once Upon Our Batch — BIST Bhopal
-- Migration 0001: Core Normalized Schema
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Cohorts (supports multiple batches over time)
create table if not exists public.cohorts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  college_name text not null default 'Bansal Institute of Science & Technology (BIST), Bhopal',
  campus_address text not null default 'Kokta, Anand Nagar, Raisen Road, Bhopal, Madhya Pradesh, India',
  department text not null default 'Engineering Batch',
  start_year int not null check (start_year >= 2000 and start_year <= 2100),
  end_year int not null check (end_year >= start_year and end_year <= 2110),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  cohort_id uuid references public.cohorts(id) on delete set null,
  full_name text not null,
  roll_number text,
  branch text,
  role text not null default 'student' check (role in ('student', 'moderator', 'admin')),
  avatar_url text,
  bio text,
  is_eligible_voter boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 3. Semesters (8 editable chapters per cohort)
create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  code text not null,
  title text not null,
  subtitle text not null default '',
  summary text not null default '',
  academic_period text not null default '',
  theme_accent text not null default '#A94432',
  hero_image_url text,
  is_published boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (cohort_id, semester_number)
);

create trigger trg_semesters_updated_at
before update on public.semesters
for each row execute function public.set_updated_at();

-- 4. Campus Locations (3D GLB hotspots & archival locations)
create table if not exists public.campus_locations (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  slug text not null,
  name text not null,
  category text not null check (category in ('academic', 'lab', 'common', 'canteen', 'outdoor', 'admin')),
  building_label text not null default '',
  description text not null default '',
  model_node_name text,
  position_x double precision not null default 0,
  position_y double precision not null default 0,
  position_z double precision not null default 0,
  camera_x double precision not null default 8,
  camera_y double precision not null default 6,
  camera_z double precision not null default 12,
  reference_photo_url text,
  is_verified boolean not null default true,
  created_at timestamptz not null default now(),
  unique (cohort_id, slug)
);

-- 5. Submissions (Private moderation queue — separated from public memories)
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  submitted_by uuid not null references auth.users(id) on delete cascade,
  submission_type text not null check (submission_type in ('memory', 'audio', 'achievement', 'then_vs_now')),
  semester_number smallint check (semester_number between 1 and 8),
  location_id uuid references public.campus_locations(id) on delete set null,
  category text not null,
  title text not null,
  payload jsonb not null default '{}'::jsonb,
  storage_path text,
  secondary_storage_path text,
  display_author_name text,
  is_anonymous boolean not null default false,
  has_identifiable_faces boolean not null default false,
  face_consent_confirmed boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'removed')),
  reviewer_id uuid references auth.users(id) on delete set null,
  reviewer_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_status on public.submissions(status, created_at desc);
create index if not exists idx_submissions_user on public.submissions(submitted_by, created_at desc);

-- 6. Approved Public Memories (No user FK stored when anonymous)
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_id uuid not null references public.semesters(id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  location_id uuid references public.campus_locations(id) on delete set null,
  submission_id uuid unique references public.submissions(id) on delete set null,
  author_profile_id uuid references public.profiles(id) on delete set null,
  category text not null check (category in (
    'general',
    'canteen-chronicles',
    'backbench-chronicles',
    'attendance-diaries',
    'faculty-memories',
    'practical-viva',
    'friend-groups',
    'vacation-chronicles',
    'unwritten-timetable',
    'moments-nobody-captured',
    'then-vs-now'
  )),
  title text not null,
  story text not null,
  tags text[] not null default '{}',
  event_date date,
  display_author_name text,
  is_anonymous boolean not null default false,
  has_identifiable_faces boolean not null default false,
  face_consent_confirmed boolean not null default false,
  status text not null default 'approved' check (status in ('approved', 'removed')),
  created_at timestamptz not null default now(),
  constraint chk_anonymous_no_author check (
    (is_anonymous = false) or (author_profile_id is null and display_author_name is null)
  ),
  constraint chk_faces_consent check (
    (has_identifiable_faces = false) or (face_consent_confirmed = true)
  )
);

create index if not exists idx_memories_cohort_sem on public.memories(cohort_id, semester_number, status);
create index if not exists idx_memories_category on public.memories(category, status);
create index if not exists idx_memories_location on public.memories(location_id, status);

-- 7. Memory Media (Approved public media assets)
create table if not exists public.memory_media (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  media_type text not null check (media_type in ('photo', 'video', 'audio', 'document')),
  storage_path text not null,
  public_url text,
  caption text,
  then_or_now text check (then_or_now in ('then', 'now')),
  semester_label text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_memory_media_memory on public.memory_media(memory_id, sort_order);

-- 8. Events (Semester timeline events)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  location_id uuid references public.campus_locations(id) on delete set null,
  title text not null,
  description text not null,
  event_date date,
  category text not null default 'campus-event',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 9. Audio Memories ("Voices of Our Batch")
create table if not exists public.audio_memories (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  location_id uuid references public.campus_locations(id) on delete set null,
  submission_id uuid unique references public.submissions(id) on delete set null,
  author_profile_id uuid references public.profiles(id) on delete set null,
  title text not null,
  prompt_topic text not null,
  description text,
  storage_path text not null,
  audio_url text not null,
  duration_seconds int check (duration_seconds is null or duration_seconds > 0),
  speaker_display_name text,
  is_anonymous boolean not null default false,
  consent_confirmed boolean not null default true check (consent_confirmed = true),
  status text not null default 'approved' check (status in ('approved', 'removed')),
  created_at timestamptz not null default now(),
  constraint chk_audio_anonymous_no_author check (
    (is_anonymous = false) or (author_profile_id is null and speaker_display_name is null)
  )
);

-- 10. Achievements (Inclusive archive — no leaderboards)
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_number smallint check (semester_number between 1 and 8),
  submission_id uuid unique references public.submissions(id) on delete set null,
  category text not null check (category in (
    'hackathon',
    'technical-competition',
    'project',
    'internship',
    'certification',
    'cultural',
    'team-achievement',
    'personal-milestone'
  )),
  title text not null,
  description text not null,
  participants_display text not null,
  organization_or_event text,
  achieved_on date,
  evidence_url text,
  status text not null default 'approved' check (status in ('approved', 'removed')),
  created_at timestamptz not null default now()
);

-- 11. Reports (Moderation reports on published items)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  reported_by uuid references auth.users(id) on delete set null,
  target_type text not null check (target_type in ('memory', 'audio', 'achievement')),
  target_id uuid not null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- 12. Poll Options (Semester Vibe Machine options)
create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  option_key text not null check (option_key in (
    'curious', 'confused', 'chaotic', 'competitive', 'creative', 'exhausted', 'unstoppable'
  )),
  label text not null,
  description text not null default '',
  sort_order smallint not null default 0,
  unique (cohort_id, option_key)
);

-- 13. Poll Eligibility (Tracks ONLY whether an eligible student claimed a ballot for a semester — NEVER vote choice)
create table if not exists public.poll_eligibility (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  user_id uuid not null references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now(),
  unique (cohort_id, semester_number, user_id)
);

-- 14. Unlinked Ballot Tokens (Stores SHA-256 hash of random ballot token; zero user_id column)
create table if not exists public.ballot_tokens (
  token_hash text primary key,
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  consumed boolean not null default false,
  expires_at timestamptz not null default (now() + interval '30 minutes')
);

-- 15. Anonymous Ballots (Zero user_id, zero email, zero IP, zero joinable relationship to poll_eligibility)
create table if not exists public.anonymous_ballots (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  option_key text not null check (option_key in (
    'curious', 'confused', 'chaotic', 'competitive', 'creative', 'exhausted', 'unstoppable'
  )),
  cast_bucket timestamptz not null default date_trunc('hour', now())
);

create index if not exists idx_anonymous_ballots_agg on public.anonymous_ballots(cohort_id, semester_number, option_key);

-- 16. Admin Settings (Unlock dates, GLB model URL, editable rewind copy)
create table if not exists public.admin_settings (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null unique references public.cohorts(id) on delete cascade,
  time_capsule_unlock_at timestamptz not null default (now() + interval '365 days'),
  campus_glb_url text,
  campus_fallback_image_url text,
  rewind_opening_line text not null default 'Remember the first day?',
  rewind_closing_line_1 text not null default 'We entered as strangers. We learned as classmates. We grew as friends. And now, we leave with a thousand stories.',
  rewind_closing_line_2 text not null default 'Different futures. Different destinations. But forever, one batch.',
  submissions_open boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger trg_admin_settings_updated_at
before update on public.admin_settings
for each row execute function public.set_updated_at();

-- 17. Time Capsule Letters (Protected by unlock date in both DB RLS and Server API)
create table if not exists public.time_capsule_letters (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  recipient_type text not null check (recipient_type in ('future-self', 'friends', 'entire-batch', 'college-memories')),
  recipient_label text,
  sender_display_name text,
  is_anonymous boolean not null default false,
  semester_written smallint check (semester_written between 1 and 8),
  body text not null check (char_length(body) between 5 and 5000),
  created_at timestamptz not null default now()
);

create index if not exists idx_time_capsule_cohort on public.time_capsule_letters(cohort_id, created_at desc);

-- 18. Moderation Logs (Audit trail for admin actions)
create table if not exists public.moderation_logs (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid not null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_moderation_logs_created on public.moderation_logs(created_at desc);
