import {
  AchievementCategory,
  CampusHotspot,
  MemoryCategory,
  MemoryRecord,
  SemesterChapter,
  VibeOptionKey,
} from "@/types/domain";

export const BIST_INSTITUTION = {
  websiteName: "Batch Memories: Our Happily Ever After",
  shortWebsiteName: "Batch Memories",
  tagline: "Four years. Eight semesters. Countless moments. One story that belongs to us.",
  collegeName: "Bansal Institute of Science & Technology (BIST)",
  shortName: "BIST Bhopal",
  defaultCohortBadge: "BIST • B.Tech CSE • 2025–2029",
  currentActiveSemester: 3,
  establishedYear: 2000,
  annualFestName: "Bansalotsav",
  campusAddress: "Kokta Bypass Rd, Anandnagar, Bhopal, Madhya Pradesh 462028",
  googleMapsUrl:
    "https://www.google.com/maps/place/Bansal+Institute+of+Research+Technology+%26+Science,+Bhopal/@23.2677368,77.508999,17z",
  officialPhotoGalleryUrl: "https://bistbpl.in/photo-gallery",
  alumniPortalUrl: "https://bistalumni.in",
  coordinates: {
    lat: 23.2677368,
    lng: 77.508999,
    plusCode: "7G95+3H Bhopal, Madhya Pradesh",
  },
  defaultCohortSlug: "bist-bhopal-batch",
  defaultCohortName: "BIST Bhopal — Four-Year Engineering Batch",
  defaultBatchYears: "Four Years • Eight Semesters",
  rewindOpeningLine: "Remember the first day?",
  rewindClosingLine1:
    "We entered as strangers. We learned as classmates. We grew as friends. And now, we leave with a thousand stories.",
  rewindClosingLine2: "Different futures. Different destinations. But forever, one batch.",
  momentsNobodyCapturedPrompt:
    "What is one small moment you will remember forever, even though nobody took a photograph?",
};

export const DEFAULT_CHAPTERS: SemesterChapter[] = [
  {
    id: "sem-1",
    cohort_id: "default",
    semester_number: 1,
    code: "SEM I",
    title: "The Beginning",
    subtitle: "Strangers at first, classmates by chance, friends by time.",
    summary:
      "First steps through the Kokta campus gate, new timetables, introductory lectures, and meeting people who started as strangers.",
    academic_period: "Year 1 • Odd Semester",
    theme_accent: "#C8A27A",
    hero_image_url: null,
    is_published: true,
  },
  {
    id: "sem-2",
    cohort_id: "default",
    semester_number: 2,
    code: "SEM II",
    title: "Finding Our Circle",
    subtitle: "Familiar faces, favourite places, and friendships becoming stronger.",
    summary:
      "The corridors started feeling familiar, friend groups formed naturally, and between practical files and lunch breaks, routines turned into traditions.",
    academic_period: "Year 1 • Even Semester",
    theme_accent: "#9DB08C",
    hero_image_url: null,
    is_published: true,
  },
  {
    id: "sem-3",
    cohort_id: "default",
    semester_number: 3,
    code: "SEM III",
    title: "The Chapter We Are Living",
    subtitle: "More responsibilities, more chaos, and memories in the making.",
    summary:
      "Departmental labs, heavier syllabi, new professors, and late submissions — where surviving the semester became a team effort.",
    academic_period: "Year 2 • Odd Semester",
    theme_accent: "#B5412F",
    hero_image_url: null,
    is_published: true,
  },
  {
    id: "sem-4",
    cohort_id: "default",
    semester_number: 4,
    code: "SEM IV",
    title: "Building Together",
    subtitle: "New ideas, bigger dreams, and stronger friendships.",
    summary:
      "Waiting to be written as our batch steps into Semester 4.",
    academic_period: "Year 2 • Even Semester",
    theme_accent: "#C98F7A",
    hero_image_url: null,
    is_published: false,
  },
  {
    id: "sem-5",
    cohort_id: "default",
    semester_number: 5,
    code: "SEM V",
    title: "Growing Up",
    subtitle: "Somewhere between dreams and responsibilities.",
    summary:
      "Waiting to be written as our batch steps into Year 3.",
    academic_period: "Year 3 • Odd Semester",
    theme_accent: "#B2A07A",
    hero_image_url: null,
    is_published: false,
  },
  {
    id: "sem-6",
    cohort_id: "default",
    semester_number: 6,
    code: "SEM VI",
    title: "The Real Challenge",
    subtitle: "Dreams getting closer, responsibilities getting bigger.",
    summary:
      "Waiting to be written as our batch steps into Semester 6.",
    academic_period: "Year 3 • Even Semester",
    theme_accent: "#7E9A93",
    hero_image_url: null,
    is_published: false,
  },
  {
    id: "sem-7",
    cohort_id: "default",
    semester_number: 7,
    code: "SEM VII",
    title: "Almost There",
    subtitle: "The final chapters are approaching.",
    summary:
      "Waiting to be written as our batch steps into Year 4.",
    academic_period: "Year 4 • Odd Semester",
    theme_accent: "#A98FA0",
    hero_image_url: null,
    is_published: false,
  },
  {
    id: "sem-8",
    cohort_id: "default",
    semester_number: 8,
    code: "SEM VIII",
    title: "Our Happily Ever After",
    subtitle: "The last semester, but never the last chapter.",
    summary:
      "The final chapter of our four-year story at BIST Bhopal.",
    academic_period: "Year 4 • Even Semester",
    theme_accent: "#D1B36B",
    hero_image_url: null,
    is_published: false,
  },
];

