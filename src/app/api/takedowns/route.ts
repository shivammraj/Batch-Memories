import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const takedownSchema = z.object({
  memoryId: z.string().uuid().optional().nullable(),
  requesterName: z.string().trim().min(2).max(120),
  requesterContact: z.string().trim().min(4).max(160),
  relation: z.enum(["depicted-student", "faculty", "family", "other"]),
  reason: z.string().trim().min(8).max(1500),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = takedownSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid takedown request." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const serverClient = await createServerSupabaseClient();
  const db = adminClient ?? serverClient;

  if (!db) {
    return NextResponse.json(
      { error: "Database is not configured yet. Please contact batch administrators directly." },
      { status: 503 }
    );
  }

  const { data: cohort } = await db
    .from("cohorts")
    .select("id")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  // Immediately hide the referenced memory pending moderator review (10-privacy-and-moderation.md §7)
  if (parsed.data.memoryId && adminClient) {
    await adminClient
      .from("memories")
      .update({ status: "removed" })
      .eq("id", parsed.data.memoryId);
  }

  const { data, error } = await db
    .from("takedowns")
    .insert({
      cohort_id: cohort?.id ?? null,
      memory_id: parsed.data.memoryId ?? null,
      requester_name: parsed.data.requesterName,
      requester_contact: parsed.data.requesterContact,
      relation: parsed.data.relation,
      reason: parsed.data.reason,
      status: parsed.data.memoryId ? "hidden_pending_review" : "open",
    })
    .select("id, status, created_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Could not record takedown request." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      ticket: data,
      message: parsed.data.memoryId
        ? "Item has been immediately hidden pending moderator review (resolution target: within 72 hours)."
        : "Takedown request recorded for moderator action (resolution target: within 72 hours).",
    },
    { status: 201 }
  );
}
