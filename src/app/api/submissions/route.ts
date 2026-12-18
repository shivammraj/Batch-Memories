import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getAuthenticatedContext } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getServerBatchPass, STUDENT_TOKEN_COOKIE } from "@/lib/batch-pass";
import { submissionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const [authCtx, batchPass] = await Promise.all([
    getAuthenticatedContext(),
    getServerBatchPass(),
  ]);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Validation failed.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const adminClient = createAdminSupabaseClient();

  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          "Supabase keys are not configured yet. Add NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  const cookieStore = await cookies();
  let rawVisitor = cookieStore.get(STUDENT_TOKEN_COOKIE)?.value;
  let shouldSetCookie = false;
  if (!rawVisitor) {
    rawVisitor = crypto.randomBytes(24).toString("hex");
    shouldSetCookie = true;
  }

  const visitorHash = crypto
    .createHash("sha256")
    .update(rawVisitor)
    .digest("hex");
  const visitorPrefix = `visitor-${visitorHash.slice(0, 24)}/`;

  const isOwnedPath = (path: string) =>
    (authCtx?.userId && path.startsWith(`${authCtx.userId}/`)) ||
    path.startsWith(visitorPrefix);

  if (data.storagePath && !isOwnedPath(data.storagePath)) {
    return NextResponse.json(
      { error: "Invalid upload path ownership." },
      { status: 403 }
    );
  }
  if (data.secondaryStoragePath && !isOwnedPath(data.secondaryStoragePath)) {
    return NextResponse.json(
      { error: "Invalid secondary upload path ownership." },
      { status: 403 }
    );
  }

  const { data: cohort } = await adminClient
    .from("cohorts")
    .select("id")
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!cohort) {
    return NextResponse.json(
      { error: "No active batch cohort found in database." },
      { status: 500 }
    );
  }

  const isAnonymous =
    data.category === "moments-nobody-captured" ? true : data.isAnonymous;

  const displayAuthor = isAnonymous
    ? null
    : data.displayAuthorName?.trim() ||
      batchPass?.fullName ||
      authCtx?.profile?.full_name ||
      "Batch Member";

  const finalBatchLabel = data.batchLabel?.trim() || batchPass?.batchLabel || null;
  const finalYear = data.studentYear?.trim() || batchPass?.studentYear || null;
  const finalBranch = data.studentBranch?.trim() || batchPass?.branch || null;

  const { data: inserted, error } = await adminClient
    .from("submissions")
    .insert({
      cohort_id: cohort.id,
      submitted_by: authCtx?.userId ?? null,
      visitor_token_hash: visitorHash,
      submission_type: data.submissionType,
      semester_number: data.semesterNumber,
      location_id: data.locationId ?? null,
      category: data.category,
      title: data.title,
      batch_label: finalBatchLabel,
      student_year: finalYear,
      student_branch: finalBranch,
      payload: {
        story: data.story,
        tags: data.tags,
        eventDate: data.eventDate ?? null,
        mediaType: data.mediaType,
        altText: data.altText ?? null,
        transcript: data.transcript ?? null,
        thenSemesterLabel: data.thenSemesterLabel ?? null,
        nowSemesterLabel: data.nowSemesterLabel ?? null,
        audioPromptTopic: data.audioPromptTopic ?? null,
        audioDurationSeconds: data.audioDurationSeconds ?? null,
        audioConsentConfirmed: data.audioConsentConfirmed,
        participantsDisplay: data.participantsDisplay ?? null,
        organizationOrEvent: data.organizationOrEvent ?? null,
        evidenceUrl: data.evidenceUrl ?? null,
        rollNumber: data.rollNumber ?? batchPass?.rollNumber ?? null,
        nickname: data.nickname ?? null,
        favouriteSpot: data.favouriteSpot ?? null,
        oneLineForBatch: data.oneLineForBatch ?? null,
      },
      storage_path: data.storagePath ?? null,
      secondary_storage_path: data.secondaryStoragePath ?? null,
      display_author_name: displayAuthor,
      is_anonymous: isAnonymous,
      has_identifiable_faces: data.hasIdentifiableFaces,
      face_consent_confirmed: data.faceConsentConfirmed,
      status: "pending",
    })
    .select("id, status, created_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message || "Could not save submission." },
      { status: 500 }
    );
  }

  const res = NextResponse.json(
    {
      ok: true,
      submission: inserted,
      message:
        "Submitted for moderation! Your contribution will appear publicly once approved by a batch moderator.",
    },
    { status: 201 }
  );

  if (shouldSetCookie) {
    res.cookies.set(STUDENT_TOKEN_COOKIE, rawVisitor, {
      path: "/",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  return res;
}
