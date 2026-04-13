import { NextResponse } from "next/server";
import { basketMutationSchema } from "@/app/lib/validation";
import { requireRole } from "@/app/lib/server/auth";
import {
  addPatientBasketItem,
  getPatientBasket,
  removePatientBasketItem,
} from "@/app/lib/server/repositories";

export async function GET() {
  try {
    const access = await requireRole("patient");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(await getPatientBasket(access.user.id));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load basket.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const access = await requireRole("patient");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = basketMutationSchema.parse(await request.json());
    const item = await addPatientBasketItem(
      access.user.id,
      payload.productType,
      payload.productId,
    );

    return NextResponse.json(item);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to add product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const access = await requireRole("patient");

    if (access.error || !access.user) {
      return access.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = basketMutationSchema.parse(await request.json());
    await removePatientBasketItem(access.user.id, payload.productType, payload.productId);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to remove product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
