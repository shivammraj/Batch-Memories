import { connection } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  BIST_INSTITUTION,
  DEFAULT_CAMPUS_HOTSPOTS,
  DEFAULT_CHAPTERS,
  SEED_MEMORIES,
  VIBE_OPTIONS,
} from "@/lib/bist-defaults";
import {
  AchievementRecord,
  AdminSettings,
  AudioMemoryRecord,
  CampusHotspot,
  Cohort,
  MemoryCategory,
  MemoryRecord,
  PollOptionAggregate,
  SemesterChapter,
  StudentCardRecord,
  TimeCapsuleLetterPublic,
} from "@/types/domain";
import fs from "fs";
import path from "path";

export function checkLocalCampusAssets(): {
  hasLocalGlb: boolean;
  localGlbPath: string | null;
  hasLocalHeroPhoto: boolean;
  localHeroPhotoPath: string | null;
} {
  const publicDir = path.join(process.cwd(), "public");
  const glbCandidates = ["models/bist-campus.glb", "models/bist-campus.gltf"];
  const photoCandidates = [
    "images/campus/bist-main.jpg",
    "images/campus/bist-main.jpeg",
    "images/campus/bist-main.png",
    "images/campus/bist-main.webp",
  ];

  const foundGlb = glbCandidates.find((rel) =>
    fs.existsSync(path.join(publicDir, rel))
  );
  const foundPhoto = photoCandidates.find((rel) =>
    fs.existsSync(path.join(publicDir, rel))
  );

  return {
    hasLocalGlb: Boolean(foundGlb),
    localGlbPath: foundGlb ? `/${foundGlb}` : null,
    hasLocalHeroPhoto: Boolean(foundPhoto),
    localHeroPhotoPath: foundPhoto ? `/${foundPhoto}` : null,
  };
}

export async function getActiveCohort(): Promise<Cohort> {
  const fallback: Cohort = {
    id: "default",
    slug: BIST_INSTITUTION.defaultCohortSlug,
    name: BIST_INSTITUTION.defaultCohortName,
    college_name: BIST_INSTITUTION.collegeName,
    campus_address: BIST_INSTITUTION.campusAddress,
    department: "Engineering",
    start_year: 2022,
    end_year: 2026,
    is_active: true,
  };

  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallback;

  const { data } = await supabase
    .from("cohorts")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return (data as Cohort | null) ?? fallback;
}

export async function getAdminSettings(): Promise<AdminSettings> {
  await connection();
  const fallback: AdminSettings = {
    id: "default",
    cohort_id: "default",
    time_capsule_unlock_at: "2027-06-01T00:00:00.000Z",
    campus_glb_url: process.env.NEXT_PUBLIC_CAMPUS_GLB_URL?.trim() || null,
    campus_fallback_image_url: null,
    rewind_opening_line: BIST_INSTITUTION.rewindOpeningLine,
    rewind_closing_line_1: BIST_INSTITUTION.rewindClosingLine1,
    rewind_closing_line_2: BIST_INSTITUTION.rewindClosingLine2,
    submissions_open: true,
    current_active_semester: BIST_INSTITUTION.currentActiveSemester,
    updated_at: "2026-01-01T00:00:00.000Z",
  };

  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallback;

  const { data } = await supabase
    .from("admin_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (!data) return fallback;
  return {
    ...(data as AdminSettings),
    campus_glb_url:
      (data as AdminSettings).campus_glb_url ||
      process.env.NEXT_PUBLIC_CAMPUS_GLB_URL?.trim() ||
      null,
  };
}

export async function getChapters(): Promise<SemesterChapter[]> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_CHAPTERS;

  const { data, error } = await supabase
    .from("semesters")
    .select("*")
    .eq("is_published", true)
    .order("semester_number", { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_CHAPTERS;
  }

  return data as SemesterChapter[];
}

export async function getChapterByNumber(
  semesterNumber: number
): Promise<SemesterChapter | null> {
  const chapters = await getChapters();
  return chapters.find((c) => c.semester_number === semesterNumber) ?? null;
}

export async function getCampusHotspots(): Promise<CampusHotspot[]> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_CAMPUS_HOTSPOTS;

  const { data, error } = await supabase
    .from("campus_locations")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_CAMPUS_HOTSPOTS;
  }

  return data as CampusHotspot[];
}

