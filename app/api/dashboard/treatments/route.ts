import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { requireRole } from "@/app/lib/server/auth";
import { getDashboardData } from "@/app/lib/server/repositories";
import { uploadPublicFile } from "@/app/lib/server/uploads";
import { createTreatmentSchema } from "@/app/lib/validation";

export async function POST(request: Request) {
  try {
    const access = await requireRole("dermatologist");

    if (access.error || !access.user || !access.authUser?.dermatologistId) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const payload = createTreatmentSchema.parse({
      title: formData.get("title"),
      description: formData.get("description"),
      condition: formData.get("condition"),
      skinType: formData.get("skinType"),
      severity: formData.get("severity"),
    });
    const pdfEntry = formData.get("pdf");

    if (!(pdfEntry instanceof File) || pdfEntry.size === 0) {
      return NextResponse.json({ error: "Treatment PDF is required." }, { status: 400 });
    }

    const pdfUrl = await uploadPublicFile({
      bucket: "treatment-documents",
      file: pdfEntry,
      folder: access.authUser.dermatologistId,
      filenamePrefix: payload.title,
    });
    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin.from("treatments").insert({
      dermatologist_user_id: access.user.id,
      title: payload.title,
      description: payload.description,
      condition: payload.condition,
      skin_type: payload.skinType,
      severity: payload.severity,
      pdf_url: pdfUrl,
      pdf_name: pdfEntry.name,
    });

    if (error) {
      throw error;
    }

    return NextResponse.json(await getDashboardData(access.user.id), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create treatment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
