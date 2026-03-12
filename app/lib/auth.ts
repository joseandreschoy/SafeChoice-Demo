// Authentication utilities
// Safe for Next.js SSR

const AUTH_KEY = 'authenticated_dermatologist';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

// Check if we're in the browser
const isBrowser = typeof window !== 'undefined';

// Mock credentials for demo (in production, this would be handled by backend)
const DERMATOLOGIST_CREDENTIALS: Record<string, string> = {
  'sarah.smith@dermclinic.com': 'demo123',
  'michael.jones@dermclinic.com': 'demo123',
};

export const login = (email: string, password: string): AuthUser | null => {
  if (!isBrowser) return null;
  
  if (DERMATOLOGIST_CREDENTIALS[email] === password) {
    // In a real app, dermatologist info would come from backend
    const user: AuthUser = {
      id: email === 'sarah.smith@dermclinic.com' ? 'dr-smith' : 'dr-jones',
      name: email === 'sarah.smith@dermclinic.com' ? 'Dr. Sarah Smith' : 'Dr. Michael Jones',
      email,
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  }
  return null;
};

export const logout = (): void => {
  if (!isBrowser) return;
  localStorage.removeItem(AUTH_KEY);
};

export const getCurrentUser = (): AuthUser | null => {
  if (!isBrowser) return null;
  const user = localStorage.getItem(AUTH_KEY);
  return user ? JSON.parse(user) : null;
};

export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};
