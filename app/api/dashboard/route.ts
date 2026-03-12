import { NextResponse } from "next/server";
import { getDashboardData } from "@/app/lib/server/repositories";
import { requireRole } from "@/app/lib/server/auth";

export async function GET() {
  try {
    const access = await requireRole("dermatologist");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dashboard = await getDashboardData(access.user.id);
    return NextResponse.json(dashboard);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load dashboard.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
