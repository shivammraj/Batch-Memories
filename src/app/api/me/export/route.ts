import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  await connection();
  const authCtx = await getAuthenticatedContext();
  if (!authCtx) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const adminClient = createAdminSupabaseClient();
  const serverClient = await createServerSupabaseClient();
  const db = adminClient ?? serverClient;
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const [{ data: submissions }, { data: capsuleMeta }] = await Promise.all([
    db
      .from("submissions")
      .select("id, submission_type, semester_number, category, title, payload, is_anonymous, status, created_at")
      .eq("submitted_by", authCtx.userId)
      .order("created_at", { ascending: false }),
    db
      .from("time_capsule_letters")
      .select("id, recipient_type, recipient_label, semester_written, is_anonymous, created_at")
      .eq("author_id", authCtx.userId)
      .order("created_at", { ascending: false }),
  ]);

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    account: {
      id: authCtx.userId,
      email: authCtx.email,
      profile: authCtx.profile,
    },
    submissions: submissions ?? [],
    timeCapsuleEnvelopes: capsuleMeta ?? [],
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="once-upon-our-batch-export.json"`,
    },
  });
}
