export enum Role {
  SUPER_ADMIN = "SuperAdmin",
  MARKET_ADMIN = "MarketMaster",
  VENDOR = "Vendor",
  SUPPLIER = "Supplier",
  GATE_STAFF = "GateCounter",
  USER = "Guest",
}

export type KycStatus =
  | "NOT_SUBMITTED"
  | "PENDING"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED";

export interface Me {
  id: string;
  email: string;
  phone: string;
  name: string;
  role: Role;
  requiresAccountClaim: boolean;
  kycStatus: KycStatus;
  businessId: string;
  vendorId: string;
  marketId: string;
  marketName: string;
  secondaryLabel: string;
  shopId: string;
  shopNumber: string;
  shopName: string;
}
