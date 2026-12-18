import { createClient } from "@supabase/supabase-js";
import { getSupabaseServiceConfig } from "./env";

export function createAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("Admin Supabase client cannot be initialized in the browser.");
  }
  const cfg = getSupabaseServiceConfig();
  if (!cfg) return null;

  return createClient(cfg.url, cfg.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
