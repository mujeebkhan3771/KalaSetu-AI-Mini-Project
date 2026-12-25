export type UserRole = 'SUPERADMIN' | 'ADMIN' | 'BUYER' | 'ARTISAN';
export type PublicSignupRole = 'ARTISAN' | 'BUYER';
export type SuperadminCreatableRole = 'ARTISAN' | 'BUYER' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: UserRole;
  preferredLanguage: string;
  state: string | null;
  district: string | null;
  craftCluster: string | null;
  mosjeBeneficiaryId: string | null;
  organizationName: string | null;
  isVerified: boolean;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CraftBenchmark {
  id: string;
  craftCategory: string;
  typicalRegion: string;
  avgRetailMinInr: number;
  avgRetailMaxInr: number;
  avgB2bMinInr: number;
  avgB2bMaxInr: number;
  skilledHourlyRateInr: number;
  marketNotes: string;
  createdAt: string;
  updatedAt: string;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'SUPERADMIN':
      return '/superadmin';
    case 'ADMIN':
      return '/admin';
    case 'ARTISAN':
      return '/artisan';
    case 'BUYER':
      return '/marketplace';
  }
}

export function canSubmitRfq(role?: UserRole | null): boolean {
  return role === 'BUYER' || role === 'ADMIN' || role === 'SUPERADMIN';
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'SUPERADMIN':
      return 'Superadmin';
    case 'ADMIN':
      return 'MoSJE Admin';
    case 'ARTISAN':
      return 'Artisan';
    case 'BUYER':
      return 'B2B Buyer';
  }
}

export const PREFERRED_LANGUAGES = [
  { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ta-IN', label: 'தமிழ் (Tamil)' },
  { code: 'te-IN', label: 'తెలుగు (Telugu)' },
  { code: 'mr-IN', label: 'मराठी (Marathi)' },
  { code: 'bn-IN', label: 'বাংলা (Bengali)' },
] as const;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;
