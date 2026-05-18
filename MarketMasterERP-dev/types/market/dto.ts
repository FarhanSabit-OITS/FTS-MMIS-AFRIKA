export const OperatingDays = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export const MarketStatus = [
  "ACTIVE",
  "INACTIVE",
  "UNDER_MAINTENANCE",
] as const;

export const MarketType = ["PERMANENT", "TEMPORARY", "MOBILE"] as const;

export interface Market {
  id: string;
  cityId: string;
  name: string;
  uniqueCode: string;
  displayName: string | null;
  description: string | null;
  address: string;
  marketType: (typeof MarketType)[number];
  categories: string[];
  totalLevels: number;
  totalSections: number;
  totalShops: number;
  totalStalls: number;
  occupiedShops: number;
  occupiedStalls: number;
  maxCapacity: number | null;
  openingTime: string;
  closingTime: string;
  operatingDays: (typeof OperatingDays)[number][];
  is24Hours: boolean;
  holidaySchedule: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  website: string | null;
  managerName: string | null;
  averageRent: number | null;
  securityDeposit: number | null;
  monthlyMaintenanceFee: number | null;
  status: (typeof MarketStatus)[number];
  establishmentDate: string | null;
  lastRenovation: string | null;
  notes: string | null;
  createdByAdminId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const MarketLevelAccessType = [
  "PUBLIC",
  "RESTRICTED",
  "STAFF_ONLY",
  "VIP",
  "MEMBERS_ONLY",
] as const;

export interface MarketLevel {
  id: string;
  marketId: Market["id"];
  levelNumber: number;
  uniqueCode: string;
  name: string;
  description: string;
  accessType: (typeof MarketLevelAccessType)[number];
  hasElevator: boolean;
  hasEscalator: boolean;
  hasRestrooms: boolean;
  hasParking: boolean;
  totalSections: number;
  totalShops: number;
  totalStalls: number;
  wheelchairAccess: boolean;
  emergencyExits: number;
  status: "ACTIVE";
  isOperational: boolean;
  lastInspection: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  sections: unknown[];
}

export const GateStaffStatus = [
  "ACTIVE",
  "INACTIVE",
  "SUSPENDED",
  "PENDING",
  "DELETED",
] as const;

export interface GateStaff {
  id: string;
  adminId: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  status: (typeof GateStaffStatus)[number];
  marketId: string;
  marketName: string;
  marketCode: string;
  assignedSection: string;
  workingHours: {
    start: string;
    end: string;
    days: (typeof OperatingDays)[number][];
  };
  permissions: {
    canScanTokens: boolean;
    canViewReports: boolean;
    canIssueGuestPass: boolean;
  };
  createdAt: string;
}
