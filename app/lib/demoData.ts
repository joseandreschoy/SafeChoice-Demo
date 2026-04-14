'use client';

import type {
  AuthUser,
  BasketItem,
  BasketProductType,
  CatalogFilters,
  CatalogTreatment,
  DashboardData,
  Dermatologist,
  DermatologistLandingData,
  PatientBasket,
  PatientPrescription,
  PatientPrescriptionHistory,
  Product,
} from "./types";
import type { CreateProductInput, LoginInput, RegisterPatientInput } from "./types";

const STORAGE_KEY = "safechoice-demo-current-user";

const dermatologists: Dermatologist[] = [
  {
    id: "dr-sarah-chen",
    name: "Dr. Sarah Chen",
    specialty: "Acne & Oily Skin",
    email: "sarah.chen@dermatology.demo",
    bio: "Specializing in acne management and oily skin solutions using evidence-based care.",
    credentials: [
      "Board Certified Dermatologist",
      "Acne Treatment Specialist",
      "Chemical Peel Expert",
    ],
    yearsExperience: 14,
    photoUrl: "/default-profile.svg",
    endorsedProducts: [
      {
        id: "prod-chen-1",
        name: "Deep Cleansing Clay Mask",
        description: "Draws out impurities and excess oil without drying the skin.",
        category: "Mask",
        link: "https://example.com/deep-cleansing-clay-mask",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-2",
        name: "Oil-Free Hydrating Gel",
        description: "Lightweight hydration for blemish-prone skin.",
        category: "Moisturizer",
        link: "https://example.com/oil-free-hydrating-gel",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-3",
        name: "Salicylic Acid Toner",
        description: "Helps clear pores and prevent new breakouts.",
        category: "Toner",
        link: "https://example.com/salicylic-acid-toner",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-4",
        name: "Spot Treatment Serum",
        description: "Reduces inflammation and speeds recovery from blemishes.",
        category: "Serum",
        link: "https://example.com/spot-treatment-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-5",
        name: "Mattifying Primer",
        description: "Smooths skin and controls shine under makeup.",
        category: "Primer",
        link: "https://example.com/mattifying-primer",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-6",
        name: "Gentle Exfoliating Cleanser",
        description: "Exfoliates without irritating acne-prone skin.",
        category: "Cleanser",
        link: "https://example.com/gentle-exfoliating-cleanser",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-7",
        name: "Balancing Skin Essence",
        description: "Helps regulate oil production and minimize pores.",
        category: "Essence",
        link: "https://example.com/balancing-skin-essence",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-8",
        name: "Anti-Inflammatory Night Cream",
        description: "Calms redness and restores the skin barrier overnight.",
        category: "Night Cream",
        link: "https://example.com/anti-inflammatory-night-cream",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-9",
        name: "Pore-Refining Sheet Mask",
        description: "Weekly treatment to reduce pore size and smooth texture.",
        category: "Sheet Mask",
        link: "https://example.com/pore-refining-sheet-mask",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-chen-10",
        name: "Breakout Prevention Supplement",
        description: "Supports clearer skin from the inside out.",
        category: "Supplement",
        link: "https://example.com/breakout-prevention-supplement",
        imageUrl: "/default-product.svg",
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365).toISOString(),
  },
  {
    id: "dr-michael-rodriguez",
    name: "Dr. Michael Rodriguez",
    specialty: "Anti-Aging & Rejuvenation",
    email: "michael.rodriguez@dermatology.demo",
    bio: "Helping people maintain youthful, glowing skin through gentle clinical care.",
    credentials: [
      "Board Certified Dermatologist",
      "Anti-Aging Specialist",
      "Laser Therapy Expert",
    ],
    yearsExperience: 18,
    photoUrl: "/default-profile.svg",
    endorsedProducts: [
      {
        id: "prod-rodriguez-1",
        name: "Retinol Advanced Night Serum",
        description: "Reduces fine lines and restores skin texture.",
        category: "Serum",
        link: "https://example.com/retinol-advanced-night-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-2",
        name: "Peptide Firming Cream",
        description: "Boosts elasticity and reduces visible wrinkles.",
        category: "Moisturizer",
        link: "https://example.com/peptide-firming-cream",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-3",
        name: "Vitamin C Brightening Serum",
        description: "Evens tone and improves radiance.",
        category: "Serum",
        link: "https://example.com/vitamin-c-brightening-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-4",
        name: "Hyaluronic Acid Booster",
        description: "Deeply hydrates and plumps the skin.",
        category: "Serum",
        link: "https://example.com/hyaluronic-acid-booster",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-5",
        name: "Eye Contour Cream",
        description: "Softens fine lines around the eyes.",
        category: "Eye Cream",
        link: "https://example.com/eye-contour-cream",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-6",
        name: "Collagen Renew Mask",
        description: "Supports skin elasticity and radiance.",
        category: "Mask",
        link: "https://example.com/collagen-renew-mask",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-7",
        name: "Glycolic Resurfacing Pads",
        description: "Improves texture with gentle exfoliation.",
        category: "Exfoliant",
        link: "https://example.com/glycolic-resurfacing-pads",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-8",
        name: "Luxe Overnight Repair Cream",
        description: "Nourishes and restores skin while you sleep.",
        category: "Night Cream",
        link: "https://example.com/luxe-overnight-repair-cream",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-9",
        name: "Firming Lifting Serum",
        description: "Helps tighten and brighten mature skin.",
        category: "Serum",
        link: "https://example.com/firming-lifting-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-rodriguez-10",
        name: "Skin Renewal Supplement",
        description: "Supports collagen production from within.",
        category: "Supplement",
        link: "https://example.com/skin-renewal-supplement",
        imageUrl: "/default-product.svg",
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 400).toISOString(),
  },
  {
    id: "dr-priya-patel",
    name: "Dr. Priya Patel",
    specialty: "Sensitive & Eczema Skin",
    email: "priya.patel@dermatology.demo",
    bio: "Focused on gentle, effective care for sensitive and eczema-prone skin.",
    credentials: [
      "Board Certified Dermatologist",
      "Eczema Specialist",
      "Allergy-Friendly Care Expert",
    ],
    yearsExperience: 16,
    photoUrl: "/default-profile.svg",
    endorsedProducts: [
      {
        id: "prod-patel-1",
        name: "Ultra Gentle Cleanser",
        description: "Cleanses without stripping or irritating sensitive skin.",
        category: "Cleanser",
        link: "https://example.com/ultra-gentle-cleanser",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-2",
        name: "Barrier Repair Moisturizer",
        description: "Supports skin barrier recovery and hydration.",
        category: "Moisturizer",
        link: "https://example.com/barrier-repair-moisturizer",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-3",
        name: "Anti-Itch Relief Serum",
        description: "Soothes irritated skin and calms red patches.",
        category: "Serum",
        link: "https://example.com/anti-itch-relief-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-4",
        name: "Oat Comfort Mask",
        description: "A calming mask with oat extract for fragile skin.",
        category: "Mask",
        link: "https://example.com/oat-comfort-mask",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-5",
        name: "Hypoallergenic Toner",
        description: "Balances skin without irritants.",
        category: "Toner",
        link: "https://example.com/hypoallergenic-toner",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-6",
        name: "Soothing Night Balm",
        description: "Restores comfort overnight with rich nourishment.",
        category: "Night Balm",
        link: "https://example.com/soothing-night-balm",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-7",
        name: "Probiotic Mist",
        description: "Supports a healthy skin microbiome and lowers sensitivity.",
        category: "Mist",
        link: "https://example.com/probiotic-mist",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-8",
        name: "Sensitive Eye Serum",
        description: "A gentle formula safe for the delicate eye area.",
        category: "Eye Serum",
        link: "https://example.com/sensitive-eye-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-9",
        name: "Recovery Cream Concentrate",
        description: "Intensive relief for irritated or dry patches.",
        category: "Cream",
        link: "https://example.com/recovery-cream-concentrate",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-patel-10",
        name: "Eczema Support Supplement",
        description: "Offers gentle support for skin health from within.",
        category: "Supplement",
        link: "https://example.com/eczema-support-supplement",
        imageUrl: "/default-product.svg",
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 450).toISOString(),
  },
  {
    id: "dr-james-morrison",
    name: "Dr. James Morrison",
    specialty: "Hyperpigmentation & Brightening",
    email: "james.morrison@dermatology.demo",
    bio: "Focused on brightening treatments and reducing dark spots with safe dermatology care.",
    credentials: [
      "Board Certified Dermatologist",
      "Pigmentation Specialist",
      "Laser Therapy Expert",
    ],
    yearsExperience: 13,
    photoUrl: "/default-profile.svg",
    endorsedProducts: [
      {
        id: "prod-morrison-1",
        name: "Brightening Dark Spot Serum",
        description: "Targets discoloration and improves overall tone.",
        category: "Serum",
        link: "https://example.com/brightening-dark-spot-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-2",
        name: "Vitamin C Glow Serum",
        description: "Boosts radiance and fades blemish marks.",
        category: "Serum",
        link: "https://example.com/vitamin-c-glow-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-3",
        name: "Kojic Acid Brightening Cream",
        description: "Helps lighten dark areas and even skin tone.",
        category: "Cream",
        link: "https://example.com/kojic-acid-brightening-cream",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-4",
        name: "Licorice Root Toner",
        description: "Naturally brightens while soothing skin.",
        category: "Toner",
        link: "https://example.com/licorice-root-toner",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-5",
        name: "Brightening Sheet Mask",
        description: "Intensive treatment for a luminous complexion.",
        category: "Mask",
        link: "https://example.com/brightening-sheet-mask",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-6",
        name: "SPF 50 Brightening Sunscreen",
        description: "Protects pigmentation-prone skin and preserves results.",
        category: "Sunscreen",
        link: "https://example.com/spf50-brightening-sunscreen",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-7",
        name: "Niacinamide Repair Serum",
        description: "Reduces redness and improves barrier function.",
        category: "Serum",
        link: "https://example.com/niacinamide-repair-serum",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-8",
        name: "Gentle Exfoliating Peel Pads",
        description: "Accelerates cell turnover for brighter skin.",
        category: "Exfoliant",
        link: "https://example.com/exfoliating-peel-pads",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-9",
        name: "Brightening Eye Cream",
        description: "Reduces dark circles and brightens eye area.",
        category: "Eye Cream",
        link: "https://example.com/brightening-eye-cream",
        imageUrl: "/default-product.svg",
      },
      {
        id: "prod-morrison-10",
        name: "Skin Tone Support Supplement",
        description: "Nutritional support for even-looking skin.",
        category: "Supplement",
        link: "https://example.com/skin-tone-support-supplement",
        imageUrl: "/default-product.svg",
      },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 250).toISOString(),
  },
];

const patients: AuthUser[] = [
  {
    id: "patient-demo-1",
    name: "Emma Wilson",
    email: "emma.wilson@patient.demo",
    role: "patient",
  },
  {
    id: "patient-demo-2",
    name: "James Lee",
    email: "james.lee@patient.demo",
    role: "patient",
  },
  {
    id: "patient-demo-3",
    name: "Sofia Garcia",
    email: "sofia.garcia@patient.demo",
    role: "patient",
  },
  {
    id: "patient-demo-4",
    name: "Marcus Johnson",
    email: "marcus.johnson@patient.demo",
    role: "patient",
  },
  {
    id: "patient-demo-5",
    name: "Olivia Zhang",
    email: "olivia.zhang@patient.demo",
    role: "patient",
  },
];

const demoCredentials: Record<string, string> = {
  "emma.wilson@patient.demo": "Emma2026!",
  "james.lee@patient.demo": "James2026!",
  "sofia.garcia@patient.demo": "Sofia2026!",
  "marcus.johnson@patient.demo": "Marcus2026!",
  "olivia.zhang@patient.demo": "Olivia2026!",
  "sarah.chen@dermatology.demo": "SarahDemo1!",
  "michael.rodriguez@dermatology.demo": "MichaelDemo1!",
  "priya.patel@dermatology.demo": "PriyaDemo1!",
  "james.morrison@dermatology.demo": "JamesDemo1!",
};

const createTreatmentsForDermatologist = (dermatologist: Dermatologist): CatalogTreatment[] => {
  const baseDate = Date.now();
  const templates = [
    {
      title: "Starter Skin Routine",
      description: "A dependable daily regimen to help your skin stay clear and healthy.",
      condition: "acne",
      skinType: "normal",
      severity: "mild",
      products: 4,
    },
    {
      title: "Balanced Maintenance Plan",
      description: "A practical routine for ongoing skin health and protection.",
      condition: "rosacea",
      skinType: "combination",
      severity: "moderate",
      products: 5,
    },
    {
      title: "Advanced Treatment Protocol",
      description: "An advanced regimen for more significant skin concerns.",
      condition: "aging",
      skinType: "dry",
      severity: "severe",
      products: 7,
    },
    {
      title: "Brightening Care Program",
      description: "Targets uneven tone and provides gentle daily support.",
      condition: "hyperpigmentation",
      skinType: "sensitive",
      severity: "moderate",
      products: 6,
    },
  ];

  return templates.map((template, index) => {
    const treatmentId = `treat-${dermatologist.id}-${index}`;
    const products: Product[] = Array.from({ length: template.products }, (_, productIndex) => {
      const endorsedProduct = dermatologist.endorsedProducts[productIndex % dermatologist.endorsedProducts.length];
      return {
        id: `prod-${treatmentId}-${productIndex}`,
        treatmentId,
        name: `${endorsedProduct.name} (${productIndex + 1})`,
        description: `Step ${productIndex + 1} in the ${template.title} regimen.`,
        link: endorsedProduct.link,
        createdAt: new Date(baseDate - 1000 * 60 * 60 * 24 * (index + productIndex)).toISOString(),
      };
    });

    return {
      id: treatmentId,
      dermatologistId: dermatologist.id,
      title: `${dermatologist.name}'s ${template.title}`,
      description: template.description,
      pdfUrl: `https://example.com/${treatmentId}.pdf`,
      pdfName: `${template.title}.pdf`,
      condition: template.condition,
      skinType: template.skinType,
      severity: template.severity,
      createdAt: new Date(baseDate - 1000 * 60 * 60 * 24 * (index + 1)).toISOString(),
      dermatologist: {
        ...dermatologist,
      },
      products,
      prescription: null,
    };
  });
};

const demoTreatments: CatalogTreatment[] = dermatologists.flatMap(createTreatmentsForDermatologist);

const demoPrescriptions: PatientPrescription[] = [
  {
    id: "prescription-1",
    patientId: patients[0].id,
    treatmentId: demoTreatments[0].id,
    dermatologistId: demoTreatments[0].dermatologistId,
    status: "saved",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    utilizedAt: null,
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
  },
  {
    id: "prescription-2",
    patientId: patients[1].id,
    treatmentId: demoTreatments[5].id,
    dermatologistId: demoTreatments[5].dermatologistId,
    status: "utilized",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
    utilizedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
];

let demoBasketItems: BasketItem[] = [
  {
    id: "basket-1",
    patientId: patients[0].id,
    productId: dermatologists[0].endorsedProducts[2].id,
    productType: "endorsed",
    name: dermatologists[0].endorsedProducts[2].name,
    description: dermatologists[0].endorsedProducts[2].description,
    link: dermatologists[0].endorsedProducts[2].link,
    category: dermatologists[0].endorsedProducts[2].category,
    imageUrl: dermatologists[0].endorsedProducts[2].imageUrl,
    treatmentId: null,
    treatmentTitle: null,
    dermatologistId: dermatologists[0].id,
    dermatologistName: dermatologists[0].name,
    quantity: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
];

let currentUser: AuthUser | null = null;

const loadCurrentUser = (): AuthUser | null => {
  if (typeof window === "undefined") {
    return currentUser;
  }

  if (!currentUser) {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    currentUser = stored ? (JSON.parse(stored) as AuthUser) : null;
  }

  return currentUser;
};

const saveCurrentUser = (user: AuthUser | null) => {
  currentUser = user;

  if (typeof window === "undefined") {
    return;
  }

  if (user) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
  }
};

const getProductById = (id: string) =>
  demoTreatments.flatMap((treatment) => treatment.products).find((product) => product.id === id);

const getEndorsedProductById = (id: string) =>
  dermatologists.flatMap((derm) => derm.endorsedProducts).find((product) => product.id === id);

const getTreatmentById = (id: string) => demoTreatments.find((treatment) => treatment.id === id);

const getDermatologistById = (id: string) => dermatologists.find((derm) => derm.id === id);

const buildPrescriptionData = (prescription: PatientPrescription) => {
  const treatment = getTreatmentById(prescription.treatmentId);
  const dermatologist = getDermatologistById(prescription.dermatologistId);

  return {
    record: prescription,
    treatment: treatment ?? undefined,
    products: treatment?.products ?? [],
    dermatologistName: dermatologist?.name ?? "Unknown Dermatologist",
  };
};

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  return loadCurrentUser();
};

export const login = async (input: LoginInput): Promise<AuthUser> => {
  const email = input.email.trim().toLowerCase();

  if (input.role === "patient") {
    const user = patients.find((patient) => patient.email.toLowerCase() === email);
    if (!user) {
      throw new Error("No demo user found with that email and role.");
    }

    const expectedPassword = demoCredentials[user.email.toLowerCase()];
    if (!expectedPassword || expectedPassword !== input.password) {
      throw new Error("Invalid demo password.");
    }

    saveCurrentUser(user);
    return user;
  }

  const dermatologist = dermatologists.find((derm) => derm.email.toLowerCase() === email);
  if (!dermatologist) {
    throw new Error("No demo user found with that email and role.");
  }

  const expectedPassword = demoCredentials[dermatologist.email.toLowerCase()];
  if (!expectedPassword || expectedPassword !== input.password) {
    throw new Error("Invalid demo password.");
  }

  const normalizedUser: AuthUser = {
    id: dermatologist.id,
    name: dermatologist.name,
    email: dermatologist.email,
    role: "dermatologist",
  };

  saveCurrentUser(normalizedUser);
  return normalizedUser;
};

export const logout = async () => {
  saveCurrentUser(null);
  return { success: true };
};

export const registerPatient = async (input: RegisterPatientInput): Promise<AuthUser> => {
  const user: AuthUser = {
    id: `patient-demo-${Date.now()}`,
    name: input.name,
    email: input.email,
    role: "patient",
  };

  saveCurrentUser(user);
  return user;
};

export const registerDermatologist = async (formData: FormData): Promise<AuthUser> => {
  const name = formData.get("name")?.toString() || "Dermatologist Demo";
  const email = formData.get("email")?.toString() || "dr.demo@dermatology.demo";

  const user: AuthUser = {
    id: `dermatologist-demo-${Date.now()}`,
    name,
    email,
    role: "dermatologist",
  };

  saveCurrentUser(user);
  return user;
};

export const getCatalogTreatments = async (filters?: CatalogFilters) => {
  const currentUser = loadCurrentUser();

  const treatments = demoTreatments.map((treatment) => ({
    ...treatment,
    prescription:
      demoPrescriptions.find(
        (record) =>
          record.patientId === currentUser?.id && record.treatmentId === treatment.id,
      ) ?? null,
  }));

  if (!filters) {
    return treatments;
  }

  return treatments.filter((treatment) => {
    if (filters.condition && filters.condition !== "all" && treatment.condition !== filters.condition) {
      return false;
    }
    if (filters.skinType && filters.skinType !== "all" && treatment.skinType !== filters.skinType) {
      return false;
    }
    if (filters.severity && filters.severity !== "all" && treatment.severity !== filters.severity) {
      return false;
    }
    return true;
  });
};

export const getDermatologistLanding = async (slug: string): Promise<DermatologistLandingData> => {
  const dermatologist = getDermatologistById(slug);
  if (!dermatologist) {
    throw new Error("Dermatologist not found.");
  }

  const currentUser = loadCurrentUser();
  const treatments = demoTreatments
    .filter((treatment) => treatment.dermatologistId === dermatologist.id)
    .map((treatment) => ({
      ...treatment,
      prescription:
        demoPrescriptions.find(
          (record) =>
            record.patientId === currentUser?.id && record.treatmentId === treatment.id,
        ) ?? null,
    }));

  return {
    dermatologist,
    treatments,
  };
};

const buildDashboard = (user: AuthUser): DashboardData => {
  const dermatologist = getDermatologistById(user.id) ?? dermatologists[0];

  return {
    currentUser: user,
    dermatologist,
    treatments: demoTreatments.filter((treatment) => treatment.dermatologistId === dermatologist.id),
  };
};

export const getDashboard = async (): Promise<DashboardData> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "dermatologist") {
    throw new Error("Not authorized.");
  }

  return buildDashboard(user);
};

export const createTreatment = async (formData: FormData): Promise<DashboardData> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "dermatologist") {
    throw new Error("Not authorized.");
  }

  const dermatologist = getDermatologistById(user.id) ?? dermatologists[0];
  const title = formData.get("title")?.toString() || "New Treatment Plan";
  const description = formData.get("description")?.toString() || "No description provided.";
  const condition = formData.get("condition")?.toString() || "all";
  const skinType = formData.get("skinType")?.toString() || "normal";
  const severity = formData.get("severity")?.toString() || "mild";
  const pdfName = formData.get("pdfName")?.toString() || `${title}.pdf`;

  const treatment: CatalogTreatment = {
    id: `treatment-${Date.now()}`,
    dermatologistId: dermatologist.id,
    title,
    description,
    pdfUrl: "https://example.com/demo-treatment.pdf",
    pdfName,
    condition,
    skinType,
    severity,
    createdAt: new Date().toISOString(),
    dermatologist,
    products: [],
    prescription: null,
  };

  demoTreatments.unshift(treatment);
  return buildDashboard(user);
};

