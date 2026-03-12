import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { buildAuthUser } from "@/app/lib/server/auth";
import { isEmailTaken } from "@/app/lib/server/repositories";
import { registerPatientSchema } from "@/app/lib/validation";

export async function POST(request: Request) {
  let createdUserId: string | null = null;

  try {
    const payload = registerPatientSchema.parse(await request.json());

    if (await isEmailTaken(payload.email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: createdUser, error: createUserError } =
      await supabaseAdmin.auth.admin.createUser({
        email: payload.email,
        password: payload.password,
        email_confirm: true,
        user_metadata: {
          role: "patient",
          name: payload.name,
        },
      });

    if (createUserError || !createdUser.user) {
      throw createUserError || new Error("Unable to create account.");
    }

    createdUserId = createdUser.user.id;

    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      id: createdUser.user.id,
      role: "patient",
      full_name: payload.name,
      email: payload.email,
    });

    if (profileError) {
      throw profileError;
    }

    const { error: patientProfileError } = await supabaseAdmin
      .from("patient_profiles")
      .insert({
        user_id: createdUser.user.id,
      });

    if (patientProfileError) {
      throw patientProfileError;
    }

    const supabase = await createSupabaseServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

    if (signInError) {
      throw signInError;
    }

    const authUser = await buildAuthUser(createdUser.user.id);

    if (!authUser) {
      throw new Error("Unable to load account.");
    }

    return NextResponse.json(authUser, { status: 201 });
  } catch (error) {
    if (createdUserId) {
      const supabaseAdmin = getSupabaseAdmin();
      await supabaseAdmin.auth.admin.deleteUser(createdUserId);
    }

    const message = error instanceof Error ? error.message : "Unable to register patient.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
