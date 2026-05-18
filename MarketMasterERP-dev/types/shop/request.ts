import { PaginationRequest } from "../base";
import { Shop } from "./dto";

export interface ShopListFilter extends PaginationRequest {
  marketId?: string;
  status?: string;
  occupationStatus?: string;
  shopType?: string;
  memberId?: string;
}

export type ShopRequest = Pick<
  Shop,
  | "shopName"
  | "shopNumber"
  | "monthlyRent"
  | "securityDeposit"
  | "maintenanceFee"
  | "paymentDay"
  | "gracePeriodDays"
  | "contractStartDate"
  | "contractEndDate"
  | "shopType"
  | "levelId"
  | "marketId"
  | "locationDescription"
  | "hasElectricity"
  | "hasWaterSupply"
  | "hasStorage"
  | "hasAirConditioning"
  | "hasDisplayWindow"
  | "hasSecurityShutter"
  | "internetConnection"
> & { id?: Shop["id"] };
