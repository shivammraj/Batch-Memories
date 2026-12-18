import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { z } from "zod";
import { requireAdminOrModerator } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const actionSchema = z.object({
  action: z.enum(["approve", "reject"]),
  notes: z.string().max(1000).optional().nullable(),
});

async function promoteFileToApprovedBucket(
  adminClient: ReturnType<typeof createAdminSupabaseClient>,
  pendingPath: string
): Promise<{ storagePath: string; publicUrl: string }> {
  if (pendingPath.startsWith("local/")) {
    const relPath = pendingPath.slice("local/".length);
    const srcFile = path.join(process.cwd(), "public", "uploads", "pending", relPath);
    const fileName = relPath.split("/").pop() ?? `${Date.now()}-asset`;
    const approvedName = `${Date.now()}-${fileName}`;
    const approvedDir = path.join(process.cwd(), "public", "uploads", "approved");
    const destFile = path.join(approvedDir, approvedName);

    await fs.mkdir(approvedDir, { recursive: true });
    await fs.copyFile(srcFile, destFile);

    return {
      storagePath: `local-approved/${approvedName}`,
      publicUrl: `/uploads/approved/${approvedName}`,
    };
  }

  if (!adminClient) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required to promote Supabase storage files."
    );
  }

  const { data: blobData, error: dlErr } = await adminClient.storage
    .from("pending-uploads")
    .download(pendingPath);

  if (dlErr || !blobData) {
    throw new Error(`Could not read pending file: ${dlErr?.message ?? "missing"}`);
  }

  const fileName = pendingPath.split("/").pop() ?? `${Date.now()}-asset`;
  const approvedPath = `approved/${Date.now()}-${fileName}`;

  const { error: upErr } = await adminClient.storage
    .from("approved-archive")
    .upload(approvedPath, blobData, {
      contentType: blobData.type || "application/octet-stream",
      upsert: false,
    });

  if (upErr) {
    throw new Error(`Could not promote media: ${upErr.message}`);
  }

  const { data: pubData } = adminClient.storage
    .from("approved-archive")
    .getPublicUrl(approvedPath);

  return {
    storagePath: approvedPath,
    publicUrl: pubData.publicUrl,
  };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminCtx = await requireAdminOrModerator();
  if (!adminCtx) {
    return NextResponse.json({ error: "Forbidden: Moderator/Admin required." }, { status: 403 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid moderation action." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  const serverClient = await createServerSupabaseClient();
  const db = adminClient ?? serverClient;

  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data: sub, error: fetchErr } = await db
    .from("submissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !sub) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  if (sub.status !== "pending") {
    return NextResponse.json(
      { error: `Submission already processed (${sub.status}).` },
      { status: 409 }
    );
  }

  if (parsed.data.action === "reject") {
    await db
      .from("submissions")
      .update({
        status: "rejected",
        reviewer_id: adminCtx.userId,
        reviewer_notes: parsed.data.notes ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);

    await db.from("moderation_logs").insert({
      cohort_id: sub.cohort_id,
      actor_id: adminCtx.userId,
      action: "reject_submission",
      target_type: "submission",
      target_id: sub.id,
      notes: parsed.data.notes ?? null,
    });

    return NextResponse.json({ ok: true, status: "rejected" });
  }

  // Approve flow
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY is required on the server to promote files from private pending-uploads to approved-archive.",
      },
      { status: 500 }
    );
  }

  const payload = (sub.payload ?? {}) as Record<string, unknown>;
  const isAnonymous = Boolean(sub.is_anonymous);

  let promotedPrimary: { storagePath: string; publicUrl: string } | null = null;
  let promotedSecondary: { storagePath: string; publicUrl: string } | null = null;

  if (sub.storage_path) {
    promotedPrimary = await promoteFileToApprovedBucket(
      adminClient,
      sub.storage_path
    );
  }
  if (sub.secondary_storage_path) {
    promotedSecondary = await promoteFileToApprovedBucket(
      adminClient,
      sub.secondary_storage_path
    );
  }

  if (sub.submission_type === "audio" && promotedPrimary) {
    const { error: audErr } = await adminClient.from("audio_memories").insert({
      cohort_id: sub.cohort_id,
      semester_number: sub.semester_number ?? 1,
      location_id: sub.location_id,
      submission_id: sub.id,
      author_profile_id: isAnonymous ? null : sub.submitted_by,
      title: sub.title,
      prompt_topic: String(payload.audioPromptTopic ?? "Batch Voice Memory"),
      description: String(payload.story ?? ""),
      storage_path: promotedPrimary.storagePath,
      audio_url: promotedPrimary.publicUrl,
      duration_seconds:
        typeof payload.audioDurationSeconds === "number"
          ? payload.audioDurationSeconds
          : null,
      speaker_display_name: isAnonymous ? null : sub.display_author_name,
      is_anonymous: isAnonymous,
      consent_confirmed: Boolean(payload.audioConsentConfirmed ?? true),
      status: "approved",
    });
    if (audErr) {
      return NextResponse.json({ error: audErr.message }, { status: 500 });
    }
  } else if (sub.submission_type === "student_card") {
    const { error: cardErr } = await adminClient.from("student_cards").insert({
      cohort_id: sub.cohort_id,
      submission_id: sub.id,
      full_name: sub.display_author_name || sub.title,
      nickname: payload.nickname ? String(payload.nickname) : null,
      batch_label: sub.batch_label || "BIST Batch",
      student_year: sub.student_year || "Student",
      semester_number: sub.semester_number ?? null,
      branch: sub.student_branch || "Engineering",
      roll_number: payload.rollNumber ? String(payload.rollNumber) : null,
      about_me: String(payload.story ?? ""),
      favourite_spot: payload.favouriteSpot ? String(payload.favouriteSpot) : null,
      one_line_for_batch: payload.oneLineForBatch
        ? String(payload.oneLineForBatch)
        : null,
      photo_url: promotedPrimary ? promotedPrimary.publicUrl : null,
      status: "approved",
    });
    if (cardErr) {
      return NextResponse.json({ error: cardErr.message }, { status: 500 });
    }
  } else if (sub.submission_type === "achievement") {
    const { error: achErr } = await adminClient.from("achievements").insert({
      cohort_id: sub.cohort_id,
      semester_number: sub.semester_number,
      submission_id: sub.id,
      category: sub.category,
      title: sub.title,
      description: String(payload.story ?? ""),
      participants_display: String(
        payload.participantsDisplay ?? sub.display_author_name ?? "Batch Team"
      ),
      organization_or_event: payload.organizationOrEvent
        ? String(payload.organizationOrEvent)
        : null,
      achieved_on: payload.eventDate ? String(payload.eventDate) : null,
      evidence_url: payload.evidenceUrl ? String(payload.evidenceUrl) : null,
      status: "approved",
    });
    if (achErr) {
      return NextResponse.json({ error: achErr.message }, { status: 500 });
    }
  } else {
    // memory or then_vs_now
    const semNum = sub.semester_number ?? 1;
    const { data: semRow } = await adminClient
      .from("semesters")
      .select("id")
      .eq("cohort_id", sub.cohort_id)
      .eq("semester_number", semNum)
      .maybeSingle();

    if (!semRow) {
      return NextResponse.json(
        { error: `Semester ${semNum} row missing.` },
        { status: 500 }
      );
    }

    const { data: memInserted, error: memErr } = await adminClient
      .from("memories")
      .insert({
        cohort_id: sub.cohort_id,
        semester_id: semRow.id,
        semester_number: semNum,
        location_id: sub.location_id,
        submission_id: sub.id,
        author_profile_id: isAnonymous ? null : sub.submitted_by,
        category: sub.category,
        title: sub.title,
        story: String(payload.story ?? ""),
        tags: Array.isArray(payload.tags) ? payload.tags.map(String) : [],
        event_date: payload.eventDate ? String(payload.eventDate) : null,
        display_author_name: isAnonymous ? null : sub.display_author_name,
        batch_label: sub.batch_label ?? null,
        student_year: sub.student_year ?? null,
        student_branch: sub.student_branch ?? null,
        is_anonymous: isAnonymous,
        has_identifiable_faces: Boolean(sub.has_identifiable_faces),
        face_consent_confirmed: Boolean(sub.face_consent_confirmed),
        status: "approved",
      })
      .select("id")
      .single();

    if (memErr || !memInserted) {
      return NextResponse.json(
        { error: memErr?.message ?? "Failed to publish memory." },
        { status: 500 }
      );
    }

    const mediaRows: Array<Record<string, unknown>> = [];
    if (promotedPrimary) {
      mediaRows.push({
        memory_id: memInserted.id,
        media_type:
          payload.mediaType === "video"
            ? "video"
            : "photo",
        storage_path: promotedPrimary.storagePath,
        public_url: promotedPrimary.publicUrl,
        caption: sub.title,
        alt_text: payload.altText ? String(payload.altText) : sub.title,
        transcript: payload.transcript ? String(payload.transcript) : null,
        then_or_now: sub.submission_type === "then_vs_now" ? "then" : null,
        semester_label:
          sub.submission_type === "then_vs_now"
            ? String(payload.thenSemesterLabel ?? "Then")
            : null,
        sort_order: 0,
      });
    }
    if (promotedSecondary) {
      mediaRows.push({
        memory_id: memInserted.id,
        media_type: "photo",
        storage_path: promotedSecondary.storagePath,
        public_url: promotedSecondary.publicUrl,
        caption: sub.title,
        then_or_now: "now",
        semester_label: String(payload.nowSemesterLabel ?? "Now"),
        sort_order: 1,
      });
    }

    if (mediaRows.length > 0) {
      await adminClient.from("memory_media").insert(mediaRows);
    }
  }

  await adminClient
    .from("submissions")
    .update({
      status: "approved",
      reviewer_id: adminCtx.userId,
      reviewer_notes: parsed.data.notes ?? null,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id);

  await adminClient.from("moderation_logs").insert({
    cohort_id: sub.cohort_id,
    actor_id: adminCtx.userId,
    action: "approve_submission",
    target_type: "submission",
    target_id: sub.id,
    notes: parsed.data.notes ?? null,
  });

  return NextResponse.json({ ok: true, status: "approved" });
}
