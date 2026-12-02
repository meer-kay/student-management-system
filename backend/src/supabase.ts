import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "./env.js";
import { AppError } from "./errors.js";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const env = getEnv();

  if (!env.url || !env.key) {
    throw new AppError(
      "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to backend/.env.",
      503,
    );
  }

  if (!client) {
    client = createClient(env.url, env.key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return client;
}
