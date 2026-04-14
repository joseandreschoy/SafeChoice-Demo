const readEnv = (name: string): string => {
  return process.env[name] ?? "";
};

export const getPublicSupabaseEnv = () => ({
  supabaseUrl: readEnv("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
});

export const getSupabaseServiceRoleKey = () => readEnv("SUPABASE_SERVICE_ROLE_KEY");