/**
 * Architectural campus hotspot slots for BIST Bhopal.
 * Coordinates map to the campus 3D scene and await binding to exact mesh/node names
 * once the supplied BIST GLB/glTF model is placed in public/models/bist-campus.glb
 * or uploaded via the admin dashboard.
 */
export const DEFAULT_CAMPUS_HOTSPOTS: CampusHotspot[] = [
  {
    id: "loc-main-gate",
    cohort_id: "default",
    slug: "main-gate-raisen-road",
    name: "Campus Approach & Bus Bay (Kokta Bypass)",
    category: "outdoor",
    building_label: "East Approach • NH 46 Side",
    description:
      "Morning arrivals, yellow college buses parked along the east apron, and evening walks out toward Kokta Bypass Rd.",
    model_node_name: "LOC_main-gate-raisen-road",
    position_x: 16,
    position_y: 1.5,
    position_z: 8,
    camera_x: 26,
    camera_y: 7,
    camera_z: 18,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-admin-block",
    cohort_id: "default",
    slug: "admin-academic-block",
    name: "Main Quadrangle & Academic Block",
    category: "admin",
    building_label: "Southern Courtyard Building",
    description:
      "The main hollow-courtyard academic building centered on the campus pin — notice boards, arched colonnade, and staircases.",
    model_node_name: "LOC_admin-academic-block",
    position_x: -2,
    position_y: 3.6,
    position_z: 10,
    camera_x: 12,
    camera_y: 11,
    camera_z: 24,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-classrooms",
    cohort_id: "default",
    slug: "lecture-halls",
    name: "Lecture Classrooms & Backbenches",
    category: "academic",
    building_label: "Quadrangle West Wing",
    description:
      "Chalkboards, ceiling fans, last-row whispers, shared notebooks, and roll calls we still remember by number.",
    model_node_name: "LOC_lecture-halls",
    position_x: -9,
    position_y: 3.2,
    position_z: 10,
    camera_x: -20,
    camera_y: 9,
    camera_z: 19,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-computer-labs",
    cohort_id: "default",
    slug: "computer-labs",
    name: "Computer & Practical Laboratories",
    category: "lab",
    building_label: "Middle Courtyard Block",
    description:
      "Practical files, external vivas, terminal debugging, and waiting outside the lab door before roll call.",
    model_node_name: "LOC_computer-labs",
    position_x: 2,
    position_y: 3.0,
    position_z: -7,
    camera_x: 15,
    camera_y: 8,
    camera_z: -1,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-canteen",
    cohort_id: "default",
    slug: "campus-canteen",
    name: "Campus Canteen & Tea Corner",
    category: "canteen",
    building_label: "Student Commons",
    description:
      "Lunch breaks, samosas, chai between lectures, bunking plans, and conversations that lasted past the bell.",
    model_node_name: "LOC_campus-canteen",
    position_x: 11,
    position_y: 1.8,
    position_z: -3,
    camera_x: 21,
    camera_y: 6.5,
    camera_z: 4,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-library",
    cohort_id: "default",
    slug: "central-library",
    name: "Central Library & Reading Room",
    category: "common",
    building_label: "North Wing",
    description:
      "Pre-exam cramming, question bank photocopies, silent tables, and quiet preparation days.",
    model_node_name: "LOC_central-library",
    position_x: 4,
    position_y: 3.0,
    position_z: -21,
    camera_x: 16,
    camera_y: 9,
    camera_z: -12,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-auditorium",
    cohort_id: "default",
    slug: "seminar-auditorium",
    name: "Seminar Hall & Auditorium",
    category: "common",
    building_label: "Northern Complex",
    description:
      "Freshers' orientation, tech events, Bansalotsav cultural days, placement talks, and farewell gatherings.",
    model_node_name: "LOC_seminar-auditorium",
    position_x: -6,
    position_y: 3.0,
    position_z: -21,
    camera_x: -17,
    camera_y: 9,
    camera_z: -12,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-courtyard",
    cohort_id: "default",
    slug: "campus-ground-courtyard",
    name: "Quadrangle Lawn & Open Grounds",
    category: "outdoor",
    building_label: "Inner Courtyard & North Lawn",
    description:
      "Winter afternoon sun inside the central quadrangle, group photos after exams, and Bansalotsav gatherings.",
    model_node_name: "LOC_campus-ground-courtyard",
    position_x: -2,
    position_y: 1.0,
    position_z: 10,
    camera_x: 5,
    camera_y: 9,
    camera_z: 18,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
  {
    id: "loc-inspire-miniature",
    cohort_id: "default",
    slug: "inspire-miniature",
    name: "Civil Dept / INSPIRE Campus Miniature",
    category: "academic",
    building_label: "Civil Engineering Wing",
    description:
      "Candidate location: the INSPIRE campus miniature created by Civil Engineering students (awaiting verification & reference scan).",
    model_node_name: "LOC_inspire-miniature",
    position_x: -8,
    position_y: 2.4,
    position_z: -7,
    camera_x: -18,
    camera_y: 7,
    camera_z: -1,
    reference_photo_url: null,
    is_verified: false,
    verification_status: "candidate",
  },
];

export const MEMORY_CATEGORY_META: Record<
  MemoryCategory,
  { label: string; shortLabel: string; description: string; guideline?: string }
> = {
  general: {
    label: "General Campus Memory",
    shortLabel: "General",
    description: "Photographs, notes, and everyday moments across the semester.",
  },
  "canteen-chronicles": {
    label: "Canteen Chronicles",
    shortLabel: "Canteen",
    description: "Lunch-break stories, chai conversations, and regular canteen tables.",
  },
  "backbench-chronicles": {
    label: "Backbench Chronicles",
    shortLabel: "Backbench",
    description: "Classroom jokes, whispering, harmless teasing, and back-row stories.",
  },
  "attendance-diaries": {
    label: "The Attendance Diaries",
    shortLabel: "Attendance",
    description: "Playful stories about attendance percentages, lectures, and bunking plans.",
  },
  "faculty-memories": {
    label: "Faculty Memories",
    shortLabel: "Faculty",
    description: "Iconic teaching lines, classroom moments, gratitude, and lessons learned.",
    guideline:
      "Keep faculty memories respectful. Targeted harassment or humiliating personal content is not permitted.",
  },
  "practical-viva": {
    label: "Practical & Viva Diaries",
    shortLabel: "Practical & Viva",
    description: "Laboratories, practical files, assignments, examinations, and project demos.",
  },
  "friend-groups": {
    label: "Friend Groups",
    shortLabel: "Friend Groups",
    description: "Group photographs and shared stories submitted with everyone's consent.",
  },
  "vacation-chronicles": {
    label: "Vacation Chronicles",
    shortLabel: "Vacations",
    description: "Stories from semester breaks, holidays, trips, and returning to campus.",
  },
  "unwritten-timetable": {
    label: "The Unwritten Timetable",
    shortLabel: "Unwritten Timetable",
    description: "What really happened outside scheduled lectures across the day.",
  },
  "moments-nobody-captured": {
    label: "The Moments Nobody Captured",
    shortLabel: "Uncaptured Moments",
    description: "Anonymous handwritten notes of small moments nobody photographed.",
  },
  "seniors-alumni": {
    label: "Seniors, Alumni & Handover",
    shortLabel: "Seniors & Alumni",
    description: "Advice from seniors, Alumni Meet memories, club handovers, and senior-junior bonds.",
  },
  "then-vs-now": {
    label: "Then vs Now",
    shortLabel: "Then vs Now",
    description: "Real before-and-after photographs of the same campus spot across semesters.",
  },
  "inside-jokes": {
    label: "The Inside Jokes Archive",
    shortLabel: "Inside Jokes",
    description: "Batch-specific jokes, nicknames, repeated incidents, and phrases only we understand.",
  },
  "batch-soundtrack": {
    label: "Our Batch Soundtrack",
    shortLabel: "Batch Soundtrack",
    description: "Songs, artists, and playlists tied to BIST memories (never auto-played).",
  },
};

/**
 * Verified recurring BIST Bhopal campus events observed on https://bistbpl.in/photo-gallery
 * (titles/years only — real student photos and stories come from consented batch submissions).
 */
export const BIST_OFFICIAL_EVENTS: Array<{
  id: string;
  title: string;
  yearsObserved: string;
  semesters: number[];
  category: string;
  summary: string;
}> = [
  {
    id: "evt-deeksharambh",
    title: "Deeksharambh — 1st Year Orientation",
    yearsObserved: "2023 – 2026",
    semesters: [1],
    category: "Orientation",
    summary: "First-year induction sessions welcoming incoming engineering batches into BIST.",
  },
  {
    id: "evt-zest",
    title: "Zest — Freshers' Party",
    yearsObserved: "2024 (Zest 1.0 / 2k24)",
    semesters: [1],
    category: "Cultural",
    summary: "Senior-hosted freshers' welcome evening, stage performances, and first batch introductions.",
  },
  {
    id: "evt-investiture",
    title: "Investiture Ceremony — BIST Clubs",
    yearsObserved: "2023 – 2026",
    semesters: [2, 3, 5],
    category: "Clubs & Leadership",
    summary: "Badge handover and club leadership induction across student technical and cultural clubs.",
  },
  {
    id: "evt-bansalotsav",
    title: "Bansalotsav & Bansal Bonanza",
    yearsObserved: "Annual (incl. 2022 – 2024)",
    semesters: [2, 4, 6],
    category: "Annual Fest",
    summary: "Bansal Group's multi-day flagship fest featuring 40+ technical, sports, and cultural events.",
  },
  {
    id: "evt-garba-hindi",
    title: "Garba Mahotsav & Hindi Diwas Celebration",
    yearsObserved: "2025 – 2026",
    semesters: [1, 3, 5, 7],
    category: "Campus Culture",
    summary: "Odd-semester cultural evenings in the courtyard and Hindi Diwas student programmes.",
  },
  {
    id: "evt-science-hack-ieee",
    title: "BGI Hackathon, National Science Day & IEEE (ICETICS)",
    yearsObserved: "2026",
    semesters: [4, 5, 6],
    category: "Technical",
    summary: "Campus hackathons, National Science Day exhibitions, and IEEE technical conference sessions.",
  },
  {
    id: "evt-teachers-felicitation",
    title: "Teachers' Felicitation Ceremony",
    yearsObserved: "2025",
    semesters: [5, 7],
    category: "Faculty & Gratitude",
    summary: "Celebrating faculty milestones, research awards, and long-standing mentorship at BIST.",
  },
  {
    id: "evt-placement-day",
    title: "Placement Day & BIST Timelapse",
    yearsObserved: "2022 – 2026",
    semesters: [7, 8],
    category: "Milestones",
    summary: "Final-year placement celebrations and annual campus timelapse highlights.",
  },
  {
    id: "evt-alumni-meet",
    title: "BIST Alumni Meet (BISTAA / BGI Alumento)",
    yearsObserved: "2023 – 2025",
    semesters: [6, 7, 8],
    category: "Seniors & Alumni",
    summary: "Graduated seniors returning to BIST to reconnect with juniors, faculty, and old corridors.",
  },
];

export const VIBE_OPTIONS: Array<{
  key: VibeOptionKey;
  label: string;
  description: string;
}> = [
  { key: "curious", label: "Curious", description: "Still figuring out how everything worked." },
  { key: "confused", label: "Confused", description: "Syllabus, timetables, or pointers made no sense yet." },
  { key: "chaotic", label: "Chaotic", description: "Deadlines, last-minute submissions, pure unpredictability." },
  { key: "competitive", label: "Competitive", description: "Hackathons, coding rounds, exams, and pushing limits." },
  { key: "creative", label: "Creative", description: "Building projects, fests, sketches, and new ideas." },
  { key: "exhausted", label: "Exhausted", description: "Surviving 9 AM classes after late-night study or files." },
  { key: "unstoppable", label: "Unstoppable", description: "When the whole batch pulled together and made it happen." },
];

export const ACHIEVEMENT_CATEGORIES: Record<AchievementCategory, string> = {
  hackathon: "Hackathons",
  "technical-competition": "Technical Competitions",
  project: "Projects",
  internship: "Internships",
  certification: "Certifications",
  cultural: "Cultural Activities",
  "team-achievement": "Team Achievements",
  "personal-milestone": "Personal Milestones",
};

export const BIST_BRANCHES = [
  "Computer Science & Engineering (CSE)",
  "CSE (AI & ML)",
  "Information Technology (IT)",
  "Electronics & Communication (ECE)",
  "Electrical & Electronics (EX)",
  "Mechanical Engineering (ME)",
  "Civil Engineering (CE)",
  "MCA",
  "MBA",
  "BBA",
] as const;

export const BATCH_YEAR_OPTIONS = [
  "2022–2026",
  "2023–2027",
  "2024–2028",
  "2025–2029",
  "2021–2025",
  "Senior / Alumni",
] as const;

export const STUDENT_YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Senior / Alumni",
] as const;