export const deleteTreatment = async (treatmentId: string): Promise<DashboardData> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "dermatologist") {
    throw new Error("Not authorized.");
  }

  const index = demoTreatments.findIndex((treatment) => treatment.id === treatmentId);
  if (index === -1) {
    throw new Error("Treatment not found.");
  }

  demoTreatments.splice(index, 1);

  return buildDashboard(user);
};

export const createProduct = async (input: CreateProductInput): Promise<DashboardData> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "dermatologist") {
    throw new Error("Not authorized.");
  }

  const treatment = getTreatmentById(input.treatmentId);
  if (!treatment) {
    throw new Error("Treatment not found.");
  }

  const product: Product = {
    id: `product-${Date.now()}`,
    treatmentId: treatment.id,
    name: input.name,
    description: input.description,
    link: input.link,
    createdAt: new Date().toISOString(),
  };

  treatment.products.unshift(product);
  return buildDashboard(user);
};

export const deleteProduct = async (productId: string): Promise<DashboardData> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "dermatologist") {
    throw new Error("Not authorized.");
  }

  const treatment = demoTreatments.find((treatment) =>
    treatment.products.some((product) => product.id === productId),
  );

  if (!treatment) {
    throw new Error("Product not found.");
  }

  treatment.products = treatment.products.filter((product) => product.id !== productId);
  return buildDashboard(user);
};

