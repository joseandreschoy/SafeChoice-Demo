"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseEnv } from "@/app/lib/env";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export const getSupabaseBrowserClient = () => {
  if (!browserClient) {
    const env = getPublicSupabaseEnv();
    if (!env.supabaseUrl || !env.supabaseAnonKey) {
      throw new Error("Supabase environment variables are not configured. This app is running in demo mode.");
    }
    browserClient = createBrowserClient(env.supabaseUrl, env.supabaseAnonKey);
  }

  return browserClient;
};
