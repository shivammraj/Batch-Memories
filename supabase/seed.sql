-- ============================================================================
-- Once Upon Our Batch — BIST Bhopal
-- Seed Data: Institution, 8 Editable Chapters, Campus Hotspots, Poll Options
-- Note: Zero fabricated memories or fake student photos are seeded.
-- ============================================================================

do $$
declare
  v_cohort_id uuid;
begin
  insert into public.cohorts (slug, name, college_name, campus_address, department, start_year, end_year, is_active)
  values (
    'bist-bhopal-batch',
    'BIST Bhopal Engineering Batch',
    'Bansal Institute of Science & Technology (BIST), Bhopal',
    'Kokta Bypass Rd, Anandnagar, Bhopal, Madhya Pradesh 462028',
    'Engineering',
    2022,
    2026,
    true
  )
  on conflict (slug) do update set
    name = excluded.name,
    campus_address = excluded.campus_address
  returning id into v_cohort_id;

  -- Default Admin Settings (Time Capsule locked 180 days forward by default; editable in Admin)
  insert into public.admin_settings (cohort_id, time_capsule_unlock_at)
  values (v_cohort_id, now() + interval '180 days')
  on conflict (cohort_id) do nothing;

  -- 8 Editable Chapters (muted film-stock tints)
  insert into public.semesters (cohort_id, semester_number, code, title, subtitle, summary, academic_period, theme_accent)
  values
    (v_cohort_id, 1, 'SEM I', 'The First Spark', 'Orientation mornings, unfamiliar corridors, and the first shared benches.', 'First steps through the Kokta campus gate, new timetables, introductory lectures, and meeting people who started as strangers.', 'Year 1 • Odd Semester', '#C8A27A'),
    (v_cohort_id, 2, 'SEM II', 'The Familiar Kingdom', 'Finding our spots, regular canteen tables, and learning the rhythm of BIST.', 'The corridors started feeling familiar, friend groups formed naturally, and between practical files and lunch breaks, routines turned into traditions.', 'Year 1 • Even Semester', '#9DB08C'),
    (v_cohort_id, 3, 'SEM III', 'The Realm of Challenges', 'Core subjects arrive, lab sessions intensify, and attendance math begins.', 'Departmental labs, heavier syllabi, new professors, and late submissions — where surviving the semester became a team effort.', 'Year 2 • Odd Semester', '#8FA7B5'),
    (v_cohort_id, 4, 'SEM IV', 'The Midway Chronicles', 'Halfway through the degree, balancing tired mornings with unexpected laughter.', 'At the midpoint of four years, shared notes, afternoon chai breaks, and post-exam relief held everything together.', 'Year 2 • Even Semester', '#C98F7A'),
    (v_cohort_id, 5, 'SEM V', 'The Builders'' Kingdom', 'Minor projects, hackathons, workshops, and building things that actually ran.', 'Ideas moved from rough notebook sketches into real prototypes, team demos, competitions, and late-evening debugging sessions.', 'Year 3 • Odd Semester', '#B2A07A'),
    (v_cohort_id, 6, 'SEM VI', 'The Chaos Chronicles', 'Simultaneous deadlines, internship prep, aptitude tests, and endless forms.', 'Training sessions, mock interviews, viva queues, and overlapping deadlines made every week unpredictable — and unforgettable.', 'Year 3 • Even Semester', '#7E9A93'),
    (v_cohort_id, 7, 'SEM VII', 'The Final Quest', 'Major projects, placement drives, and realizing how fast three years passed.', 'Formal attire in the placement block, major project reviews, and quieter walks across the campus with a growing sense of nostalgia.', 'Year 4 • Odd Semester', '#A98FA0'),
    (v_cohort_id, 8, 'SEM VIII', 'The Last Chapter', 'Final vivas, signatures on shirts, last photographs, and stepping out together.', 'The last roll calls, final project submissions, farewell conversations, and preserving everything we never want to forget.', 'Year 4 • Even Semester', '#D1B36B')
  on conflict (cohort_id, semester_number) do update set
    theme_accent = excluded.theme_accent;

  -- Campus Location Hotspots (aligned with Google Maps 23.2677368, 77.508999; candidate until site-plan verified)
  insert into public.campus_locations (cohort_id, slug, name, category, building_label, description, model_node_name, position_x, position_y, position_z, camera_x, camera_y, camera_z, verification_status)
  values
    (v_cohort_id, 'main-gate-raisen-road', 'Campus Approach & Bus Bay (Kokta Bypass)', 'outdoor', 'East Approach • NH 46 Side', 'Morning arrivals, yellow college buses parked along the east apron, and evening walks out toward Kokta Bypass Rd.', 'LOC_main-gate-raisen-road', 16, 1.5, 8, 26, 7, 18, 'candidate'),
    (v_cohort_id, 'admin-academic-block', 'Main Quadrangle & Academic Block', 'admin', 'Southern Courtyard Building', 'The main hollow-courtyard academic building centered on the campus pin — notice boards, arched colonnade, and staircases.', 'LOC_admin-academic-block', -2, 3.6, 10, 12, 11, 24, 'candidate'),
    (v_cohort_id, 'lecture-halls', 'Lecture Classrooms & Backbenches', 'academic', 'Quadrangle West Wing', 'Chalkboards, ceiling fans, last-row whispers, shared notebooks, and roll calls we still remember by number.', 'LOC_lecture-halls', -9, 3.2, 10, -20, 9, 19, 'candidate'),
    (v_cohort_id, 'computer-labs', 'Computer & Practical Laboratories', 'lab', 'Middle Courtyard Block', 'Practical files, external vivas, terminal debugging, and waiting outside the lab door before roll call.', 'LOC_computer-labs', 2, 3.0, -7, 15, 8, -1, 'candidate'),
    (v_cohort_id, 'campus-canteen', 'Campus Canteen & Tea Corner', 'canteen', 'Student Commons', 'Lunch breaks, samosas, chai between lectures, bunking plans, and conversations that lasted past the bell.', 'LOC_campus-canteen', 11, 1.8, -3, 21, 6.5, 4, 'candidate'),
    (v_cohort_id, 'central-library', 'Central Library & Reading Room', 'common', 'North Wing', 'Pre-exam cramming, question bank photocopies, silent tables, and quiet preparation days.', 'LOC_central-library', 4, 3.0, -21, 16, 9, -12, 'candidate'),
    (v_cohort_id, 'seminar-auditorium', 'Seminar Hall & Auditorium', 'common', 'Northern Complex', 'Freshers'' orientation, tech events, Bansalotsav cultural days, placement talks, and farewell gatherings.', 'LOC_seminar-auditorium', -6, 3.0, -21, -17, 9, -12, 'candidate'),
    (v_cohort_id, 'campus-ground-courtyard', 'Quadrangle Lawn & Open Grounds', 'outdoor', 'Inner Courtyard & North Lawn', 'Winter afternoon sun inside the central quadrangle, group photos after exams, and Bansalotsav gatherings.', 'LOC_campus-ground-courtyard', -2, 1.0, 10, 5, 9, 18, 'candidate'),
    (v_cohort_id, 'inspire-miniature', 'Civil Dept / INSPIRE Campus Miniature', 'academic', 'Civil Engineering Wing', 'Candidate location: the INSPIRE campus miniature created by Civil Engineering students (awaiting verification & reference scan).', 'LOC_inspire-miniature', -8, 2.4, -7, -18, 7, -1, 'candidate')
  on conflict (cohort_id, slug) do update set
    name = excluded.name,
    building_label = excluded.building_label,
    description = excluded.description,
    model_node_name = excluded.model_node_name,
    position_x = excluded.position_x,
    position_y = excluded.position_y,
    position_z = excluded.position_z,
    camera_x = excluded.camera_x,
    camera_y = excluded.camera_y,
    camera_z = excluded.camera_z;

  -- Semester Vibe Machine Poll Options
  insert into public.poll_options (cohort_id, option_key, label, description, sort_order)
  values
    (v_cohort_id, 'curious', 'Curious', 'Still figuring out how everything worked.', 1),
    (v_cohort_id, 'confused', 'Confused', 'Syllabus, timetables, or pointers made no sense yet.', 2),
    (v_cohort_id, 'chaotic', 'Chaotic', 'Deadlines, last-minute submissions, pure unpredictability.', 3),
    (v_cohort_id, 'competitive', 'Competitive', 'Hackathons, coding rounds, exams, and pushing limits.', 4),
    (v_cohort_id, 'creative', 'Creative', 'Building projects, fests, sketches, and new ideas.', 5),
    (v_cohort_id, 'exhausted', 'Exhausted', 'Surviving 9 AM classes after late-night study or files.', 6),
    (v_cohort_id, 'unstoppable', 'Unstoppable', 'When the whole batch pulled together and made it happen.', 7)
  on conflict (cohort_id, option_key) do nothing;
end $$;
