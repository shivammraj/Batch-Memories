-- ============================================================================
-- Once Upon Our Batch — BIST Bhopal
-- Migration 0004: Add Seniors & Alumni Memory Category
-- ============================================================================

alter table public.memories
  drop constraint if exists memories_category_check;

alter table public.memories
  add constraint memories_category_check check (category in (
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
    'seniors-alumni',
    'then-vs-now'
  ));
