const readEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

export const getPublicSupabaseEnv = () => ({
  supabaseUrl: readEnv("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
});

export const getSupabaseServiceRoleKey = () =>
  readEnv("SUPABASE_SERVICE_ROLE_KEY");
