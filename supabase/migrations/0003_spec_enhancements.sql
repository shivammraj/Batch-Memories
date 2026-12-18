-- ============================================================================
-- Once Upon Our Batch — BIST Bhopal
-- Migration 0003: Spec Enhancements (Verification Status, Alt Text, Transcripts, Takedowns, Demo Guard)
-- ============================================================================

alter table public.campus_locations
  add column if not exists verification_status text not null default 'candidate'
    check (verification_status in ('verified', 'candidate', 'unverified'));

alter table public.memories
  add column if not exists is_demo boolean not null default false;

alter table public.memory_media
  add column if not exists alt_text text,
  add column if not exists transcript text;

-- Depicted-person & faculty takedown requests (no login required, reviewed <= 72h)
create table if not exists public.takedowns (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid references public.cohorts(id) on delete cascade,
  memory_id uuid references public.memories(id) on delete set null,
  requester_name text not null,
  requester_contact text not null,
  relation text not null check (relation in ('depicted-student', 'faculty', 'family', 'other')),
  reason text not null,
  status text not null default 'hidden_pending_review' check (status in ('open', 'hidden_pending_review', 'resolved')),
  hidden_at timestamptz default now(),
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.takedowns enable row level security;

-- Anyone (depicted person without account) can submit a takedown via server API; only admin/mod reads
create policy "takedowns_mod_all" on public.takedowns
  for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- Public view that guarantees author_profile_id & display_author_name are omitted for anonymous memories
create or replace view public.v_public_memories as
select
  id,
  cohort_id,
  semester_id,
  semester_number,
  location_id,
  category,
  title,
  story,
  tags,
  event_date,
  case when is_anonymous then null else display_author_name end as display_author_name,
  is_anonymous,
  has_identifiable_faces,
  face_consent_confirmed,
  is_demo,
  created_at
from public.memories
where status = 'approved';
