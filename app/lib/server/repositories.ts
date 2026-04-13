import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import type {
  BasketItem,
  BasketProductType,
  CatalogFilters,
  CatalogTreatment,
  DashboardData,
  Dermatologist,
  DermatologistLandingData,
  EndorsedProduct,
  PatientPrescription,
  PatientPrescriptionHistory,
  PatientPrescriptionHistoryItem,
  Product,
  Treatment,
} from "@/app/lib/types";
import { buildAuthUser } from "@/app/lib/server/auth";

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  role: "dermatologist" | "patient";
  created_at: string;
}

interface DermatologistProfileRow {
  user_id: string;
  slug: string;
  specialty: string;
  bio: string;
  credentials: string[] | null;
  years_experience: number | null;
  photo_url: string | null;
  created_at: string;
}

interface EndorsedProductRow {
  id: string;
  dermatologist_user_id: string;
  name: string;
  description: string;
  category: string;
  link: string;
  image_url: string | null;
}

interface TreatmentRow {
  id: string;
  dermatologist_user_id: string;
  title: string;
  description: string;
  pdf_url: string;
  pdf_name: string;
  condition: string;
  skin_type: string;
  severity: string;
  created_at: string;
}

interface TreatmentProductRow {
  id: string;
  treatment_id: string;
  name: string;
  description: string;
  link: string;
  created_at: string;
}

interface PatientPrescriptionRow {
  id: string;
  patient_user_id: string;
  treatment_id: string;
  status: "saved" | "utilized";
  saved_at: string;
  utilized_at: string | null;
  updated_at: string;
}

interface PatientBasketItemRow {
  id: string;
  patient_user_id: string;
  treatment_product_id: string | null;
  endorsed_product_id: string | null;
  quantity: number;
  created_at: string;
  updated_at: string;
}

const DEFAULT_PHOTO_URL = "/default-profile.svg";
const DEFAULT_PRODUCT_IMAGE_URL = "/default-product.svg";

const mapProducts = (rows: TreatmentProductRow[]): Product[] =>
  rows.map((row) => ({
    id: row.id,
    treatmentId: row.treatment_id,
    name: row.name,
    description: row.description,
    link: row.link,
    createdAt: row.created_at,
  }));

const mapPrescription = (
  row: PatientPrescriptionRow,
  treatment: Treatment,
): PatientPrescription => ({
  id: row.id,
  patientId: row.patient_user_id,
  treatmentId: row.treatment_id,
  dermatologistId: treatment.dermatologistId,
  status: row.status,
  savedAt: row.saved_at,
  utilizedAt: row.utilized_at,
  updatedAt: row.updated_at,
});

const mapEndorsedProducts = (rows: EndorsedProductRow[]): EndorsedProduct[] =>
  rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    link: row.link,
    imageUrl: row.image_url || DEFAULT_PRODUCT_IMAGE_URL,
  }));

const getBasketProductReference = (
  productType: BasketProductType,
  productId: string,
) =>
  productType === "treatment"
    ? { treatment_product_id: productId, endorsed_product_id: null }
    : { treatment_product_id: null, endorsed_product_id: productId };

const mapDermatologist = (
  profile: ProfileRow,
  dermatologistProfile: DermatologistProfileRow,
  endorsedProducts: EndorsedProduct[],
): Dermatologist => ({
  id: dermatologistProfile.slug,
  name: profile.full_name,
  specialty: dermatologistProfile.specialty,
  email: profile.email,
  bio: dermatologistProfile.bio,
  credentials: dermatologistProfile.credentials ?? [],
  yearsExperience: dermatologistProfile.years_experience ?? 0,
  photoUrl: dermatologistProfile.photo_url || DEFAULT_PHOTO_URL,
  endorsedProducts,
  createdAt: dermatologistProfile.created_at,
});

const mapTreatment = (row: TreatmentRow, dermatologistSlug: string): Treatment => ({
  id: row.id,
  dermatologistId: dermatologistSlug,
  title: row.title,
  description: row.description,
  pdfUrl: row.pdf_url,
  pdfName: row.pdf_name,
  condition: row.condition,
  skinType: row.skin_type,
  severity: row.severity,
  createdAt: row.created_at,
});

