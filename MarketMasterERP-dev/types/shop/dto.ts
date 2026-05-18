import { Response } from "../base";

export interface User {
  id: string;
  email: string;
  phone: string;
}

export interface Stakeholder {
  id: string;
  userId: string;
  stakeholderType: string;
  kycStatus: string;
  kycSubmittedAt: string | null;
  kycVerifiedAt: string | null;
  kycVerifiedByAdminId: string | null;
  kycDocuments: unknown | null;
  bankAccountDetails: unknown | null;
  taxComplianceStatus: string;
  businessRating: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  user: User;
}

export interface Member {
  id: string;
  stakeholderId: string;
  membershipNumber: string;
  membershipType: string;
  membershipSince: string;
  membershipExpiry: string | null;
  businessName: string;
  businessType: string;
  registrationNumber: string;
  taxIdNumber: string;
  tradeLicenseNumber: string;
  yearsInBusiness: number | null;
  stakeholder: Stakeholder;
}

export const ShopType = [
  "RETAIL",
  "WHOLESALE",
  "SERVICE",
  "FOOD",
  "ELECTRONICS",
  "CLOTHING",
  "FURNITURE",
  "JEWELRY",
  "PHARMACY",
  "STATIONERY",
  "OTHER",
] as const;

export interface Shop {
  id: string;
  marketId: string;
  levelId: string;
  shopNumber: string;
  shopName: string;
  shopType: (typeof ShopType)[number];
  locationDescription: string | null;
  accessPoints: unknown[];
  hasElectricity: boolean;
  hasWaterSupply: boolean;
  hasStorage: boolean;
  hasAirConditioning: boolean;
  hasDisplayWindow: boolean;
  hasSecurityShutter: boolean;
  electricityMeterNumber: string | null;
  waterMeterNumber: string | null;
  internetConnection: boolean;
  monthlyRent: number | null;
  securityDeposit: number | null;
  maintenanceFee: number | null;
  contractStartDate: string | null;
  contractEndDate: string | null;
  paymentDay: number;
  gracePeriodDays: number;
  status: string;
  occupationStatus: string;
  lastRenovation: string | null;
  inspectionDueDate: string | null;
  inventoryValue: string | null;
  createdById: string;
  marketMasterId: string;
  createdAt: string;
  updatedAt: string;
  market: {
    id: string;
    name: string;
    address: string;
    status: string;
  };
  member: Member;
}

export interface ShopPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export type ShopListResponse = Response<Shop[]> & {
  pagination: ShopPagination;
};
