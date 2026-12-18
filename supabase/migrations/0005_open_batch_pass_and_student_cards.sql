-- ============================================================================
-- Once Upon Our Batch — BIST Bhopal
-- Migration 0005: Open Student Batch Pass, Visitor Poll Tokens & Student Cards
-- ============================================================================

-- 1. Allow student submissions without forcing Supabase auth sign-in
alter table public.submissions
  alter column submitted_by drop not null;

alter table public.submissions
  drop constraint if exists submissions_submission_type_check;

alter table public.submissions
  add constraint submissions_submission_type_check
  check (submission_type in ('memory', 'audio', 'achievement', 'then_vs_now', 'student_card'));

alter table public.submissions
  add column if not exists batch_label text,
  add column if not exists student_year text,
  add column if not exists student_branch text,
  add column if not exists visitor_token_hash text;

-- 2. Store batch/year/branch context on approved memories for personalized views
alter table public.memories
  add column if not exists batch_label text,
  add column if not exists student_year text,
  add column if not exists student_branch text;

-- 3. Allow poll_eligibility to track either user_id OR hashed visitor cookie token
alter table public.poll_eligibility
  alter column user_id drop not null;

alter table public.poll_eligibility
  add column if not exists visitor_token_hash text;

create unique index if not exists idx_poll_elig_visitor_sem
  on public.poll_eligibility(cohort_id, semester_number, visitor_token_hash)
  where visitor_token_hash is not null;

-- 4. Student Cards ("About Me" profiles submitted by batchmates, moderated before public)
create table if not exists public.student_cards (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid references public.cohorts(id) on delete cascade,
  submission_id uuid unique references public.submissions(id) on delete set null,
  full_name text not null,
  nickname text,
  batch_label text not null,
  student_year text not null,
  semester_number smallint check (semester_number between 1 and 8),
  branch text not null,
  roll_number text,
  about_me text not null,
  favourite_spot text,
  one_line_for_batch text,
  photo_url text,
  status text not null default 'approved' check (status in ('approved', 'removed')),
  created_at timestamptz not null default now()
);

alter table public.student_cards enable row level security;

create policy "student_cards_public_read" on public.student_cards
  for select using (status = 'approved' or public.is_admin_or_mod());

create policy "student_cards_mod_write" on public.student_cards
  for all using (public.is_admin_or_mod()) with check (public.is_admin_or_mod());

-- 5. Allow reports from any visitor (rate-limited / checked by server API)
drop policy if exists "reports_insert_auth" on public.reports;
create policy "reports_insert_any" on public.reports for insert with check (true);