function getFilteredSeedMemories(options?: {
  semesterNumber?: number;
  category?: MemoryCategory | "all";
  locationId?: string;
  limit?: number;
}): MemoryRecord[] {
  let items = [...SEED_MEMORIES].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );

  if (options?.semesterNumber) {
    items = items.filter((m) => m.semester_number === options.semesterNumber);
  }
  if (options?.category && options.category !== "all") {
    items = items.filter((m) => m.category === options.category);
  }
  if (options?.locationId) {
    items = items.filter((m) => m.location_id === options.locationId);
  }
  if (options?.limit) {
    items = items.slice(0, options.limit);
  }

  return items;
}

export async function getApprovedMemories(options?: {
  semesterNumber?: number;
  category?: MemoryCategory | "all";
  locationId?: string;
  limit?: number;
}): Promise<MemoryRecord[]> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return getFilteredSeedMemories(options);

  let query = supabase
    .from("memories")
    .select(
      `
      id, cohort_id, semester_id, semester_number, location_id,
      category, title, story, tags, event_date,
      display_author_name, is_anonymous, has_identifiable_faces,
      face_consent_confirmed, status, created_at,
      campus_locations(name),
      memory_media(id, memory_id, media_type, storage_path, public_url, caption, then_or_now, semester_label, sort_order)
    `
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (options?.semesterNumber) {
    query = query.eq("semester_number", options.semesterNumber);
  }
  if (options?.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }
  if (options?.locationId) {
    query = query.eq("location_id", options.locationId);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error || !data) return getFilteredSeedMemories(options);

  if (data.length === 0) {
    const hasFilters = Boolean(
      options?.semesterNumber ||
        (options?.category && options.category !== "all") ||
        options?.locationId
    );
    if (!hasFilters) {
      return getFilteredSeedMemories(options);
    }
    const { count } = await supabase
      .from("memories")
      .select("id", { count: "exact", head: true })
      .eq("status", "approved");
    if (!count) {
      return getFilteredSeedMemories(options);
    }
    return [];
  }

  return data.map((row: Record<string, unknown>) => {
    const loc = row.campus_locations as { name?: string } | null;
    const media = (row.memory_media as MemoryRecord["media"]) ?? [];
    const base = row as unknown as MemoryRecord;
    return {
      ...base,
      display_author_name: base.is_anonymous ? null : base.display_author_name,
      location_name: loc?.name ?? null,
      media: [...media].sort((a, b) => a.sort_order - b.sort_order),
    };
  });
}

export async function getApprovedMemoryById(
  id: string
): Promise<MemoryRecord | null> {
  const seedMatch = SEED_MEMORIES.find((m) => m.id === id) ?? null;
  const supabase = createPublicSupabaseClient();
  if (!supabase) return seedMatch;

  const { data, error } = await supabase
    .from("memories")
    .select(
      `
      id, cohort_id, semester_id, semester_number, location_id,
      category, title, story, tags, event_date,
      display_author_name, is_anonymous, has_identifiable_faces,
      face_consent_confirmed, status, created_at,
      campus_locations(name),
      memory_media(id, memory_id, media_type, storage_path, public_url, caption, then_or_now, semester_label, sort_order)
    `
    )
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !data) return seedMatch;

  const row = data as Record<string, unknown>;
  const loc = row.campus_locations as { name?: string } | null;
  const media = (row.memory_media as MemoryRecord["media"]) ?? [];
  const base = row as unknown as MemoryRecord;

  return {
    ...base,
    display_author_name: base.is_anonymous ? null : base.display_author_name,
    location_name: loc?.name ?? null,
    media: [...media].sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function getApprovedAudioMemories(
  semesterNumber?: number
): Promise<AudioMemoryRecord[]> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("audio_memories")
    .select(
      "id, cohort_id, semester_number, location_id, title, prompt_topic, description, audio_url, duration_seconds, speaker_display_name, is_anonymous, consent_confirmed, status, created_at, campus_locations(name)"
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (semesterNumber) {
    query = query.eq("semester_number", semesterNumber);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((row: Record<string, unknown>) => {
    const loc = row.campus_locations as { name?: string } | null;
    return {
      ...(row as unknown as AudioMemoryRecord),
      location_name: loc?.name ?? null,
    };
  });
}

export async function getApprovedAchievements(): Promise<AchievementRecord[]> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .eq("status", "approved")
    .order("achieved_on", { ascending: false, nullsFirst: false });

  if (error || !data) return [];
  return data as AchievementRecord[];
}

export async function getApprovedStudentCards(): Promise<StudentCardRecord[]> {
  await connection();
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("student_cards")
    .select(
      "id, full_name, nickname, batch_label, student_year, semester_number, branch, about_me, favourite_spot, one_line_for_batch, photo_url, created_at"
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    ...(row as Omit<StudentCardRecord, "roll_number">),
    roll_number: null,
  }));
}

