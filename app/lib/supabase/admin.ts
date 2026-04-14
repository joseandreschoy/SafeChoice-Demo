import { createClient } from "@supabase/supabase-js";
import { getPublicSupabaseEnv, getSupabaseServiceRoleKey } from "@/app/lib/env";

let adminClient: ReturnType<typeof createClient<any>> | undefined;

export const getSupabaseAdmin = () => {
  if (!adminClient) {
    const env = getPublicSupabaseEnv();
    const serviceRoleKey = getSupabaseServiceRoleKey();
    if (!env.supabaseUrl || !serviceRoleKey) {
      throw new Error("Supabase environment variables are not configured. This app is running in demo mode.");
    }
    adminClient = createClient<any>(env.supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return adminClient;
};
