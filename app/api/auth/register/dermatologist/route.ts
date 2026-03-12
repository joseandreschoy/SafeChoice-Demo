import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { buildAuthUser } from "@/app/lib/server/auth";
import {
  findAvailableDermatologistSlug,
  isEmailTaken,
} from "@/app/lib/server/repositories";
import { createSlug, uploadPublicFile } from "@/app/lib/server/uploads";

interface EndorsedProductInput {
  name: string;
  description: string;
  category: string;
  link: string;
}

interface TreatmentProductInput {
  name: string;
  description: string;
  link: string;
}

interface TreatmentInput {
  title: string;
  description: string;
  condition: string;
  skinType: string;
  severity: string;
  pdfName: string;
  products: TreatmentProductInput[];
}

const parseJsonField = <T,>(value: FormDataEntryValue | null, fallback: T): T => {
  if (typeof value !== "string" || value.trim().length === 0) {
    return fallback;
  }

  return JSON.parse(value) as T;
};

export async function POST(request: Request) {
  let createdUserId: string | null = null;

  try {
    const formData = await request.formData();
    const name = `${formData.get("name") || ""}`.trim();
    const email = `${formData.get("email") || ""}`.trim().toLowerCase();
    const password = `${formData.get("password") || ""}`;
    const specialty = `${formData.get("specialty") || ""}`.trim();
    const bio = `${formData.get("bio") || ""}`.trim();
    const yearsExperience = Number(formData.get("yearsExperience") || 0);
    const credentials = parseJsonField<string[]>(formData.get("credentials"), []).filter(
      (value) => value.trim().length > 0,
    );
    const endorsedProducts = parseJsonField<EndorsedProductInput[]>(
      formData.get("endorsedProducts"),
      [],
    );
    const treatments = parseJsonField<TreatmentInput[]>(formData.get("treatments"), []);

    if (!name || !email || !password || !specialty || !bio || Number.isNaN(yearsExperience)) {
      return NextResponse.json(
        { error: "Please complete all required dermatologist fields." },
        { status: 400 },
      );
    }

    if (credentials.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one credential." },
        { status: 400 },
      );
    }

    if (await isEmailTaken(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: createdUser, error: createUserError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          role: "dermatologist",
          name,
        },
      });

    if (createUserError || !createdUser.user) {
      throw createUserError || new Error("Unable to create account.");
    }

    createdUserId = createdUser.user.id;

    const slug = await findAvailableDermatologistSlug(createSlug(name));
    const photoEntry = formData.get("photo");
    const photoUrl =
      photoEntry instanceof File && photoEntry.size > 0
        ? await uploadPublicFile({
            bucket: "dermatologist-assets",
            file: photoEntry,
            folder: slug,
            filenamePrefix: "profile-photo",
          })
        : null;

    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      id: createdUser.user.id,
      role: "dermatologist",
      full_name: name,
      email,
    });

    if (profileError) {
      throw profileError;
    }

    const { error: dermatologistProfileError } = await supabaseAdmin
      .from("dermatologist_profiles")
      .insert({
        user_id: createdUser.user.id,
        slug,
        specialty,
        bio,
        credentials,
        years_experience: yearsExperience,
        photo_url: photoUrl,
      });

    if (dermatologistProfileError) {
      throw dermatologistProfileError;
    }

    for (const [index, product] of endorsedProducts.entries()) {
      if (!product.name || !product.description || !product.category || !product.link) {
        continue;
      }

      const imageEntry = formData.get(`endorsedProductImage:${index}`);
      const imageUrl =
        imageEntry instanceof File && imageEntry.size > 0
          ? await uploadPublicFile({
              bucket: "dermatologist-assets",
              file: imageEntry,
              folder: slug,
              filenamePrefix: `endorsed-product-${index + 1}`,
            })
          : null;

      const { error: endorsedProductError } = await supabaseAdmin
        .from("endorsed_products")
        .insert({
          dermatologist_user_id: createdUser.user.id,
          name: product.name,
          description: product.description,
          category: product.category,
          link: product.link,
          image_url: imageUrl,
        });

      if (endorsedProductError) {
        throw endorsedProductError;
      }
    }

    for (const [index, treatment] of treatments.entries()) {
      if (
        !treatment.title ||
        !treatment.description ||
        !treatment.condition ||
        !treatment.skinType ||
        !treatment.severity
      ) {
        continue;
      }

      const pdfEntry = formData.get(`treatmentPdf:${index}`);

      if (!(pdfEntry instanceof File) || pdfEntry.size === 0) {
        continue;
      }

      const pdfUrl = await uploadPublicFile({
        bucket: "treatment-documents",
        file: pdfEntry,
        folder: slug,
        filenamePrefix: `treatment-${index + 1}`,
      });

      const { data: insertedTreatment, error: treatmentError } = await supabaseAdmin
        .from("treatments")
        .insert({
          dermatologist_user_id: createdUser.user.id,
          title: treatment.title,
          description: treatment.description,
          pdf_url: pdfUrl,
          pdf_name: treatment.pdfName || pdfEntry.name,
          condition: treatment.condition,
          skin_type: treatment.skinType,
          severity: treatment.severity,
        })
        .select("id")
        .single<{ id: string }>();

      if (treatmentError || !insertedTreatment) {
        throw treatmentError || new Error("Unable to create treatment.");
      }

      const validProducts = treatment.products.filter(
        (product) => product.name && product.description && product.link,
      );

      if (validProducts.length === 0) {
        continue;
      }

      const { error: productError } = await supabaseAdmin.from("treatment_products").insert(
        validProducts.map((product) => ({
          treatment_id: insertedTreatment.id,
          name: product.name,
          description: product.description,
          link: product.link,
        })),
      );

      if (productError) {
        throw productError;
      }
    }

    const supabase = await createSupabaseServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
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

    const message =
      error instanceof Error ? error.message : "Unable to register dermatologist.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
