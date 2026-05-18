import { PaginatedResponse, Response } from "@/types/base";
import { GateStaff, Market, MarketLevel } from "@/types/market/dto";
import {
  GateStaffRequest,
  MarketLevelRequest,
  MarketListFilter,
  GateStaffListFilter,
  MarketRequest,
} from "@/types/market/request";
import { api } from "../api";
import { GateStaffStats } from "@/types/market/response";

export const MarketAPI = {
  list: (params?: MarketListFilter) =>
    api.get<PaginatedResponse<Market>>("/markets", { params }),

  details: (id: string) => api.get<Response<Market>>(`/markets/${id}`),

  nameList: () =>
    api.get<Response<{ id: string; name: string }[]>>(
      "/markets/market-name-list",
    ),

  cities: () => api.get<Response<{ id: string; name: string }[]>>("/cities"),

  create: (data: MarketRequest) => api.post<Response<Market>>("/markets", data),

  update: ({ id, ...data }: MarketRequest) =>
    api.put<Response<Market>>(`/markets/${id}`, data),

  delete: (id: string) => api.delete<Response<Market>>(`/markets/${id}`),

  levelList: (marketId: string) =>
    api.get<Response<MarketLevel[]>>(`/marketLevels/by-market/${marketId}`),

  createLevel: (data: MarketLevelRequest) =>
    api.post<Response<MarketLevel>>(`/marketLevels`, data),

  updateLevel: ({ id, ...data }: MarketLevelRequest) =>
    api.put<Response<MarketLevel>>(`/marketLevels/${id}`, data),

  deleteLevel: (id: string) =>
    api.delete<Response<MarketLevel>>(`/marketLevels/${id}`),

  createGateStaff: (data: GateStaffRequest) =>
    api.post<Response<GateStaffRequest>>(`/market/gate-counter-staffs`, data),

  updateGateStaff: ({ id, ...data }: GateStaffRequest) =>
    api.put<Response<GateStaffRequest>>(
      `/market/gate-counter-staffs/${id}`,
      data,
    ),

  deleteGateStaff: (id: string) =>
    api.delete<Response<GateStaff>>(`/market/gate-counter-staffs/${id}`),

  gateStaffList: (params?: GateStaffListFilter) =>
    api.get<PaginatedResponse<GateStaff>>(`/market/gate-counter-staffs`, {
      params,
    }),

  gateStaffStats: () =>
    api.get<Response<GateStaffStats>>(`/market/gate-counter-staffs/stats`),
};
