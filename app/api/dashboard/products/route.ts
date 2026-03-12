import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { requireRole } from "@/app/lib/server/auth";
import {
  getDashboardData,
  getTreatmentForMutation,
} from "@/app/lib/server/repositories";
import { createProductSchema } from "@/app/lib/validation";

export async function POST(request: Request) {
  try {
    const access = await requireRole("dermatologist");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = createProductSchema.parse(await request.json());
    const treatment = await getTreatmentForMutation(payload.treatmentId);

    if (!treatment || treatment.dermatologist_user_id !== access.user.id) {
      return NextResponse.json({ error: "Treatment not found." }, { status: 404 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin.from("treatment_products").insert({
      treatment_id: payload.treatmentId,
      name: payload.name,
      description: payload.description,
      link: payload.link,
    });

    if (error) {
      throw error;
    }

    return NextResponse.json(await getDashboardData(access.user.id), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to add product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
