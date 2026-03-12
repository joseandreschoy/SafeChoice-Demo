import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { buildAuthUser } from "@/app/lib/server/auth";
import { getCatalogTreatments } from "@/app/lib/server/repositories";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const authUser = user ? await buildAuthUser(user.id) : null;
    const treatments = await getCatalogTreatments(
      {
        condition: searchParams.get("condition") || undefined,
        skinType: searchParams.get("skinType") || undefined,
        severity: searchParams.get("severity") || undefined,
      },
      authUser?.role === "patient" ? authUser.id : undefined,
    );

    return NextResponse.json(treatments);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load treatments.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
