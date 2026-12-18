export type UserRole = "student" | "moderator" | "admin";

export type MemoryCategory =
  | "general"
  | "canteen-chronicles"
  | "backbench-chronicles"
  | "attendance-diaries"
  | "faculty-memories"
  | "practical-viva"
  | "friend-groups"
  | "vacation-chronicles"
  | "unwritten-timetable"
  | "moments-nobody-captured"
  | "seniors-alumni"
  | "then-vs-now"
  | "inside-jokes"
  | "batch-soundtrack";

export type SubmissionStatus = "pending" | "approved" | "rejected" | "removed";

export type MediaType = "photo" | "video" | "audio" | "document";

export type VibeOptionKey =
  | "curious"
  | "confused"
  | "chaotic"
  | "competitive"
  | "creative"
  | "exhausted"
  | "unstoppable";

export type AchievementCategory =
  | "hackathon"
  | "technical-competition"
  | "project"
  | "internship"
  | "certification"
  | "cultural"
  | "team-achievement"
  | "personal-milestone";

export type TimeCapsuleRecipientType =
  | "future-self"
  | "friends"
  | "entire-batch"
  | "college-memories";

export interface Cohort {
  id: string;
  slug: string;
  name: string;
  college_name: string;
  campus_address: string;
  department: string;
  start_year: number;
  end_year: number;
  is_active: boolean;
}

export interface Profile {
  id: string;
  cohort_id: string | null;
  full_name: string;
  roll_number: string | null;
  branch: string | null;
  role: UserRole;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface SemesterChapter {
  id: string;
  cohort_id: string;
  semester_number: number; // 1..8
  code: string; // e.g., "SEM I"
  title: string; // Editable by admin, e.g., "The First Spark"
  subtitle: string;
  summary: string;
  academic_period: string;
  theme_accent: string;
  hero_image_url: string | null;
  is_published: boolean;
}

export interface CampusHotspot {
  id: string;
  cohort_id: string;
  slug: string;
  name: string;
  category: "academic" | "lab" | "common" | "canteen" | "outdoor" | "admin";
  building_label: string;
  description: string;
  model_node_name: string | null;
  position_x: number;
  position_y: number;
  position_z: number;
  camera_x: number;
  camera_y: number;
  camera_z: number;
  reference_photo_url: string | null;
  is_verified: boolean;
  verification_status?: "verified" | "candidate" | "unverified";
}

export interface MemoryMedia {
  id: string;
  memory_id: string;
  media_type: MediaType;
  storage_path: string;
  public_url: string | null;
  caption: string | null;
  alt_text?: string | null;
  transcript?: string | null;
  then_or_now: "then" | "now" | null;
  semester_label: string | null;
  sort_order: number;
}

export interface StudentBatchPass {
  fullName: string;
  batchLabel: string; // e.g. "2022–2026"
  studentYear: string; // e.g. "1st Year", "2nd Year", "3rd Year", "4th Year", "Senior / Alumni"
  semesterNumber: number; // 1..8
  branch: string;
  rollNumber?: string;
  aboutMe?: string;
}

export interface StudentCardRecord {
  id: string;
  full_name: string;
  nickname: string | null;
  batch_label: string;
  student_year: string;
  semester_number: number | null;
  branch: string;
  roll_number: string | null;
  about_me: string;
  favourite_spot: string | null;
  one_line_for_batch: string | null;
  photo_url: string | null;
  created_at: string;
}

export interface MemoryRecord {
  id: string;
  cohort_id: string;
  semester_id: string;
  semester_number: number;
  location_id: string | null;
  location_name?: string | null;
  category: MemoryCategory;
  title: string;
  story: string;
  tags: string[];
  event_date: string | null;
  display_author_name: string | null;
  batch_label?: string | null;
  student_year?: string | null;
  student_branch?: string | null;
  is_anonymous: boolean;
  has_identifiable_faces: boolean;
  face_consent_confirmed: boolean;
  status: SubmissionStatus;
  is_demo?: boolean;
  created_at: string;
  media: MemoryMedia[];
}

export interface TakedownRequestItem {
  id: string;
  memory_id: string | null;
  requester_name: string;
  requester_contact: string;
  relation: string;
  reason: string;
  status: "open" | "hidden_pending_review" | "resolved";
  created_at: string;
}

export interface AudioMemoryRecord {
  id: string;
  cohort_id: string;
  semester_number: number;
  location_id: string | null;
  location_name?: string | null;
  title: string;
  prompt_topic: string;
  description: string | null;
  audio_url: string;
  duration_seconds: number | null;
  speaker_display_name: string | null;
  is_anonymous: boolean;
  consent_confirmed: boolean;
  status: SubmissionStatus;
  created_at: string;
}

export interface AchievementRecord {
  id: string;
  cohort_id: string;
  semester_number: number | null;
  category: AchievementCategory;
  title: string;
  description: string;
  participants_display: string;
  organization_or_event: string | null;
  achieved_on: string | null;
  evidence_url: string | null;
  status: SubmissionStatus;
  created_at: string;
}

export interface PollOptionAggregate {
  option_key: VibeOptionKey;
  label: string;
  description: string;
  votes: number;
}

export interface TimeCapsuleLetterPublic {
  id: string;
  recipient_type: TimeCapsuleRecipientType;
  recipient_label: string | null;
  sender_display_name: string | null;
  is_anonymous: boolean;
  semester_written: number | null;
  created_at: string;
  // Note: body is omitted from server payload before unlock date
  body?: string;
  is_unlocked: boolean;
}

export interface AdminSettings {
  id: string;
  cohort_id: string;
  time_capsule_unlock_at: string;
  campus_glb_url: string | null;
  campus_fallback_image_url: string | null;
  rewind_opening_line: string;
  rewind_closing_line_1: string;
  rewind_closing_line_2: string;
  submissions_open: boolean;
  current_active_semester?: number;
  updated_at: string;
}

export interface PendingSubmissionItem {
  id: string;
  submission_type: "memory" | "audio" | "achievement" | "then_vs_now" | "student_card";
  title: string;
  category: string;
  semester_number: number | null;
  author_name: string | null;
  is_anonymous: boolean;
  has_identifiable_faces: boolean;
  face_consent_confirmed: boolean;
  storage_path: string | null;
  signed_preview_url: string | null;
  payload: Record<string, unknown>;
  status: SubmissionStatus;
  created_at: string;
}

export interface ModerationReportItem {
  id: string;
  target_type: "memory" | "audio" | "achievement";
  target_id: string;
  reason: string;
  details: string | null;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}
