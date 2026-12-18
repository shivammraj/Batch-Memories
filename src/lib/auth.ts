import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { Profile, UserRole } from "@/types/domain";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  profile: Profile | null;
  role: UserRole;
}

export async function getAuthenticatedContext(): Promise<AuthenticatedContext | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const adminClient = createAdminSupabaseClient();
  const db = adminClient ?? supabase;

  const { data: profile } = await db
    .from("profiles")
    .select("id, cohort_id, full_name, roll_number, branch, role, avatar_url, bio, created_at")
    .eq("id", user.id)
    .maybeSingle();

  const role: UserRole =
    profile?.role === "admin" || profile?.role === "moderator"
      ? profile.role
      : "student";

  return {
    userId: user.id,
    email: user.email ?? "",
    profile: profile ?? null,
    role,
  };
}

export async function requireAdminOrModerator(): Promise<AuthenticatedContext | null> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return null;
  if (ctx.role !== "admin" && ctx.role !== "moderator") {
    return null;
  }
  return ctx;
}
