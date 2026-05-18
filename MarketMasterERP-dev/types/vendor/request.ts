import { PaginationRequest } from "../base";
import { KycStatus } from "../user/dto";

export type VendorListFilter = PaginationRequest & {
  kycStatus?: KycStatus;
  marketId?: string;
  vatRegistered?: boolean;
  sortBy?: "vendorCode" | "businessName" | "createdAt" | "updatedAt";
  order?: "asc" | "desc";
};
