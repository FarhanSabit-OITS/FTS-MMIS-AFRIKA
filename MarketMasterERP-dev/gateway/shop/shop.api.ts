import { ShopListResponse, Shop } from "../../types/shop/dto";
import { ShopListFilter, ShopRequest } from "../../types/shop/request";
import { api } from "../api";
import { Response } from "@/types/base";

export const ShopAPI = {
  list: (params?: ShopListFilter) =>
    api.get<ShopListResponse>("/shops", { params }),

  getById: (id: string) =>
    api.get<{ success: boolean; data: Shop }>(`/shops/${id}`),

  create: (data: ShopRequest) => api.post<Response<Shop>>("/shops", data),

  update: ({ id, ...data }: ShopRequest) =>
    api.put<Response<Shop>>(`/shops/${id}`, data),

  delete: (id: string) => api.delete<Response<Shop>>(`/shops/${id}`),
};
