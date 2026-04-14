"use client";

import type {
  ApiErrorPayload,
  AuthUser,
  BasketItem,
  BasketMutationInput,
  CatalogFilters,
  CatalogTreatment,
  CreateProductInput,
  DashboardData,
  DermatologistLandingData,
  PatientPrescription,
  PatientBasket,
  PatientPrescriptionHistory,
  RegisterPatientInput,
} from "@/app/lib/types";
import * as demo from "./demoData";

const useDemoData =
  process.env.NEXT_PUBLIC_DISABLE_SUPABASE === "true" ||
  process.env.NODE_ENV === "production";

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (response.ok) {
    return (await response.json()) as T;
  }

  let payload: ApiErrorPayload | null = null;

  try {
    payload = (await response.json()) as ApiErrorPayload;
  } catch {
    payload = null;
  }

  throw new Error(payload?.error || "Something went wrong.");
};

export const login = async (input: { email: string; password: string; role: "dermatologist" | "patient" }) => {
  if (useDemoData) {
    return demo.login(input);
  }

  return handleResponse<AuthUser>(
    await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );
};

export const logout = async () => {
  if (useDemoData) {
    return demo.logout();
  }

  await handleResponse<{ success: true }>(
    await fetch("/api/auth/logout", {
      method: "POST",
    }),
  );
};

export const getCurrentUser = async () => {
  if (useDemoData) {
    return demo.getCurrentUser();
  }

  return handleResponse<AuthUser | null>(await fetch("/api/auth/me", { cache: "no-store" }));
};

export const registerPatient = async (input: RegisterPatientInput) => {
  if (useDemoData) {
    return demo.registerPatient(input);
  }

  return handleResponse<AuthUser>(
    await fetch("/api/auth/register/patient", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );
};

export const registerDermatologist = async (formData: FormData) => {
  if (useDemoData) {
    return demo.registerDermatologist(formData);
  }

  return handleResponse<AuthUser>(
    await fetch("/api/auth/register/dermatologist", {
      method: "POST",
      body: formData,
    }),
  );
};

export const getCatalogTreatments = async (filters: CatalogFilters) => {
  if (useDemoData) {
    return demo.getCatalogTreatments(filters);
  }

  const searchParams = new URLSearchParams();

  if (filters.condition && filters.condition !== "all") {
    searchParams.set("condition", filters.condition);
  }

  if (filters.skinType && filters.skinType !== "all") {
    searchParams.set("skinType", filters.skinType);
  }

  if (filters.severity && filters.severity !== "all") {
    searchParams.set("severity", filters.severity);
  }

  const query = searchParams.toString();

  return handleResponse<CatalogTreatment[]>(
    await fetch(`/api/catalog/treatments${query ? `?${query}` : ""}`, {
      cache: "no-store",
    }),
  );
};

export const getDermatologistLanding = async (slug: string) => {
  if (useDemoData) {
    return demo.getDermatologistLanding(slug);
  }

  return handleResponse<DermatologistLandingData>(
    await fetch(`/api/dermatologists/${slug}`, {
      cache: "no-store",
    }),
  );
};

export const getDashboard = async () => {
  if (useDemoData) {
    return demo.getDashboard();
  }

  return handleResponse<DashboardData>(await fetch("/api/dashboard", { cache: "no-store" }));
};

export const createTreatment = async (formData: FormData) => {
  if (useDemoData) {
    return demo.createTreatment(formData);
  }

  return handleResponse<DashboardData>(
    await fetch("/api/dashboard/treatments", {
      method: "POST",
      body: formData,
    }),
  );
};

export const deleteTreatment = async (treatmentId: string) => {
  if (useDemoData) {
    return demo.deleteTreatment(treatmentId);
  }

  return handleResponse<DashboardData>(
    await fetch(`/api/dashboard/treatments/${treatmentId}`, {
      method: "DELETE",
    }),
  );
};

export const createProduct = async (input: CreateProductInput) => {
  if (useDemoData) {
    return demo.createProduct(input);
  }

  return handleResponse<DashboardData>(
    await fetch("/api/dashboard/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );
};

export const deleteProduct = async (productId: string) => {
  if (useDemoData) {
    return demo.deleteProduct(productId);
  }

  return handleResponse<DashboardData>(
    await fetch(`/api/dashboard/products/${productId}`, {
      method: "DELETE",
    }),
  );
};

export const getPatientPrescriptionHistory = async () => {
  if (useDemoData) {
    return demo.getPatientPrescriptionHistory();
  }

  return handleResponse<PatientPrescriptionHistory>(
    await fetch("/api/patient/prescriptions", {
      cache: "no-store",
    }),
  );
};

export const getPatientBasket = async () => {
  if (useDemoData) {
    return demo.getPatientBasket();
  }

  return handleResponse<PatientBasket>(
    await fetch("/api/patient/basket", {
      cache: "no-store",
    }),
  );
};

export const addPatientBasketItem = async (input: BasketMutationInput) => {
  if (useDemoData) {
    return demo.addPatientBasketItem(input.productId, input.productType);
  }

  return handleResponse<BasketItem>(
    await fetch("/api/patient/basket", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );
};

export const removePatientBasketItem = async (input: BasketMutationInput) => {
  if (useDemoData) {
    return demo.removePatientBasketItem(input.productId, input.productType);
  }

  await handleResponse<{ success: true }>(
    await fetch("/api/patient/basket", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );
};

export const mutatePatientPrescription = async (
  treatmentId: string,
  action: "save" | "utilize",
) => {
  if (useDemoData) {
    return demo.mutatePatientPrescription(treatmentId, action);
  }

  return handleResponse<PatientPrescription>(
    await fetch("/api/patient/prescriptions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ treatmentId, action }),
    }),
  );
};
