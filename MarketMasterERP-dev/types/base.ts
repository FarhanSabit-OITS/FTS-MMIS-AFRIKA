export type Response<T = void> = {
  success: boolean;
  message: string;
  statusCode: number;
} & (T extends void ? {} : { data: T });

export type PaginationRequest = {
  page?: number;
  limit?: number;
  search?: string;
};

export type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type PaginatedResponse<T = void> = Response & {
  data: T[];
  pagination: Pagination;
};

/**
 * This is to provide temorary support to the old API responses. It should not be used in the new ones.
 * @deprecated
 */
export type LegacyPagination = {
  currentPage: number;
  totalCount: number;
  totalPages: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
};
