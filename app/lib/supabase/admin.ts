import { createClient } from "@supabase/supabase-js";
import { getPublicSupabaseEnv, getSupabaseServiceRoleKey } from "@/app/lib/env";

let adminClient: ReturnType<typeof createClient<any>> | undefined;

export const getSupabaseAdmin = () => {
  if (!adminClient) {
    const env = getPublicSupabaseEnv();
    const serviceRoleKey = getSupabaseServiceRoleKey();
    adminClient = createClient<any>(env.supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return adminClient;
};
