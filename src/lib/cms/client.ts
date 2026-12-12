import { createClient } from "@supabase/supabase-js";
import {
  getCatalogueConfig,
  requireSupabasePublicConfig,
} from "@/lib/config/supabase";

export function requireCatalogueConfig() {
  return getCatalogueConfig() ?? requireSupabasePublicConfig();
}

/** Public, session-free reads. Privileged credentials never enter this module. */
export function createPublicSupabaseClient() {
  const { url, publishableKey } = requireCatalogueConfig();
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
