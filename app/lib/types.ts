export type UserRole = "dermatologist" | "patient";

export type PrescriptionStatus = "saved" | "utilized";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  dermatologistId?: string | null;
}

export interface EndorsedProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  link: string;
  imageUrl: string;
}

export interface Dermatologist {
  id: string;
  name: string;
  specialty: string;
  email: string;
  bio: string;
  credentials: string[];
  yearsExperience: number;
  photoUrl: string;
  endorsedProducts: EndorsedProduct[];
  createdAt: string;
}

export interface Product {
  id: string;
  treatmentId: string;
  name: string;
  description: string;
  link: string;
  createdAt: string;
}

export type BasketProductType = "treatment" | "endorsed";

export interface BasketItem {
  id: string;
  patientId: string;
  productId: string;
  productType: BasketProductType;
  name: string;
  description: string;
  link: string;
  category?: string | null;
  imageUrl?: string | null;
  treatmentId?: string | null;
  treatmentTitle?: string | null;
  dermatologistId?: string | null;
  dermatologistName: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Treatment {
  id: string;
  dermatologistId: string;
  title: string;
  description: string;
  pdfUrl: string;
  pdfName: string;
  condition: string;
  skinType: string;
  severity: string;
  createdAt: string;
}

export interface PatientPrescription {
  id: string;
  patientId: string;
  treatmentId: string;
  dermatologistId: string;
  status: PrescriptionStatus;
  savedAt: string;
  utilizedAt: string | null;
  updatedAt: string;
}

export interface CatalogTreatment extends Treatment {
  dermatologist: Pick<Dermatologist, "id" | "name" | "specialty" | "photoUrl">;
  products: Product[];
  prescription?: PatientPrescription | null;
}

export interface DermatologistLandingData {
  dermatologist: Dermatologist;
  treatments: CatalogTreatment[];
}

export interface DashboardData {
  currentUser: AuthUser;
  dermatologist: Dermatologist;
  treatments: Array<
    Treatment & {
      products: Product[];
    }
  >;
}

export interface PatientPrescriptionHistoryItem {
  record: PatientPrescription;
  treatment?: Treatment;
  products: Product[];
  dermatologistName: string;
}

export interface PatientPrescriptionHistory {
  currentUser: AuthUser;
  items: PatientPrescriptionHistoryItem[];
  basketItems: BasketItem[];
}

export interface PatientBasket {
  currentUser: AuthUser;
  items: BasketItem[];
}

export interface RegisterPatientInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
  role: UserRole;
}

export interface CreateProductInput {
  treatmentId: string;
  name: string;
  description: string;
  link: string;
}

export interface BasketMutationInput {
  productId: string;
  productType: BasketProductType;
}

export interface CatalogFilters {
  condition?: string;
  skinType?: string;
  severity?: string;
}

export interface ApiErrorPayload {
  error: string;
}