const fetchProfilesByIds = async (ids: string[]) => {
  const supabaseAdmin = getSupabaseAdmin();
  if (ids.length === 0) {
    return new Map<string, ProfileRow>();
  }

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .in("id", ids)
    .returns<ProfileRow[]>();

  if (error) {
    throw error;
  }

  return new Map(data.map((row) => [row.id, row]));
};

const fetchDermatologistProfilesByUserIds = async (userIds: string[]) => {
  const supabaseAdmin = getSupabaseAdmin();
  if (userIds.length === 0) {
    return new Map<string, DermatologistProfileRow>();
  }

  const { data, error } = await supabaseAdmin
    .from("dermatologist_profiles")
    .select(
      "user_id, slug, specialty, bio, credentials, years_experience, photo_url, created_at",
    )
    .in("user_id", userIds)
    .returns<DermatologistProfileRow[]>();

  if (error) {
    throw error;
  }

  return new Map(data.map((row) => [row.user_id, row]));
};

const fetchEndorsedProductsByUserIds = async (userIds: string[]) => {
  const supabaseAdmin = getSupabaseAdmin();
  if (userIds.length === 0) {
    return new Map<string, EndorsedProduct[]>();
  }

  const { data, error } = await supabaseAdmin
    .from("endorsed_products")
    .select("id, dermatologist_user_id, name, description, category, link, image_url")
    .in("dermatologist_user_id", userIds)
    .returns<EndorsedProductRow[]>();

  if (error) {
    throw error;
  }

  const grouped = new Map<string, EndorsedProduct[]>();

  data.forEach((row) => {
    const current = grouped.get(row.dermatologist_user_id) ?? [];
    current.push(...mapEndorsedProducts([row]));
    grouped.set(row.dermatologist_user_id, current);
  });

  return grouped;
};

const fetchProductsByTreatmentIds = async (treatmentIds: string[]) => {
  const supabaseAdmin = getSupabaseAdmin();
  if (treatmentIds.length === 0) {
    return new Map<string, Product[]>();
  }

  const { data, error } = await supabaseAdmin
    .from("treatment_products")
    .select("id, treatment_id, name, description, link, created_at")
    .in("treatment_id", treatmentIds)
    .returns<TreatmentProductRow[]>();

  if (error) {
    throw error;
  }

  const grouped = new Map<string, Product[]>();

  data.forEach((row) => {
    const current = grouped.get(row.treatment_id) ?? [];
    current.push(...mapProducts([row]));
    grouped.set(row.treatment_id, current);
  });

  return grouped;
};

const fetchProductsByIds = async (productIds: string[]) => {
  const supabaseAdmin = getSupabaseAdmin();
  if (productIds.length === 0) {
    return new Map<string, TreatmentProductRow>();
  }

  const { data, error } = await supabaseAdmin
    .from("treatment_products")
    .select("id, treatment_id, name, description, link, created_at")
    .in("id", productIds)
    .returns<TreatmentProductRow[]>();

  if (error) {
    throw error;
  }

  return new Map(data.map((row) => [row.id, row]));
};

const fetchEndorsedProductsByIds = async (productIds: string[]) => {
  const supabaseAdmin = getSupabaseAdmin();
  if (productIds.length === 0) {
    return new Map<string, EndorsedProductRow>();
  }

  const { data, error } = await supabaseAdmin
    .from("endorsed_products")
    .select("id, dermatologist_user_id, name, description, category, link, image_url")
    .in("id", productIds)
    .returns<EndorsedProductRow[]>();

  if (error) {
    throw error;
  }

  return new Map(data.map((row) => [row.id, row]));
};

const fetchTreatmentsByIds = async (treatmentIds: string[]) => {
  const supabaseAdmin = getSupabaseAdmin();
  if (treatmentIds.length === 0) {
    return new Map<string, TreatmentRow>();
  }

  const { data, error } = await supabaseAdmin
    .from("treatments")
    .select(
      "id, dermatologist_user_id, title, description, pdf_url, pdf_name, condition, skin_type, severity, created_at",
    )
    .in("id", treatmentIds)
    .returns<TreatmentRow[]>();

  if (error) {
    throw error;
  }

  return new Map(data.map((row) => [row.id, row]));
};

