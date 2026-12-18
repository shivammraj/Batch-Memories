import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { cookies } from "next/headers";
import { BATCH_PASS_COOKIE, STUDENT_TOKEN_COOKIE } from "@/lib/batch-pass";

const batchPassSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your name or nickname").max(100),
  batchLabel: z.string().trim().min(2).max(40),
  studentYear: z.string().trim().min(2).max(40),
  semesterNumber: z.number().int().min(1).max(8),
  branch: z.string().trim().min(2).max(100),
  rollNumber: z.string().trim().max(40).optional().default(""),
  aboutMe: z.string().trim().max(500).optional().default(""),
});

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(BATCH_PASS_COOKIE)?.value;
  if (!raw) return NextResponse.json({ batchPass: null });
  try {
    return NextResponse.json({ batchPass: JSON.parse(decodeURIComponent(raw)) });
  } catch {
    return NextResponse.json({ batchPass: null });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = batchPassSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid student details." },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  const existingToken = cookieStore.get(STUDENT_TOKEN_COOKIE)?.value;
  const studentToken = existingToken || crypto.randomBytes(24).toString("hex");

  const res = NextResponse.json({ ok: true, batchPass: parsed.data });

  res.cookies.set(
    BATCH_PASS_COOKIE,
    encodeURIComponent(JSON.stringify(parsed.data)),
    {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    }
  );

  res.cookies.set(STUDENT_TOKEN_COOKIE, studentToken, {
    path: "/",
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(BATCH_PASS_COOKIE);
  return res;
}
