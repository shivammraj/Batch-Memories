import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedContext } from "@/lib/auth";
import { STUDENT_TOKEN_COOKIE } from "@/lib/batch-pass";

const signReqSchema = z.object({
  fileName: z.string().min(1).max(160),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = signReqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid file name." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          "Supabase storage is not connected yet. Add NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  const authCtx = await getAuthenticatedContext();
  const cookieStore = await cookies();
  let rawVisitor = cookieStore.get(STUDENT_TOKEN_COOKIE)?.value;
  let shouldSetCookie = false;

  if (!rawVisitor) {
    rawVisitor = crypto.randomBytes(24).toString("hex");
    shouldSetCookie = true;
  }

  const visitorPrefix = crypto
    .createHash("sha256")
    .update(rawVisitor)
    .digest("hex")
    .slice(0, 24);

  const cleanName = parsed.data.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const folder = authCtx?.userId ? authCtx.userId : `visitor-${visitorPrefix}`;
  const objectPath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}-${cleanName}`;

  const { data, error } = await adminClient.storage
    .from("pending-uploads")
    .createSignedUploadUrl(objectPath);

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Could not create signed upload URL." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({
    path: objectPath,
    token: data.token,
  });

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
