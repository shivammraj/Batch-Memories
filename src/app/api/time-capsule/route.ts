import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getServerBatchPass } from "@/lib/batch-pass";
import { getTimeCapsuleState } from "@/lib/archive-service";
import { timeCapsuleCreateSchema } from "@/lib/validation";

export async function GET() {
  await connection();
  const state = await getTimeCapsuleState();
  return NextResponse.json(state);
}

export async function POST(request: Request) {
  const [authCtx, batchPass] = await Promise.all([
    getAuthenticatedContext(),
    getServerBatchPass(),
  ]);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = timeCapsuleCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid letter payload." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Supabase service key is required to seal letters." },
      { status: 503 }
    );
  }

  const { data: cohort } = await adminClient
    .from("cohorts")
    .select("id")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (!cohort) {
    return NextResponse.json({ error: "Active cohort missing." }, { status: 500 });
  }

  const isAnon = parsed.data.isAnonymous;
  const senderDisplayName = isAnon
    ? null
    : parsed.data.senderName?.trim() ||
      batchPass?.fullName ||
      authCtx?.profile?.full_name ||
      "Batchmate";

  const { data, error } = await adminClient
    .from("time_capsule_letters")
    .insert({
      cohort_id: cohort.id,
      author_id: isAnon ? null : authCtx?.userId ?? null,
      recipient_type: parsed.data.recipientType,
      recipient_label: parsed.data.recipientLabel?.trim() || null,
      sender_display_name: senderDisplayName,
      is_anonymous: isAnon,
      semester_written:
        parsed.data.semesterWritten ?? batchPass?.semesterNumber ?? null,
      body: parsed.data.body,
    })
    .select(
      "id, recipient_type, recipient_label, sender_display_name, is_anonymous, semester_written, created_at"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      ok: true,
      sealedLetter: {
        ...data,
        is_unlocked: false,
      },
    },
    { status: 201 }
  );
}
