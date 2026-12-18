import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminOrModerator } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const reportActionSchema = z.object({
  action: z.enum(["remove_content", "dismiss"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const adminCtx = await requireAdminOrModerator();
  if (!adminCtx) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = reportActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service client unavailable." }, { status: 500 });
  }

  const { data: report } = await adminClient
    .from("reports")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!report) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }

  if (parsed.data.action === "remove_content") {
    const table =
      report.target_type === "audio"
        ? "audio_memories"
        : report.target_type === "achievement"
        ? "achievements"
        : "memories";

    await adminClient
      .from(table)
      .update({ status: "removed" })
      .eq("id", report.target_id);
  }

  await adminClient
    .from("reports")
    .update({
      status: parsed.data.action === "remove_content" ? "resolved" : "dismissed",
      resolved_by: adminCtx.userId,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", id);

  await adminClient.from("moderation_logs").insert({
    cohort_id: report.cohort_id,
    actor_id: adminCtx.userId,
    action: parsed.data.action,
    target_type: report.target_type,
    target_id: report.target_id,
    notes: report.reason,
  });

  return NextResponse.json({ ok: true });
}