export const LOCATION_POETIC_TITLES: Record<string, string> = {
  canteen: "Every Table Has a Story",
  lab: "Where Errors Became Experiences",
  academic: "Four Walls, A Thousand Stories",
  common: "Between Two Lectures",
  outdoor: "Where We Came Together",
  admin: "Quiet Places, Loud Memories",
};

export function getLocationPoeticTitle(slug: string, category: string): string {
  const s = slug.toLowerCase();
  if (s.includes("canteen")) return "Every Table Has a Story";
  if (s.includes("lab") || s.includes("cse")) return "Where Errors Became Experiences";
  if (s.includes("library")) return "Quiet Places, Loud Memories";
  if (s.includes("corridor")) return "Between Two Lectures";
  if (s.includes("classroom") || s.includes("block")) return "Four Walls, A Thousand Stories";
  if (s.includes("ground") || s.includes("lawn") || s.includes("quadrangle")) {
    return "Where We Came Together";
  }
  return LOCATION_POETIC_TITLES[category] ?? "Someone Saved a Moment Here";
}

export const DISCOVERY_WHISPERS = [
  "Someone saved a moment here.",
  "Remember this place?",
  "Your friends left something here.",
];

export const SEMESTER_CURATED_PROMPTS: Record<
  number,
  Array<{ group: string; category: MemoryCategory; prompts: string[] }>
