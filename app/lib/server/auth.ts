import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import type { AuthUser, UserRole } from "@/app/lib/types";

interface ProfileRow {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
}

interface DermatologistProfileRow {
  user_id: string;
  slug: string;
}

const unauthorized = () =>
  NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export const buildAuthUser = async (userId: string): Promise<AuthUser | null> => {
  const supabaseAdmin = getSupabaseAdmin();
  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id, role, full_name, email")
    .eq("id", userId)
    .maybeSingle<ProfileRow>();

  if (profileError) {
    throw profileError;
  }

  if (!profile) {
    return null;
  }

  let dermatologistId: string | null = null;

  if (profile.role === "dermatologist") {
    const { data: dermatologistProfile, error: dermatologistProfileError } =
      await supabaseAdmin
        .from("dermatologist_profiles")
        .select("user_id, slug")
        .eq("user_id", userId)
        .maybeSingle<DermatologistProfileRow>();

    if (dermatologistProfileError) {
      throw dermatologistProfileError;
    }

    dermatologistId = dermatologistProfile?.slug ?? null;
  }

  return {
    id: profile.id,
    name: profile.full_name,
    email: profile.email,
    role: profile.role,
    dermatologistId,
  };
};

export const requireAuthenticatedUser = async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { error: unauthorized(), user: null };
  }

  return { error: null, user };
};

export const requireRole = async (role: UserRole) => {
  const authenticated = await requireAuthenticatedUser();

  if (authenticated.error || !authenticated.user) {
    return {
      error: authenticated.error,
      user: null,
      authUser: null,
    };
  }

  const authUser = await buildAuthUser(authenticated.user.id);

  if (!authUser || authUser.role !== role) {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      user: null,
      authUser: null,
    };
  }

  return {
    error: null,
    user: authenticated.user,
    authUser,
  };
};
