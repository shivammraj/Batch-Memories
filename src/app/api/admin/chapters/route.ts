import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminOrModerator } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const chapterPatchSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(240),
  summary: z.string().trim().max(1000),
  academic_period: z.string().trim().max(80),
});

export async function PATCH(request: Request) {
  const adminCtx = await requireAdminOrModerator();
  if (!adminCtx) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = chapterPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid chapter payload." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service client unavailable." }, { status: 500 });
  }

  const { error } = await adminClient
    .from("semesters")
    .update({
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      summary: parsed.data.summary,
      academic_period: parsed.data.academic_period,
    })
    .eq("id", parsed.data.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
