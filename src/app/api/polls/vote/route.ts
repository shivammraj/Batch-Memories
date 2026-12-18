import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { VIBE_KEYS } from "@/lib/validation";
import { getSemesterVibeAggregates } from "@/lib/archive-service";

const voteSchema = z.object({
  token: z.string().min(32).max(128),
  semesterNumber: z.number().int().min(1).max(8),
  optionKey: z.enum(VIBE_KEYS),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = voteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid ballot payload." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Supabase service key is required to record ballots." },
      { status: 503 }
    );
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(parsed.data.token)
    .digest("hex");

  // Atomically consume unlinked token (no user identity accessed or logged)
  const { data: consumedRow, error: tokErr } = await adminClient
    .from("ballot_tokens")
    .update({ consumed: true })
    .eq("token_hash", tokenHash)
    .eq("semester_number", parsed.data.semesterNumber)
    .eq("consumed", false)
    .gt("expires_at", new Date().toISOString())
    .select("cohort_id")
    .maybeSingle();

  if (tokErr || !consumedRow) {
    return NextResponse.json(
      { error: "Invalid, expired, or already-used ballot token." },
      { status: 403 }
    );
  }

  // Insert anonymous ballot with NO user_id and NO token_hash
  const { error: voteErr } = await adminClient.from("anonymous_ballots").insert({
    cohort_id: consumedRow.cohort_id,
    semester_number: parsed.data.semesterNumber,
    option_key: parsed.data.optionKey,
  });

  if (voteErr) {
    return NextResponse.json(
      { error: "Failed to record anonymous ballot." },
      { status: 500 }
    );
  }

  const aggregates = await getSemesterVibeAggregates(parsed.data.semesterNumber);
  return NextResponse.json({ ok: true, aggregates });
}
