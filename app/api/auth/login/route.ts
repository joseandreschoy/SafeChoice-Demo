import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { buildAuthUser } from "@/app/lib/server/auth";
import { loginSchema } from "@/app/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = loginSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

    if (error) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unable to load account." }, { status: 401 });
    }

    const authUser = await buildAuthUser(user.id);

    if (!authUser || authUser.role !== payload.role) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: `This account is not registered as a ${payload.role}.` },
        { status: 403 },
      );
    }

    return NextResponse.json(authUser);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to sign in.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