export const getPatientPrescriptionHistory = async (): Promise<PatientPrescriptionHistory> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "patient") {
    throw new Error("Not authorized.");
  }

  const items = demoPrescriptions
    .filter((record) => record.patientId === user.id)
    .map(buildPrescriptionData);

  return {
    currentUser: user,
    items,
    basketItems: demoBasketItems.filter((item) => item.patientId === user.id),
  };
};

export const getPatientBasket = async (): Promise<PatientBasket> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "patient") {
    throw new Error("Not authorized.");
  }

  return {
    currentUser: user,
    items: demoBasketItems.filter((item) => item.patientId === user.id),
  };
};

export const addPatientBasketItem = async (
  productId: string,
  productType: BasketProductType,
): Promise<BasketItem> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "patient") {
    throw new Error("Not authorized.");
  }

  const existing = demoBasketItems.find(
    (item) =>
      item.patientId === user.id &&
      item.productId === productId &&
      item.productType === productType,
  );

  if (existing) {
    return existing;
  }

  let name = "Demo Product";
  let description = "Demo product description.";
  let link = "https://example.com";
  let category: string | null = null;
  let imageUrl = "/default-product.svg";
  let treatmentId: string | null = null;
  let treatmentTitle: string | null = null;
  let dermatologistId: string | null = null;
  let dermatologistName = "Unknown Dermatologist";

  if (productType === "treatment") {
    const product = getProductById(productId);
    if (!product) {
      throw new Error("Product not found.");
    }
    name = product.name;
    description = product.description;
    link = product.link;
    treatmentId = product.treatmentId;
    const treatment = getTreatmentById(product.treatmentId);
    treatmentTitle = treatment?.title ?? null;
    dermatologistId = treatment?.dermatologistId ?? null;
    dermatologistName = treatment?.dermatologist.name ?? "Unknown Dermatologist";
  } else {
    const product = getEndorsedProductById(productId);
    if (!product) {
      throw new Error("Product not found.");
    }
    name = product.name;
    description = product.description;
    link = product.link;
    category = product.category;
    imageUrl = product.imageUrl;
    const derm = dermatologists.find((derm) =>
      derm.endorsedProducts.some((p) => p.id === productId),
    );
    dermatologistId = derm?.id ?? null;
    dermatologistName = derm?.name ?? "Unknown Dermatologist";
  }

  const item: BasketItem = {
    id: `basket-${Date.now()}`,
    patientId: user.id,
    productId,
    productType,
    name,
    description,
    link,
    category,
    imageUrl,
    treatmentId,
    treatmentTitle,
    dermatologistId,
    dermatologistName,
    quantity: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  demoBasketItems.unshift(item);
  return item;
};