const mapBasketItems = async (rows: PatientBasketItemRow[]): Promise<BasketItem[]> => {
  const treatmentProductIds = rows
    .map((row) => row.treatment_product_id)
    .filter((id): id is string => Boolean(id));
  const endorsedProductIds = rows
    .map((row) => row.endorsed_product_id)
    .filter((id): id is string => Boolean(id));

  const [treatmentProducts, endorsedProducts] = await Promise.all([
    fetchProductsByIds(treatmentProductIds),
    fetchEndorsedProductsByIds(endorsedProductIds),
  ]);
  const treatmentIds = Array.from(
    new Set(
      Array.from(treatmentProducts.values()).map((product) => product.treatment_id),
    ),
  );
  const treatmentRows = await fetchTreatmentsByIds(treatmentIds);
  const dermatologistUserIds = Array.from(
    new Set([
      ...Array.from(treatmentRows.values()).map((row) => row.dermatologist_user_id),
      ...Array.from(endorsedProducts.values()).map((row) => row.dermatologist_user_id),
    ]),
  );
  const dermatologistMap = await buildDermatologistMap(dermatologistUserIds);

  return rows.flatMap<BasketItem>((row) => {
    if (row.treatment_product_id) {
      const product = treatmentProducts.get(row.treatment_product_id);
      const treatment = product ? treatmentRows.get(product.treatment_id) : undefined;
      const dermatologist = treatment
        ? dermatologistMap.get(treatment.dermatologist_user_id)
        : undefined;

      if (!product || !treatment || !dermatologist) {
        return [];
      }

      return [
        {
          id: row.id,
          patientId: row.patient_user_id,
          productId: product.id,
          productType: "treatment" as const,
          name: product.name,
          description: product.description,
          link: product.link,
          category: null,
          imageUrl: null,
          treatmentId: treatment.id,
          treatmentTitle: treatment.title,
          dermatologistId: dermatologist.id,
          dermatologistName: dermatologist.name,
          quantity: row.quantity,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        },
      ];
    }

    if (row.endorsed_product_id) {
      const product = endorsedProducts.get(row.endorsed_product_id);
      const dermatologist = product
        ? dermatologistMap.get(product.dermatologist_user_id)
        : undefined;

      if (!product || !dermatologist) {
        return [];
      }

      return [
        {
          id: row.id,
          patientId: row.patient_user_id,
          productId: product.id,
          productType: "endorsed" as const,
          name: product.name,
          description: product.description,
          link: product.link,
          category: product.category,
          imageUrl: product.image_url || DEFAULT_PRODUCT_IMAGE_URL,
          treatmentId: null,
          treatmentTitle: null,
          dermatologistId: dermatologist.id,
          dermatologistName: dermatologist.name,
          quantity: row.quantity,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        },
      ];
    }

    return [];
  });
};

const fetchTreatments = async (filters?: CatalogFilters, dermatologistUserId?: string) => {
  const supabaseAdmin = getSupabaseAdmin();
  let query = supabaseAdmin
    .from("treatments")
    .select(
      "id, dermatologist_user_id, title, description, pdf_url, pdf_name, condition, skin_type, severity, created_at",
    )
    .order("created_at", { ascending: false });

  if (filters?.condition && filters.condition !== "all") {
    query = query.eq("condition", filters.condition);
  }

  if (filters?.skinType && filters.skinType !== "all") {
    query = query.eq("skin_type", filters.skinType);
  }

  if (filters?.severity && filters.severity !== "all") {
    query = query.eq("severity", filters.severity);
  }

  if (dermatologistUserId) {
    query = query.eq("dermatologist_user_id", dermatologistUserId);
  }

  const { data, error } = await query.returns<TreatmentRow[]>();

  if (error) {
    throw error;
  }

  return data;
};

const buildDermatologistMap = async (userIds: string[]) => {
  const [profiles, dermatologistProfiles, endorsedProducts] = await Promise.all([
    fetchProfilesByIds(userIds),
    fetchDermatologistProfilesByUserIds(userIds),
    fetchEndorsedProductsByUserIds(userIds),
  ]);

  const dermatologistByUserId = new Map<string, Dermatologist>();

  userIds.forEach((userId) => {
    const profile = profiles.get(userId);
    const dermatologistProfile = dermatologistProfiles.get(userId);

    if (!profile || !dermatologistProfile) {
      return;
    }

    dermatologistByUserId.set(
      userId,
      mapDermatologist(
        profile,
        dermatologistProfile,
        endorsedProducts.get(userId) ?? [],
      ),
    );
  });

  return dermatologistByUserId;
};