> = {
  1: [
    {
      group: "First Day at College",
      category: "general",
      prompts: [
        "What was your first impression of BIST?",
        "Were you nervous or excited?",
        "Who was the first person you spoke to?",
        "Do you remember your first classroom?",
      ],
    },
    {
      group: "First Friendships",
      category: "friend-groups",
      prompts: [
        "Who was your first college friend?",
        "Who introduced themselves first?",
        "Which group started sitting together?",
        "Who seemed serious but turned out to be funny?",
      ],
    },
    {
      group: "Classroom & Laboratory",
      category: "backbench-chronicles",
      prompts: [
        "First lecture & attendance confusion",
        "First computer laboratory experience & compilation error",
        "First practical submission",
      ],
    },
    {
      group: "Canteen & Orientation",
      category: "canteen-chronicles",
      prompts: [
        "First canteen visit & group lunch",
        "Who always asked for an extra bite?",
        "First college event & group photograph",
      ],
    },
  ],
  2: [
    {
      group: "Friend Groups",
      category: "friend-groups",
      prompts: [
        "When did your group officially become a group?",
        "Who became everyone's problem solver?",
        "Who was always late?",
        "Who made everyone laugh?",
      ],
    },
    {
      group: "Classroom & Practicals",
      category: "practical-viva",
      prompts: [
        "Funniest lecture moment or teacher interaction",
        "Last-minute attendance calculations",
        "File submission pressure & unexpected viva questions",
        "Group study & exam preparation stories",
      ],
    },
    {
      group: "Canteen & Everyday Life",
      category: "canteen-chronicles",
      prompts: [
        "Favourite sitting place & lunch conversations",
        "The person who never brought money",
        "Random corridor conversations & inside jokes",
      ],
    },
  ],
  3: [
    {
      group: "C++, DSA & OOP",
      category: "practical-viva",
      prompts: [
        "The first difficult programming problem",
        "Who helped you debug your code?",
        "Pointer confusion & linked-list struggles",
        "The funniest compiler error",
      ],
    },
    {
      group: "Labs, Viva & Classroom",
      category: "backbench-chronicles",
      prompts: [
        "Last-minute file completion & unexpected viva questions",
        "Funny teacher dialogues submitted by students",
        "Attendance discussions & backbench conversations",
      ],
    },
    {
      group: "Projects, Hackathons & Friends",
      category: "friend-groups",
      prompts: [
        "First group project & late-night debugging",
        "Canteen conversations & random campus walks",
        "Small incidents worth remembering right now",
      ],
    },
  ],
  4: [
    {
      group: "Building Together",
      category: "general",
      prompts: [
        "What was your favourite project?",
        "Who became your coding partner?",
        "Which technical skill did you learn?",
        "Which event brought everyone together?",
        "What was your funniest group project incident?",
      ],
    },
  ],
  5: [
    {
      group: "Growing Up",
      category: "general",
      prompts: [
        "What changed about your daily college routine?",
        "Who started exploring internships?",
        "Which new friendship surprised you?",
        "What was your most memorable competition?",
        "What was the most spontaneous batch plan?",
      ],
    },
  ],
  6: [
    {
      group: "The Real Challenge",
      category: "general",
      prompts: [
        "What was your biggest academic challenge?",
        "Who helped you during a difficult period?",
        "What was your first internship experience?",
        "Which achievement made your friends proud?",
        "What advice would you give your younger self?",
      ],
    },
  ],
  7: [
    {
      group: "Almost There",
      category: "general",
      prompts: [
        "Which classroom moment do you wish could happen again?",
        "What was your favourite final-year project moment?",
        "Who made these years unforgettable?",
        "What do you fear missing after graduation?",
      ],
    },
  ],
  8: [
    {
      group: "Our Happily Ever After",
      category: "general",
      prompts: [
        "What was your final day at BIST like?",
        "Which photograph represents your entire college journey?",
        "What would you say to your first-semester self?",
        "Which teacher would you like to thank?",
        "Where do you imagine everyone in five years?",
      ],
    },
  ],
};