export const removePatientBasketItem = async (
  productId: string,
  productType: BasketProductType,
) => {
  const user = loadCurrentUser();
  if (!user || user.role !== "patient") {
    throw new Error("Not authorized.");
  }

  demoBasketItems = demoBasketItems.filter(
    (item) =>
      !(
        item.patientId === user.id &&
        item.productId === productId &&
        item.productType === productType
      ),
  );

  return { success: true };
};

export const mutatePatientPrescription = async (
  treatmentId: string,
  action: "save" | "utilize",
): Promise<PatientPrescription> => {
  const user = loadCurrentUser();
  if (!user || user.role !== "patient") {
    throw new Error("Not authorized.");
  }

  const existing = demoPrescriptions.find(
    (record) => record.patientId === user.id && record.treatmentId === treatmentId,
  );

  if (existing) {
    existing.status = action === "utilize" ? "utilized" : "saved";
    existing.updatedAt = new Date().toISOString();
    existing.utilizedAt = action === "utilize" ? new Date().toISOString() : existing.utilizedAt;
    return existing;
  }

  const treatment = getTreatmentById(treatmentId);
  if (!treatment) {
    throw new Error("Treatment not found.");
  }

  const newRecord: PatientPrescription = {
    id: `prescription-${Date.now()}`,
    patientId: user.id,
    treatmentId,
    dermatologistId: treatment.dermatologistId,
    status: action === "utilize" ? "utilized" : "saved",
    savedAt: new Date().toISOString(),
    utilizedAt: action === "utilize" ? new Date().toISOString() : null,
    updatedAt: new Date().toISOString(),
  };

  demoPrescriptions.unshift(newRecord);
  return newRecord;
};
