import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminOrModerator } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const settingsSchema = z.object({
  id: z.string().uuid(),
  time_capsule_unlock_at: z.string().min(1),
  campus_glb_url: z.string().max(500).nullable().optional(),
  campus_fallback_image_url: z.string().max(500).nullable().optional(),
  rewind_opening_line: z.string().trim().min(1).max(300),
  rewind_closing_line_1: z.string().trim().min(1).max(600),
  rewind_closing_line_2: z.string().trim().min(1).max(600),
  submissions_open: z.boolean(),
  current_active_semester: z.number().int().min(1).max(8).optional(),
});

export async function PATCH(request: Request) {
  const adminCtx = await requireAdminOrModerator();
  if (!adminCtx || adminCtx.role !== "admin") {
    return NextResponse.json({ error: "Admin role required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service client unavailable." }, { status: 500 });
  }

  const { error } = await adminClient
    .from("admin_settings")
    .update({
      time_capsule_unlock_at: parsed.data.time_capsule_unlock_at,
      campus_glb_url: parsed.data.campus_glb_url || null,
      campus_fallback_image_url: parsed.data.campus_fallback_image_url || null,
      rewind_opening_line: parsed.data.rewind_opening_line,
      rewind_closing_line_1: parsed.data.rewind_closing_line_1,
      rewind_closing_line_2: parsed.data.rewind_closing_line_2,
      submissions_open: parsed.data.submissions_open,
      ...(parsed.data.current_active_semester !== undefined
        ? { current_active_semester: parsed.data.current_active_semester }
        : {}),
    })
    .eq("id", parsed.data.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
