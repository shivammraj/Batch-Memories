import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { getAuthenticatedContext } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { STUDENT_TOKEN_COOKIE } from "@/lib/batch-pass";

const tokenReqSchema = z.object({
  semesterNumber: z.number().int().min(1).max(8),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = tokenReqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid semester number." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Supabase service key is required for ballot token issuance." },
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

  const authCtx = await getAuthenticatedContext();
  const cookieStore = await cookies();
  let rawVisitor = cookieStore.get(STUDENT_TOKEN_COOKIE)?.value;
  let shouldSetCookie = false;

  if (!rawVisitor) {
    rawVisitor = crypto.randomBytes(24).toString("hex");
    shouldSetCookie = true;
  }

  const visitorTokenHash = crypto
    .createHash("sha256")
    .update(rawVisitor)
    .digest("hex");

  const { error: eligErr } = await adminClient.from("poll_eligibility").insert({
    cohort_id: cohort.id,
    semester_number: parsed.data.semesterNumber,
    user_id: authCtx?.userId ?? null,
    visitor_token_hash: authCtx?.userId ? null : visitorTokenHash,
  });

  if (eligErr) {
    if (eligErr.code === "23505") {
      return NextResponse.json(
        { error: "You have already voted in this semester poll." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: eligErr.message }, { status: 500 });
  }

  // Issue random one-time unlinked token (store only SHA-256 hash, zero user/visitor linkage)
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  const { error: tokErr } = await adminClient.from("ballot_tokens").insert({
    token_hash: tokenHash,
    cohort_id: cohort.id,
    semester_number: parsed.data.semesterNumber,
    consumed: false,
  });

  if (tokErr) {
    return NextResponse.json(
      { error: "Could not generate ballot token." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ token: rawToken });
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
