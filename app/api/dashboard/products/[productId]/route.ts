import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { requireRole } from "@/app/lib/server/auth";
import { getDashboardData } from "@/app/lib/server/repositories";

interface ProductRow {
  id: string;
  treatment_id: string;
}

interface TreatmentOwnerRow {
  dermatologist_user_id: string;
}

interface RouteContext {
  params: Promise<{
    productId: string;
  }>;
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const access = await requireRole("dermatologist");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId } = await context.params;
    const supabaseAdmin = getSupabaseAdmin();
    const { data: product, error: productError } = await supabaseAdmin
      .from("treatment_products")
      .select("id, treatment_id")
      .eq("id", productId)
      .maybeSingle<ProductRow>();

    if (productError) {
      throw productError;
    }

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const { data: treatment, error: treatmentError } = await supabaseAdmin
      .from("treatments")
      .select("dermatologist_user_id")
      .eq("id", product.treatment_id)
      .maybeSingle<TreatmentOwnerRow>();

    if (treatmentError) {
      throw treatmentError;
    }

    if (!treatment || treatment.dermatologist_user_id !== access.user.id) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const { error } = await supabaseAdmin
      .from("treatment_products")
      .delete()
      .eq("id", productId);

    if (error) {
      throw error;
    }

    return NextResponse.json(await getDashboardData(access.user.id));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
