export type StoreType = 'retail' | 'hospital';
export type StockStatus = 'available' | 'low' | 'out';
export type ServicePlan = 'self' | 'managed';
export type Language = 'en' | 'hi';
export type AppView = 'public' | 'portal' | 'poster' | 'plans';

export interface StoreProfile {
  storeName: string;
  tagline: string;
  storeType: StoreType;
  licenceHolderName: string;
  form20Number: string;
  form21Number: string;
  licenceValidTill: string;
  drugLicenceIssueAuthority: string;
  address: string;
  district: string;
  state: string;
  pinCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  gstNumber: string;
  openingHours: string;
  websiteUrl: string;
  mapLink: string;
  circularRef: string;
  lastStockUpdated: string; // ISO date string
  servicePlan: ServicePlan;
  ownerLoggedIn?: boolean;
}

export interface PharmacistProfile {
  fullName: string;
  registrationNumber: string;
  councilName: string;
  qualification: string;
  validTill: string;
  dutyHours: string;
  photoDataUrl: string | null;
  consentVerified: boolean;
  consentDate: string;
}

export interface MedicineItem {
  id: string;
  medicineName: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  category: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM or MM/YYYY
  packSize: string;
  quantity: number;
  mrp: number;
  ptr: number; // Price to Retailer (purchase price)
  ptc: number; // Price to Consumer (selling price)
  status: StockStatus;
  schedule?: string;
}

export interface UpdateLogEntry {
  id: string;
  timestamp: string;
  source: 'excel' | 'manual' | 'sample' | 'profile';
  updatedBy: string;
  mode?: 'replace' | 'merge';
  itemsCount: number;
  note: string;
}

export interface DemoState {
  store: StoreProfile;
  pharmacist: PharmacistProfile;
  medicines: MedicineItem[];
  updateLogs: UpdateLogEntry[];
}
