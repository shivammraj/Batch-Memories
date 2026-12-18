import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./env";

/**
 * Cookie-free public Supabase client for public-read queries (approved memories,
 * published chapters, campus hotspots, aggregated ballots).
 */
export function createPublicSupabaseClient() {
  const cfg = getSupabasePublicConfig();
  if (!cfg) return null;

  return createClient(cfg.url, cfg.anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
