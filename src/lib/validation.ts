import { z } from "zod";

export const MEMORY_CATEGORIES = [
  "general",
  "canteen-chronicles",
  "backbench-chronicles",
  "attendance-diaries",
  "faculty-memories",
  "practical-viva",
  "friend-groups",
  "vacation-chronicles",
  "unwritten-timetable",
  "moments-nobody-captured",
  "seniors-alumni",
  "then-vs-now",
  "inside-jokes",
  "batch-soundtrack",
] as const;

export const ACHIEVEMENT_CATEGORY_KEYS = [
  "hackathon",
  "technical-competition",
  "project",
  "internship",
  "certification",
  "cultural",
  "team-achievement",
  "personal-milestone",
] as const;

export const VIBE_KEYS = [
  "curious",
  "confused",
  "chaotic",
  "competitive",
  "creative",
  "exhausted",
  "unstoppable",
] as const;

export const submissionSchema = z
  .object({
    submissionType: z.enum([
      "memory",
      "audio",
      "achievement",
      "then_vs_now",
      "student_card",
    ]),
    semesterNumber: z.number().int().min(1).max(8),
    locationId: z.string().uuid().nullable().optional(),
    category: z.string().min(1).max(80),
    title: z.string().trim().min(2, "Title/Name must be at least 2 characters").max(160),
    story: z.string().trim().min(4, "Story/About text is required").max(6000),
    tags: z.array(z.string().trim().min(1).max(32)).max(10).default([]),
    eventDate: z.string().optional().nullable(),
    displayAuthorName: z.string().trim().max(100).optional().nullable(),
    batchLabel: z.string().trim().max(40).optional().nullable(),
    studentYear: z.string().trim().max(40).optional().nullable(),
    studentBranch: z.string().trim().max(100).optional().nullable(),
    rollNumber: z.string().trim().max(40).optional().nullable(),
    nickname: z.string().trim().max(60).optional().nullable(),
    favouriteSpot: z.string().trim().max(120).optional().nullable(),
    oneLineForBatch: z.string().trim().max(240).optional().nullable(),
    isAnonymous: z.boolean().default(false),
    hasIdentifiableFaces: z.boolean().default(false),
    faceConsentConfirmed: z.boolean().default(false),
    mediaType: z.enum(["none", "photo", "video", "audio"]).default("none"),
    storagePath: z.string().max(400).optional().nullable(),
    secondaryStoragePath: z.string().max(400).optional().nullable(),
    altText: z.string().trim().max(300).optional().nullable(),
    transcript: z.string().trim().max(4000).optional().nullable(),
    thenSemesterLabel: z.string().trim().max(60).optional().nullable(),
    nowSemesterLabel: z.string().trim().max(60).optional().nullable(),
    audioPromptTopic: z.string().trim().max(160).optional().nullable(),
    audioDurationSeconds: z.number().int().positive().max(600).optional().nullable(),
    audioConsentConfirmed: z.boolean().default(false),
    participantsDisplay: z.string().trim().max(240).optional().nullable(),
    organizationOrEvent: z.string().trim().max(160).optional().nullable(),
    evidenceUrl: z.string().url().optional().or(z.literal("")).nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.hasIdentifiableFaces && !data.faceConsentConfirmed) {
      ctx.addIssue({
        code: "custom",
        path: ["faceConsentConfirmed"],
        message:
          "Photos with identifiable faces require explicit confirmation that everyone shown has agreed to publication.",
      });
    }
    if (data.submissionType === "audio") {
      if (!data.storagePath) {
        ctx.addIssue({
          code: "custom",
          path: ["storagePath"],
          message: "Please record or upload an audio clip.",
        });
      }
      if (!data.audioConsentConfirmed) {
        ctx.addIssue({
          code: "custom",
          path: ["audioConsentConfirmed"],
          message: "Audio submissions require explicit speaker recording consent.",
        });
      }
    }
    if (data.submissionType === "then_vs_now") {
      if (!data.storagePath || !data.secondaryStoragePath) {
        ctx.addIssue({
          code: "custom",
          path: ["secondaryStoragePath"],
          message: "Then vs Now requires both a 'Then' photo and a 'Now' photo.",
        });
      }
    }
  });

export const reportSchema = z.object({
  targetType: z.enum(["memory", "audio", "achievement"]),
  targetId: z.string().uuid(),
  reason: z.string().trim().min(3).max(160),
  details: z.string().trim().max(1000).optional().nullable(),
});

export const timeCapsuleCreateSchema = z.object({
  recipientType: z.enum([
    "future-self",
    "friends",
    "entire-batch",
    "college-memories",
  ]),
  recipientLabel: z.string().trim().max(120).optional().nullable(),
  senderName: z.string().trim().max(100).optional().nullable(),
  isAnonymous: z.boolean().default(false),
  semesterWritten: z.number().int().min(1).max(8).optional().nullable(),
  body: z.string().trim().min(10, "Letter must be at least 10 characters").max(5000),
});
