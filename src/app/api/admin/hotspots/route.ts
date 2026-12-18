import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminOrModerator } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const hotspotSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  category: z.enum(["academic", "lab", "common", "canteen", "outdoor", "admin"]),
  building_label: z.string().trim().max(120),
  description: z.string().trim().max(600),
  model_node_name: z.string().trim().max(120).nullable().optional(),
  position_x: z.number(),
  position_y: z.number(),
  position_z: z.number(),
  camera_x: z.number(),
  camera_y: z.number(),
  camera_z: z.number(),
});

export async function POST(request: Request) {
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

  const parsed = hotspotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid hotspot data." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service client unavailable." }, { status: 500 });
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

  const slug = parsed.data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const { data, error } = await adminClient
    .from("campus_locations")
    .insert({
      cohort_id: cohort.id,
      slug: `${slug}-${Date.now().toString(36)}`,
      name: parsed.data.name,
      category: parsed.data.category,
      building_label: parsed.data.building_label,
      description: parsed.data.description,
      model_node_name: parsed.data.model_node_name ?? null,
      position_x: parsed.data.position_x,
      position_y: parsed.data.position_y,
      position_z: parsed.data.position_z,
      camera_x: parsed.data.camera_x,
      camera_y: parsed.data.camera_y,
      camera_z: parsed.data.camera_z,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, hotspot: data }, { status: 201 });
}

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

  const parsed = hotspotSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid hotspot update." }, { status: 400 });
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service client unavailable." }, { status: 500 });
  }

  const { error } = await adminClient
    .from("campus_locations")
    .update({
      name: parsed.data.name,
      category: parsed.data.category,
      building_label: parsed.data.building_label,
      description: parsed.data.description,
      model_node_name: parsed.data.model_node_name ?? null,
      position_x: parsed.data.position_x,
      position_y: parsed.data.position_y,
      position_z: parsed.data.position_z,
      camera_x: parsed.data.camera_x,
      camera_y: parsed.data.camera_y,
      camera_z: parsed.data.camera_z,
    })
    .eq("id", parsed.data.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