export const SEED_MEMORIES: MemoryRecord[] = [
  // Campus Approach & Bus Bay (Kokta Bypass)
  {
    id: "mem-01",
    cohort_id: "default",
    semester_id: "sem-1",
    semester_number: 1,
    location_id: "loc-main-gate",
    location_name: "Campus Approach & Bus Bay (Kokta Bypass)",
    category: "unwritten-timetable",
    title: "The 8:43 AM Bus Sprint",
    story:
      "Bus #12 arrived two minutes early right when half the hostel was still near Kokta Bypass. Never seen so many backpacks move that fast.",
    tags: ["Morning Rush", "Morning 8:45 AM"],
    event_date: "2024-09-12",
    display_author_name: "Anonymous_23",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2024-09-12T08:43:00.000Z",
    media: [],
  },
  {
    id: "mem-02",
    cohort_id: "default",
    semester_id: "sem-3",
    semester_number: 3,
    location_id: "loc-main-gate",
    location_name: "Campus Approach & Bus Bay (Kokta Bypass)",
    category: "general",
    title: "Last Exam Walk Out",
    story:
      "Walking down the east apron toward the highway right after the final paper ended. Everyone laughing about questions we definitely left blank.",
    tags: ["End Sem", "Golden Hour"],
    event_date: "2025-05-28",
    display_author_name: "K_Sharma",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-05-28T17:30:00.000Z",
    media: [],
  },

  // Campus Canteen & Tea Corner
  {
    id: "mem-03",
    cohort_id: "default",
    semester_id: "sem-2",
    semester_number: 2,
    location_id: "loc-canteen",
    location_name: "Campus Canteen & Tea Corner",
    category: "canteen-chronicles",
    title: "Rainy Day Samosa Truce",
    story:
      "Heavy rain trapped two entire sections under the tea stall shed. Somehow ten of us shared four samosas and solved the entire DSA assignment on a napkin.",
    tags: ["Canteen", "Monsoon Haze"],
    event_date: "2025-07-19",
    display_author_name: "ChaiLover_CS",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-07-19T13:15:00.000Z",
    media: [],
  },
  {
    id: "mem-04",
    cohort_id: "default",
    semester_id: "sem-3",
    semester_number: 3,
    location_id: "loc-canteen",
    location_name: "Campus Canteen & Tea Corner",
    category: "practical-viva",
    title: "Pre-Viva Cutting Chai",
    story:
      "Fueling up on cutting chai five minutes before the external examiner arrived. Hands were shaking more than the spoon.",
    tags: ["Viva", "Morning 8:45 AM"],
    event_date: "2025-11-04",
    display_author_name: "Backbench_CEO",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-11-04T08:45:00.000Z",
    media: [],
  },

  // Main Quadrangle & Academic Block
  {
    id: "mem-05",
    cohort_id: "default",
    semester_id: "sem-1",
    semester_number: 1,
    location_id: "loc-admin-block",
    location_name: "Main Quadrangle & Academic Block",
    category: "general",
    title: "Lost on Day One",
    story:
      "Spent 20 minutes circling the academic block looking for Room 204 before realizing we were standing in the wrong wing.",
    tags: ["Freshers", "Morning 8:45 AM"],
    event_date: "2024-08-22",
    display_author_name: "FirstYear_Vibe",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2024-08-22T09:10:00.000Z",
    media: [],
  },

  // Quadrangle Lawn & Open Grounds
  {
    id: "mem-06",
    cohort_id: "default",
    semester_id: "sem-2",
    semester_number: 2,
    location_id: "loc-courtyard",
    location_name: "Quadrangle Lawn & Open Grounds",
    category: "attendance-diaries",
    title: "Winter Sunlight & Attendance Math",
    story:
      "Skipping the last lecture to sit on the lawn and calculate exactly how many classes we could miss while staying at 75%.",
    tags: ["Bunk Diaries", "Golden Hour"],
    event_date: "2025-01-16",
    display_author_name: "NightOwl_14",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-01-16T15:40:00.000Z",
    media: [],
  },

  // Lecture Classrooms & Backbenches
  {
    id: "mem-07",
    cohort_id: "default",
    semester_id: "sem-3",
    semester_number: 3,
    location_id: "loc-classrooms",
    location_name: "Lecture Classrooms & Backbenches",
    category: "backbench-chronicles",
    title: "Silent Phone Chain",
    story:
      "Someone's phone went off at full volume during the strictest lecture of the semester. The entire last row froze like statues.",
    tags: ["Classroom", "Morning 8:45 AM"],
    event_date: "2025-09-03",
    display_author_name: "RowFour_Dev",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-09-03T10:20:00.000Z",
    media: [],
  },

  // Computer & Practical Laboratories
  {
    id: "mem-08",
    cohort_id: "default",
    semester_id: "sem-3",
    semester_number: 3,
    location_id: "loc-computer-labs",
    location_name: "Computer & Practical Laboratories",
    category: "practical-viva",
    title: "It Worked on My Machine",
    story:
      "My C++ code compiled cleanly 10 times before the lab check, then threw a missing semicolon error the exact second the professor looked over my shoulder.",
    tags: ["Lab Trauma", "Monsoon Haze"],
    event_date: "2025-10-15",
    display_author_name: "SegFault_Pro",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-10-15T14:00:00.000Z",
    media: [],
  },

  // Central Library & Reading Room
  {
    id: "mem-09",
    cohort_id: "default",
    semester_id: "sem-2",
    semester_number: 2,
    location_id: "loc-library",
    location_name: "Central Library & Reading Room",
    category: "general",
    title: "The One-Night Syllabus Miracle",
    story:
      "Found the last empty corner table near the window and somehow compressed three units of notes into four hours before closing.",
    tags: ["Study Grind", "Golden Hour"],
    event_date: "2025-05-11",
    display_author_name: "QuietStacker",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-05-11T17:15:00.000Z",
    media: [],
  },

  // Seminar Hall & Auditorium
  {
    id: "mem-10",
    cohort_id: "default",
    semester_id: "sem-1",
    semester_number: 1,
    location_id: "loc-auditorium",
    location_name: "Seminar Hall & Auditorium",
    category: "general",
    title: "Orientation Day Nap Squad",
    story:
      "Sat in the AC seminar hall for three hours straight. Half the batch came for the PPT; the other half came for the free samosa packet at the end.",
    tags: ["Events", "Morning 8:45 AM"],
    event_date: "2024-08-29",
    display_author_name: "HackathonCrew",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2024-08-29T11:00:00.000Z",
    media: [],
  },

  // Civil Dept / INSPIRE Campus Miniature
  {
    id: "mem-11",
    cohort_id: "default",
    semester_id: "sem-2",
    semester_number: 2,
    location_id: "loc-inspire-miniature",
    location_name: "Civil Dept / INSPIRE Campus Miniature",
    category: "unwritten-timetable",
    title: "The Shortcut Spot",
    story:
      "Every evening walk somehow ended near the Civil Dept miniature just to catch the breeze and take a quick break before heading back to the bus bay.",
    tags: ["Hidden Gem", "Golden Hour"],
    event_date: "2025-03-08",
    display_author_name: "CampusWanderer",
    is_anonymous: false,
    has_identifiable_faces: false,
    face_consent_confirmed: true,
    status: "approved",
    is_demo: true,
    created_at: "2025-03-08T17:45:00.000Z",
    media: [],
  },
];
