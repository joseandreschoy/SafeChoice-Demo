import { NextResponse } from "next/server";
import { requireRole } from "@/app/lib/server/auth";
import {
  getPatientPrescriptionHistory,
  upsertPatientPrescription,
} from "@/app/lib/server/repositories";
import { prescriptionMutationSchema } from "@/app/lib/validation";

export async function GET() {
  try {
    const access = await requireRole("patient");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(await getPatientPrescriptionHistory(access.user.id));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load prescription history.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const access = await requireRole("patient");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = prescriptionMutationSchema.parse(await request.json());
    const prescription = await upsertPatientPrescription(
      access.user.id,
      payload.treatmentId,
      payload.action,
    );

    return NextResponse.json(prescription);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update prescription.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