export const getCatalogTreatments = async (
  filters?: CatalogFilters,
  patientUserId?: string,
): Promise<CatalogTreatment[]> => {
  const supabaseAdmin = getSupabaseAdmin();
  const treatments = await fetchTreatments(filters);
  const dermatologistUserIds = Array.from(
    new Set(treatments.map((treatment) => treatment.dermatologist_user_id)),
  );
  const treatmentIds = treatments.map((treatment) => treatment.id);
  const [dermatologistMap, productMap, patientPrescriptions] = await Promise.all([
    buildDermatologistMap(dermatologistUserIds),
    fetchProductsByTreatmentIds(treatmentIds),
    patientUserId
      ? supabaseAdmin
          .from("patient_prescriptions")
          .select(
            "id, patient_user_id, treatment_id, status, saved_at, utilized_at, updated_at",
          )
          .eq("patient_user_id", patientUserId)
          .in("treatment_id", treatmentIds)
          .returns<PatientPrescriptionRow[]>()
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (patientPrescriptions.error) {
    throw patientPrescriptions.error;
  }

  const prescriptionMap = new Map<string, PatientPrescriptionRow>(
    (patientPrescriptions.data ?? []).map((row) => [row.treatment_id, row]),
  );

  return treatments.flatMap((row) => {
    const dermatologist = dermatologistMap.get(row.dermatologist_user_id);

    if (!dermatologist) {
      return [];
    }

    const treatment = mapTreatment(row, dermatologist.id);
    const prescriptionRow = prescriptionMap.get(row.id);

    return [
      {
        ...treatment,
        dermatologist: {
          id: dermatologist.id,
          name: dermatologist.name,
          specialty: dermatologist.specialty,
          photoUrl: dermatologist.photoUrl,
        },
        products: productMap.get(row.id) ?? [],
        prescription: prescriptionRow ? mapPrescription(prescriptionRow, treatment) : null,
      },
    ];
  });
};

export const getDermatologistLanding = async (
  slug: string,
  patientUserId?: string,
): Promise<DermatologistLandingData | null> => {
  const supabaseAdmin = getSupabaseAdmin();
  const { data: dermatologistProfile, error: dermatologistProfileError } =
    await supabaseAdmin
      .from("dermatologist_profiles")
      .select(
        "user_id, slug, specialty, bio, credentials, years_experience, photo_url, created_at",
      )
      .eq("slug", slug)
      .maybeSingle<DermatologistProfileRow>();

  if (dermatologistProfileError) {
    throw dermatologistProfileError;
  }

  if (!dermatologistProfile) {
    return null;
  }

  const dermatologistMap = await buildDermatologistMap([dermatologistProfile.user_id]);
  const dermatologist = dermatologistMap.get(dermatologistProfile.user_id);

  if (!dermatologist) {
    return null;
  }

  const treatments = await getCatalogTreatments(undefined, patientUserId);

  return {
    dermatologist,
    treatments: treatments.filter(
      (treatment) => treatment.dermatologist.id === dermatologist.id,
    ),
  };
};

export const getDashboardData = async (userId: string): Promise<DashboardData> => {
  const currentUser = await buildAuthUser(userId);

  if (!currentUser || currentUser.role !== "dermatologist") {
    throw new Error("Dermatologist account not found.");
  }

  const dermatologistMap = await buildDermatologistMap([userId]);
  const dermatologist = dermatologistMap.get(userId);

  if (!dermatologist) {
    throw new Error("Dermatologist profile not found.");
  }

  const treatmentRows = await fetchTreatments(undefined, userId);
  const productMap = await fetchProductsByTreatmentIds(
    treatmentRows.map((row) => row.id),
  );

  return {
    currentUser,
    dermatologist,
    treatments: treatmentRows.map((row) => ({
      ...mapTreatment(row, dermatologist.id),
      products: productMap.get(row.id) ?? [],
    })),
  };
};

export const getPatientPrescriptionHistory = async (
  patientUserId: string,
): Promise<PatientPrescriptionHistory> => {
  const supabaseAdmin = getSupabaseAdmin();
  const currentUser = await buildAuthUser(patientUserId);

  if (!currentUser || currentUser.role !== "patient") {
    throw new Error("Patient account not found.");
  }

  const { data: rows, error } = await supabaseAdmin
    .from("patient_prescriptions")
    .select(
      "id, patient_user_id, treatment_id, status, saved_at, utilized_at, updated_at",
    )
    .eq("patient_user_id", patientUserId)
    .order("updated_at", { ascending: false })
    .returns<PatientPrescriptionRow[]>();

  if (error) {
    throw error;
  }

  const treatmentRows = await fetchTreatments();
  const dermatologistUserIds = Array.from(
    new Set(treatmentRows.map((treatment) => treatment.dermatologist_user_id)),
  );
  const dermatologistMap = await buildDermatologistMap(dermatologistUserIds);
  const treatmentById = new Map<string, Treatment>();
  const treatmentOwnerById = new Map<string, string>();

  treatmentRows.forEach((row) => {
    const dermatologist = dermatologistMap.get(row.dermatologist_user_id);

    if (!dermatologist) {
      return;
    }

    treatmentById.set(row.id, mapTreatment(row, dermatologist.id));
    treatmentOwnerById.set(row.id, row.dermatologist_user_id);
  });

  const productMap = await fetchProductsByTreatmentIds(rows.map((row) => row.treatment_id));

  const items: PatientPrescriptionHistoryItem[] = rows.map((row) => {
    const treatment = treatmentById.get(row.treatment_id);
    const dermatologistName =
      dermatologistMap.get(treatmentOwnerById.get(row.treatment_id) ?? "")?.name ||
      "Unknown dermatologist";

    return {
      record: treatment
        ? mapPrescription(row, treatment)
        : {
            id: row.id,
            patientId: row.patient_user_id,
            treatmentId: row.treatment_id,
            dermatologistId: "",
            status: row.status,
            savedAt: row.saved_at,
            utilizedAt: row.utilized_at,
            updatedAt: row.updated_at,
          },
      treatment,
      products: productMap.get(row.treatment_id) ?? [],
      dermatologistName,
    };
  });

  return {
    currentUser,
    items,
    basketItems: await getPatientBasketItems(patientUserId),
  };
};

export const getPatientBasketItems = async (patientUserId: string): Promise<BasketItem[]> => {
  const supabaseAdmin = getSupabaseAdmin();

  const { data, error } = await supabaseAdmin
    .from("patient_basket_items")
    .select(
      "id, patient_user_id, treatment_product_id, endorsed_product_id, quantity, created_at, updated_at",
    )
    .eq("patient_user_id", patientUserId)
    .order("updated_at", { ascending: false })
    .returns<PatientBasketItemRow[]>();

  if (error) {
    throw error;
  }

  return mapBasketItems(data);
};

export const getPatientBasket = async (patientUserId: string) => {
  const currentUser = await buildAuthUser(patientUserId);

  if (!currentUser || currentUser.role !== "patient") {
    throw new Error("Patient account not found.");
  }

  return {
    currentUser,
    items: await getPatientBasketItems(patientUserId),
  };
};

export const addPatientBasketItem = async (
  patientUserId: string,
  productType: BasketProductType,
  productId: string,
) => {
  const supabaseAdmin = getSupabaseAdmin();
  const productMap =
    productType === "treatment"
      ? await fetchProductsByIds([productId])
      : await fetchEndorsedProductsByIds([productId]);

  if (!productMap.has(productId)) {
    throw new Error("Product not found.");
  }

  let existingQuery = supabaseAdmin
    .from("patient_basket_items")
    .select(
      "id, patient_user_id, treatment_product_id, endorsed_product_id, quantity, created_at, updated_at",
    )
    .eq("patient_user_id", patientUserId);

  existingQuery =
    productType === "treatment"
      ? existingQuery.eq("treatment_product_id", productId)
      : existingQuery.eq("endorsed_product_id", productId);

  const { data: existing, error: existingError } =
    await existingQuery.maybeSingle<PatientBasketItemRow>();

  if (existingError) {
    throw existingError;
  }

  const now = new Date().toISOString();

  if (existing) {
    const { data: updated, error: updateError } = await supabaseAdmin
      .from("patient_basket_items")
      .update({
        quantity: existing.quantity,
        updated_at: now,
      })
      .eq("id", existing.id)
      .select(
        "id, patient_user_id, treatment_product_id, endorsed_product_id, quantity, created_at, updated_at",
      )
      .single<PatientBasketItemRow>();

    if (updateError) {
      throw updateError;
    }

    const [item] = await mapBasketItems([updated]);
    return item;
  }

  const { data: created, error: createError } = await supabaseAdmin
    .from("patient_basket_items")
    .insert({
      patient_user_id: patientUserId,
      ...getBasketProductReference(productType, productId),
      quantity: 1,
      created_at: now,
      updated_at: now,
    })
    .select(
      "id, patient_user_id, treatment_product_id, endorsed_product_id, quantity, created_at, updated_at",
    )
    .single<PatientBasketItemRow>();

  if (createError) {
    throw createError;
  }

  const [item] = await mapBasketItems([created]);
  return item;
};

export const removePatientBasketItem = async (
  patientUserId: string,
  productType: BasketProductType,
  productId: string,
) => {
  const supabaseAdmin = getSupabaseAdmin();
  let query = supabaseAdmin
    .from("patient_basket_items")
    .delete()
    .eq("patient_user_id", patientUserId);

  query =
    productType === "treatment"
      ? query.eq("treatment_product_id", productId)
      : query.eq("endorsed_product_id", productId);

  const { error } = await query;

  if (error) {
    throw error;
  }
};

export const isEmailTaken = async (email: string) => {
  const supabaseAdmin = getSupabaseAdmin();
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .limit(1);

  if (error) {
    throw error;
  }

  return data.length > 0;
};

export const findAvailableDermatologistSlug = async (baseSlug: string) => {
  const supabaseAdmin = getSupabaseAdmin();

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`;
    const { data, error } = await supabaseAdmin
      .from("dermatologist_profiles")
      .select("slug")
      .eq("slug", candidate)
      .maybeSingle<{ slug: string }>();

    if (error) {
      throw error;
    }

    if (!data) {
      return candidate;
    }
  }

  throw new Error("Unable to allocate a unique dermatologist URL.");
};

export const getTreatmentForMutation = async (treatmentId: string) => {
  const supabaseAdmin = getSupabaseAdmin();
  const { data, error } = await supabaseAdmin
    .from("treatments")
    .select(
      "id, dermatologist_user_id, title, description, pdf_url, pdf_name, condition, skin_type, severity, created_at",
    )
    .eq("id", treatmentId)
    .maybeSingle<TreatmentRow>();

  if (error) {
    throw error;
  }

  return data;
};

export const upsertPatientPrescription = async (
  patientUserId: string,
  treatmentId: string,
  action: "save" | "utilize",
) => {
  const supabaseAdmin = getSupabaseAdmin();
  const treatmentRow = await getTreatmentForMutation(treatmentId);

  if (!treatmentRow) {
    throw new Error("Treatment not found.");
  }

  const dermatologistMap = await buildDermatologistMap([treatmentRow.dermatologist_user_id]);
  const dermatologist = dermatologistMap.get(treatmentRow.dermatologist_user_id);

  if (!dermatologist) {
    throw new Error("Dermatologist profile not found.");
  }

  const treatment = mapTreatment(treatmentRow, dermatologist.id);

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("patient_prescriptions")
    .select(
      "id, patient_user_id, treatment_id, status, saved_at, utilized_at, updated_at",
    )
    .eq("patient_user_id", patientUserId)
    .eq("treatment_id", treatmentId)
    .maybeSingle<PatientPrescriptionRow>();

  if (existingError) {
    throw existingError;
  }

  const now = new Date().toISOString();

  if (existing) {
    const nextStatus = action === "utilize" ? "utilized" : existing.status;
    const { data: updated, error: updateError } = await supabaseAdmin
      .from("patient_prescriptions")
      .update({
        status: nextStatus,
        utilized_at:
          action === "utilize" ? existing.utilized_at || now : existing.utilized_at,
        updated_at: now,
      })
      .eq("id", existing.id)
      .select(
        "id, patient_user_id, treatment_id, status, saved_at, utilized_at, updated_at",
      )
      .single<PatientPrescriptionRow>();

    if (updateError) {
      throw updateError;
    }

    return mapPrescription(updated, treatment);
  }

  const { data: created, error: createError } = await supabaseAdmin
    .from("patient_prescriptions")
    .insert({
      patient_user_id: patientUserId,
      treatment_id: treatmentId,
      status: action === "utilize" ? "utilized" : "saved",
      saved_at: now,
      utilized_at: action === "utilize" ? now : null,
      updated_at: now,
    })
    .select("id, patient_user_id, treatment_id, status, saved_at, utilized_at, updated_at")
    .single<PatientPrescriptionRow>();

  if (createError) {
    throw createError;
  }

  return mapPrescription(created, treatment);
};
