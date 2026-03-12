import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { requireRole } from "@/app/lib/server/auth";
import {
  getDashboardData,
  getTreatmentForMutation,
} from "@/app/lib/server/repositories";

interface RouteContext {
  params: Promise<{
    treatmentId: string;
  }>;
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const access = await requireRole("dermatologist");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { treatmentId } = await context.params;
    const treatment = await getTreatmentForMutation(treatmentId);

    if (!treatment || treatment.dermatologist_user_id !== access.user.id) {
      return NextResponse.json({ error: "Treatment not found." }, { status: 404 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin
      .from("treatments")
      .delete()
      .eq("id", treatmentId)
      .eq("dermatologist_user_id", access.user.id);

    if (error) {
      throw error;
    }

    return NextResponse.json(await getDashboardData(access.user.id));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete treatment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
