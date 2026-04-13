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
  LoginInput,
  PatientPrescription,
  PatientBasket,
  PatientPrescriptionHistory,
  RegisterPatientInput,
} from "@/app/lib/types";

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

export const login = async (input: LoginInput) =>
  handleResponse<AuthUser>(
    await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );

export const logout = async () => {
  await handleResponse<{ success: true }>(
    await fetch("/api/auth/logout", {
      method: "POST",
    }),
  );
};

export const getCurrentUser = async () =>
  handleResponse<AuthUser | null>(await fetch("/api/auth/me", { cache: "no-store" }));

export const registerPatient = async (input: RegisterPatientInput) =>
  handleResponse<AuthUser>(
    await fetch("/api/auth/register/patient", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );

export const registerDermatologist = async (formData: FormData) =>
  handleResponse<AuthUser>(
    await fetch("/api/auth/register/dermatologist", {
      method: "POST",
      body: formData,
    }),
  );

export const getCatalogTreatments = async (filters: CatalogFilters) => {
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

export const getDermatologistLanding = async (slug: string) =>
  handleResponse<DermatologistLandingData>(
    await fetch(`/api/dermatologists/${slug}`, {
      cache: "no-store",
    }),
  );

export const getDashboard = async () =>
  handleResponse<DashboardData>(await fetch("/api/dashboard", { cache: "no-store" }));

export const createTreatment = async (formData: FormData) =>
  handleResponse<DashboardData>(
    await fetch("/api/dashboard/treatments", {
      method: "POST",
      body: formData,
    }),
  );

export const deleteTreatment = async (treatmentId: string) =>
  handleResponse<DashboardData>(
    await fetch(`/api/dashboard/treatments/${treatmentId}`, {
      method: "DELETE",
    }),
  );

export const createProduct = async (input: CreateProductInput) =>
  handleResponse<DashboardData>(
    await fetch("/api/dashboard/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );

export const deleteProduct = async (productId: string) =>
  handleResponse<DashboardData>(
    await fetch(`/api/dashboard/products/${productId}`, {
      method: "DELETE",
    }),
  );

export const getPatientPrescriptionHistory = async () =>
  handleResponse<PatientPrescriptionHistory>(
    await fetch("/api/patient/prescriptions", {
      cache: "no-store",
    }),
  );

export const getPatientBasket = async () =>
  handleResponse<PatientBasket>(
    await fetch("/api/patient/basket", {
      cache: "no-store",
    }),
  );

export const addPatientBasketItem = async (input: BasketMutationInput) =>
  handleResponse<BasketItem>(
    await fetch("/api/patient/basket", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    }),
  );

export const removePatientBasketItem = async (input: BasketMutationInput) => {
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
) =>
  handleResponse<PatientPrescription>(
    await fetch("/api/patient/prescriptions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ treatmentId, action }),
    }),
  );
