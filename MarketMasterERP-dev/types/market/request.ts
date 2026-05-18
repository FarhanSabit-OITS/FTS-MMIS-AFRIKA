import { GateStaff, Market, MarketLevel } from "./dto";

export interface MarketListFilter {
  page?: number;
  limit?: number;
  search?: string;
  cityId?: string;
  status?: string;
}

export interface GateStaffListFilter {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  marketId?: string;
}

export type MarketRequest = Pick<
  Market,
  | "name"
  | "description"
  | "address"
  | "website"
  | "cityId"
  | "marketType"
  | "status"
  | "totalSections"
  | "totalLevels"
  | "openingTime"
  | "closingTime"
  | "operatingDays"
> & { id?: Market["id"] };

export type MarketLevelRequest = Pick<
  MarketLevel,
  | "name"
  | "description"
  | "accessType"
  | "levelNumber"
  | "uniqueCode"
  | "hasElevator"
  | "hasEscalator"
  | "hasRestrooms"
  | "hasParking"
  | "wheelchairAccess"
  | "emergencyExits"
  | "marketId"
> & { id?: MarketLevel["id"] };

export type GateStaffRequest = Pick<
  GateStaff,
  "name" | "email" | "phone" | "marketId" | "workingHours" | "permissions"
> & { id?: GateStaff["id"] };
