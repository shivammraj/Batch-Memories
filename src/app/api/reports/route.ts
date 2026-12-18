import { NextResponse } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { reportSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const authCtx = await getAuthenticatedContext();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report input." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const serverClient = await createServerSupabaseClient();
  const db = adminClient ?? serverClient;

  if (!db) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const { data: cohort } = await db
    .from("cohorts")
    .select("id")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (!cohort) {
    return NextResponse.json({ error: "Active cohort missing." }, { status: 500 });
  }

  const { error } = await db.from("reports").insert({
    cohort_id: cohort.id,
    reported_by: authCtx?.userId ?? null,
    target_type: parsed.data.targetType,
    target_id: parsed.data.targetId,
    reason: parsed.data.reason,
    details: parsed.data.details ?? null,
    status: "open",
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not submit report." },
      { status: 500 }
    );
  }

  let autoHidden = false;
  if (adminClient) {
    const { count } = await adminClient
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("target_type", parsed.data.targetType)
      .eq("target_id", parsed.data.targetId)
      .eq("status", "open");

    if ((count ?? 0) >= 2) {
      const targetTable =
        parsed.data.targetType === "audio"
          ? "audio_memories"
          : parsed.data.targetType === "achievement"
          ? "achievements"
          : "memories";

      await adminClient
        .from(targetTable)
        .update({ status: "removed" })
        .eq("id", parsed.data.targetId);

      await adminClient.from("moderation_logs").insert({
        cohort_id: cohort.id,
        actor_id: null,
        action: "auto_hide_two_reports",
        target_type: parsed.data.targetType,
        target_id: parsed.data.targetId,
        notes: "Automatically hidden pending review after 2 independent reports.",
      });
      autoHidden = true;
    }
  }

  return NextResponse.json({
    ok: true,
    autoHidden,
    message: autoHidden
      ? "Report received. Content has been temporarily hidden pending moderator review."
      : "Report logged for moderator review.",
  });
}
