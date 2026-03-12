// Local storage utilities for managing dermatologist data
// Safe for Next.js SSR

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

export interface EndorsedProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  link: string;
  imageUrl: string;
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

// Check if we're in the browser
const isBrowser = typeof window !== 'undefined';

// Initialize with mock data if empty
const initializeData = () => {
  if (!isBrowser) return;
  
  if (!localStorage.getItem(STORAGE_KEYS.DERMATOLOGISTS)) {
    const mockDermatologists: Dermatologist[] = [
      {
        id: 'dr-smith',
        name: 'Dr. Sarah Smith',
        specialty: 'Cosmetic Dermatology',
        email: 'sarah.smith@dermclinic.com',
        bio: 'With over 15 years of experience in cosmetic dermatology, I specialize in anti-aging treatments and advanced skincare solutions. My approach combines evidence-based medicine with the latest aesthetic innovations to help my patients achieve healthy, radiant skin.',
        credentials: ['MD, Board Certified Dermatologist', 'Fellowship in Cosmetic Dermatology', 'American Academy of Dermatology'],
        yearsExperience: 15,
        photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop',
        endorsedProducts: [
          {
            id: 'ep1',
            name: 'SkinMedica TNS Advanced+ Serum',
            description: 'My signature anti-aging serum that I personally developed. Contains growth factors and peptides for comprehensive skin rejuvenation.',
            category: 'Anti-Aging',
            link: 'https://example.com/tns-serum',
            imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&h=300&fit=crop',
          },
          {
            id: 'ep2',
            name: 'Radiance Daily Moisturizer SPF 30',
            description: 'A lightweight daily moisturizer with broad-spectrum protection. Perfect for all skin types.',
            category: 'Daily Care',
            link: 'https://example.com/radiance-spf',
            imageUrl: 'https://images.unsplash.com/photo-1556228852-80a5f1e6e72e?w=300&h=300&fit=crop',
          },
          {
            id: 'ep3',
            name: 'Vitamin C Brightening Complex',
            description: 'Professional-grade vitamin C serum for brightening and evening skin tone.',
            category: 'Treatment',
            link: 'https://example.com/vitamin-c',
            imageUrl: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=300&h=300&fit=crop',
          },
        ],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'dr-jones',
        name: 'Dr. Michael Jones',
        specialty: 'Medical Dermatology',
        email: 'michael.jones@dermclinic.com',
        bio: 'As a medical dermatologist with 20 years of clinical experience, I focus on treating complex skin conditions including eczema, psoriasis, and acne. I believe in empowering patients through education and developing personalized treatment plans that fit their lifestyle.',
        credentials: ['MD, PhD, Board Certified Dermatologist', 'Clinical Research in Inflammatory Skin Diseases', 'Published Author - Medical Dermatology Journal'],
        yearsExperience: 20,
        photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop',
        endorsedProducts: [
          {
            id: 'ep4',
            name: 'Barrier Repair Therapy Cream',
            description: 'Clinically formulated for sensitive and compromised skin. My go-to recommendation for eczema patients.',
            category: 'Medical Grade',
            link: 'https://example.com/barrier-repair',
            imageUrl: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=300&h=300&fit=crop',
          },
          {
            id: 'ep5',
            name: 'Gentle Cleansing System',
            description: 'pH-balanced cleanser I developed specifically for sensitive and reactive skin types.',
            category: 'Cleansing',
            link: 'https://example.com/gentle-cleanser',
            imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&h=300&fit=crop',
          },
          {
            id: 'ep6',
            name: 'Calm & Soothe Treatment',
            description: 'Anti-inflammatory treatment for reducing redness and irritation in chronic skin conditions.',
            category: 'Treatment',
            link: 'https://example.com/calm-soothe',
            imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=300&h=300&fit=crop',
          },
        ],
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
  if (!isBrowser) return [];
  
  initializeData();
  const data = localStorage.getItem(STORAGE_KEYS.DERMATOLOGISTS);
  const derms = data ? JSON.parse(data) : [];
  
  // Migrate old dermatologists to new structure
  const migratedDerms = derms.map((derm: any) => {
    if (!derm.endorsedProducts) {
      return {
        ...derm,
        bio: derm.bio || '',
        credentials: derm.credentials || [],
        yearsExperience: derm.yearsExperience || 0,
        photoUrl: derm.photoUrl || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop',
        endorsedProducts: [],
      };
    }
    return derm;
  });
  
  return migratedDerms;
};

export const getDermatologistById = (id: string): Dermatologist | undefined => {
  const dermatologists = getDermatologists();
  return dermatologists.find(d => d.id === id);
};

export const addDermatologist = (dermatologist: Omit<Dermatologist, 'id' | 'createdAt'>): Dermatologist => {
  if (!isBrowser) throw new Error('Cannot add dermatologist on server');
  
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
  if (!isBrowser) return [];
  
  initializeData();
  const data = localStorage.getItem(STORAGE_KEYS.TREATMENTS);
  return data ? JSON.parse(data) : [];
};

export const getTreatmentsByDermatologist = (dermatologistId: string): Treatment[] => {
  const treatments = getTreatments();
  return treatments.filter(t => t.dermatologistId === dermatologistId);
};

export const addTreatment = (treatment: Omit<Treatment, 'id' | 'createdAt'>): Treatment => {
  if (!isBrowser) throw new Error('Cannot add treatment on server');
  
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
  if (!isBrowser) throw new Error('Cannot update treatment on server');
  
  const treatments = getTreatments();
  const index = treatments.findIndex(t => t.id === id);
  if (index === -1) return undefined;
  
  treatments[index] = { ...treatments[index], ...updates };
  localStorage.setItem(STORAGE_KEYS.TREATMENTS, JSON.stringify(treatments));
  return treatments[index];
};

export const deleteTreatment = (id: string): boolean => {
  if (!isBrowser) throw new Error('Cannot delete treatment on server');
  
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
  if (!isBrowser) return [];
  
  initializeData();
  const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  return data ? JSON.parse(data) : [];
};

export const getProductsByTreatment = (treatmentId: string): Product[] => {
  const products = getProducts();
  return products.filter(p => p.treatmentId === treatmentId);
};

export const addProduct = (product: Omit<Product, 'id' | 'createdAt'>): Product => {
  if (!isBrowser) throw new Error('Cannot add product on server');
  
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
  if (!isBrowser) throw new Error('Cannot delete product on server');
  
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

// Aliases for registration form
export const createDermatologist = addDermatologist;
export const createTreatment = addTreatment;
export const createProduct = addProduct;
