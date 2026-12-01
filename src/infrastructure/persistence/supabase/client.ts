import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseAdminConfig,
  type SupabaseAdminConfig,
} from "../../config/env.js";

export function createSupabaseAdminClient(
  config: SupabaseAdminConfig = getSupabaseAdminConfig(),
): SupabaseClient {
  return createClient(config.url, config.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