export async function getSemesterVibeAggregates(
  semesterNumber: number
): Promise<PollOptionAggregate[]> {
  const baseCounts = new Map<string, number>();
  for (const opt of VIBE_OPTIONS) {
    baseCounts.set(opt.key, 0);
  }

  const supabase = createPublicSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("anonymous_ballots")
      .select("option_key")
      .eq("semester_number", semesterNumber);

    if (data) {
      for (const row of data) {
        const key = (row as { option_key: string }).option_key;
        baseCounts.set(key, (baseCounts.get(key) ?? 0) + 1);
      }
    }
  }

  return VIBE_OPTIONS.map((opt) => ({
    option_key: opt.key,
    label: opt.label,
    description: opt.description,
    votes: baseCounts.get(opt.key) ?? 0,
  }));
}

/**
 * Time Capsule server-side reader:
 * Strictly checks unlock timestamp BEFORE returning letter bodies.
 * Before unlock date, returns sealed metadata ONLY (zero body content).
 */
export async function getTimeCapsuleState(): Promise<{
  unlockAt: string;
  isUnlocked: boolean;
  totalSealedCount: number;
  letters: TimeCapsuleLetterPublic[];
}> {
  await connection();
  const settings = await getAdminSettings();
  const unlockAt = settings.time_capsule_unlock_at;
  const isUnlocked = Date.now() >= new Date(unlockAt).getTime();

  const supabase = createPublicSupabaseClient();
  const adminClient = createAdminSupabaseClient();
  const db = adminClient ?? supabase;

  if (!db) {
    return {
      unlockAt,
      isUnlocked,
      totalSealedCount: 0,
      letters: [],
    };
  }

  if (!isUnlocked) {
    // Only fetch non-content metadata safely via admin client or count
    const { data } = await db
      .from("time_capsule_letters")
      .select(
        "id, recipient_type, recipient_label, sender_display_name, is_anonymous, semester_written, created_at"
      )
      .order("created_at", { ascending: false });

    const letters: TimeCapsuleLetterPublic[] = (data ?? []).map((row) => ({
      id: row.id,
      recipient_type: row.recipient_type,
      recipient_label: row.recipient_label,
      sender_display_name: row.is_anonymous ? null : row.sender_display_name,
      is_anonymous: row.is_anonymous,
      semester_written: row.semester_written,
      created_at: row.created_at,
      is_unlocked: false,
    }));

    return {
      unlockAt,
      isUnlocked: false,
      totalSealedCount: letters.length,
      letters,
    };
  }

  // Unlocked: RLS and server both allow reading letter bodies
  const { data } = await db
    .from("time_capsule_letters")
    .select(
      "id, recipient_type, recipient_label, sender_display_name, is_anonymous, semester_written, body, created_at"
    )
    .order("created_at", { ascending: false });

  const letters: TimeCapsuleLetterPublic[] = (data ?? []).map((row) => ({
    id: row.id,
    recipient_type: row.recipient_type,
    recipient_label: row.recipient_label,
    sender_display_name: row.is_anonymous ? null : row.sender_display_name,
    is_anonymous: row.is_anonymous,
    semester_written: row.semester_written,
    body: row.body,
    created_at: row.created_at,
    is_unlocked: true,
  }));

  return {
    unlockAt,
    isUnlocked: true,
    totalSealedCount: letters.length,
    letters,
  };
}
