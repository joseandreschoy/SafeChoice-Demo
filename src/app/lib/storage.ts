// Local storage utilities for managing dermatologist data

export interface Dermatologist {
  id: string;
  name: string;
  specialty: string;
  email: string;
  createdAt: string;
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

export interface Product {
  id: string;
  treatmentId: string;
  name: string;
  description: string;
  link: string;
  createdAt: string;
}

const STORAGE_KEYS = {
  DERMATOLOGISTS: 'dermatologists',
  TREATMENTS: 'treatments',
  PRODUCTS: 'products',
};

// Initialize with mock data if empty
const initializeData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.DERMATOLOGISTS)) {
    const mockDermatologists: Dermatologist[] = [
      {
        id: 'dr-smith',
        name: 'Dr. Sarah Smith',
        specialty: 'Cosmetic Dermatology',
        email: 'sarah.smith@dermclinic.com',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'dr-jones',
        name: 'Dr. Michael Jones',
        specialty: 'Medical Dermatology',
        email: 'michael.jones@dermclinic.com',
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.DERMATOLOGISTS, JSON.stringify(mockDermatologists));

    const mockTreatments: Treatment[] = [
      {
        id: 't1',
        dermatologistId: 'dr-smith',
        title: 'Acne Treatment Protocol',
        description: 'Comprehensive treatment guide for moderate acne',
        pdfUrl: '#',
        pdfName: 'acne-treatment.pdf',
        condition: 'acne',
        skinType: 'oily',
        severity: 'moderate',
        createdAt: new Date().toISOString(),
      },
      {
        id: 't2',
        dermatologistId: 'dr-smith',
        title: 'Anti-Aging Skincare Routine',
        description: 'Daily routine for aging skin concerns',
        pdfUrl: '#',
        pdfName: 'anti-aging.pdf',
        condition: 'aging',
        skinType: 'dry',
        severity: 'mild',
        createdAt: new Date().toISOString(),
      },
      {
        id: 't3',
        dermatologistId: 'dr-jones',
        title: 'Eczema Management Guide',
        description: 'Complete guide for managing eczema flare-ups',
        pdfUrl: '#',
        pdfName: 'eczema-guide.pdf',
        condition: 'eczema',
        skinType: 'sensitive',
        severity: 'severe',
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.TREATMENTS, JSON.stringify(mockTreatments));

    const mockProducts: Product[] = [
      {
        id: 'p1',
        treatmentId: 't1',
        name: 'CeraVe Foaming Facial Cleanser',
        description: 'Gentle cleanser for oily skin',
        link: 'https://example.com/cerave-cleanser',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'p2',
        treatmentId: 't1',
        name: 'Differin Gel',
        description: 'Adapalene gel for acne treatment',
        link: 'https://example.com/differin',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'p3',
        treatmentId: 't2',
        name: 'Neutrogena Hydro Boost',
        description: 'Hyaluronic acid serum',
        link: 'https://example.com/hydro-boost',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'p4',
        treatmentId: 't3',
        name: 'Aveeno Eczema Therapy',
        description: 'Moisturizing cream for eczema',
        link: 'https://example.com/aveeno-eczema',
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(mockProducts));
  }
};

// Dermatologists
export const getDermatologists = (): Dermatologist[] => {
  initializeData();
  const data = localStorage.getItem(STORAGE_KEYS.DERMATOLOGISTS);
  return data ? JSON.parse(data) : [];
};

export const getDermatologistById = (id: string): Dermatologist | undefined => {
  const dermatologists = getDermatologists();
  return dermatologists.find(d => d.id === id);
};

export const addDermatologist = (dermatologist: Omit<Dermatologist, 'id' | 'createdAt'>): Dermatologist => {
  const dermatologists = getDermatologists();
  const newDermatologist: Dermatologist = {
    ...dermatologist,
    id: `dr-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  dermatologists.push(newDermatologist);
  localStorage.setItem(STORAGE_KEYS.DERMATOLOGISTS, JSON.stringify(dermatologists));
  return newDermatologist;
};

// Treatments
export const getTreatments = (): Treatment[] => {
  initializeData();
  const data = localStorage.getItem(STORAGE_KEYS.TREATMENTS);
  return data ? JSON.parse(data) : [];
};

export const getTreatmentsByDermatologist = (dermatologistId: string): Treatment[] => {
  const treatments = getTreatments();
  return treatments.filter(t => t.dermatologistId === dermatologistId);
};

export const addTreatment = (treatment: Omit<Treatment, 'id' | 'createdAt'>): Treatment => {
  const treatments = getTreatments();
  const newTreatment: Treatment = {
    ...treatment,
    id: `t${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  treatments.push(newTreatment);
  localStorage.setItem(STORAGE_KEYS.TREATMENTS, JSON.stringify(treatments));
  return newTreatment;
};

export const updateTreatment = (id: string, updates: Partial<Treatment>): Treatment | undefined => {
  const treatments = getTreatments();
  const index = treatments.findIndex(t => t.id === id);
  if (index === -1) return undefined;
  
  treatments[index] = { ...treatments[index], ...updates };
  localStorage.setItem(STORAGE_KEYS.TREATMENTS, JSON.stringify(treatments));
  return treatments[index];
};

export const deleteTreatment = (id: string): boolean => {
  const treatments = getTreatments();
  const filtered = treatments.filter(t => t.id !== id);
  if (filtered.length === treatments.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.TREATMENTS, JSON.stringify(filtered));
  
  // Also delete associated products
  const products = getProducts();
  const filteredProducts = products.filter(p => p.treatmentId !== id);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filteredProducts));
  
  return true;
};

// Products
export const getProducts = (): Product[] => {
  initializeData();
  const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  return data ? JSON.parse(data) : [];
};

export const getProductsByTreatment = (treatmentId: string): Product[] => {
  const products = getProducts();
  return products.filter(p => p.treatmentId === treatmentId);
};

export const addProduct = (product: Omit<Product, 'id' | 'createdAt'>): Product => {
  const products = getProducts();
  const newProduct: Product = {
    ...product,
    id: `p${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  return newProduct;
};

export const deleteProduct = (id: string): boolean => {
  const products = getProducts();
  const filtered = products.filter(p => p.id !== id);
  if (filtered.length === products.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
  return true;
};

// Filter treatments
export const filterTreatments = (filters: {
  condition?: string;
  skinType?: string;
  severity?: string;
}): Treatment[] => {
  let treatments = getTreatments();
  
  if (filters.condition && filters.condition !== 'all') {
    treatments = treatments.filter(t => t.condition === filters.condition);
  }
  
  if (filters.skinType && filters.skinType !== 'all') {
    treatments = treatments.filter(t => t.skinType === filters.skinType);
  }
  
  if (filters.severity && filters.severity !== 'all') {
    treatments = treatments.filter(t => t.severity === filters.severity);
  }
  
  return treatments;
};
