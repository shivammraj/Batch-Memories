-- Migration 0006: Add current_active_semester to admin_settings (default Semester 3)
alter table public.admin_settings
  add column if not exists current_active_semester smallint not null default 3
  check (current_active_semester between 1 and 8);
