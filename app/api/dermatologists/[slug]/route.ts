import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { buildAuthUser } from "@/app/lib/server/auth";
import { getDermatologistLanding } from "@/app/lib/server/repositories";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

export async function GET(_: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const authUser = user ? await buildAuthUser(user.id) : null;
    const landing = await getDermatologistLanding(
      slug,
      authUser?.role === "patient" ? authUser.id : undefined,
    );

    if (!landing) {
      return NextResponse.json({ error: "Dermatologist not found." }, { status: 404 });
    }

    return NextResponse.json(landing);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load dermatologist.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
