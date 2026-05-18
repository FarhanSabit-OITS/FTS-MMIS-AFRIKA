import { queryOptions } from "@tanstack/react-query";
import {
  GateStaffListFilter,
  MarketListFilter,
} from "../../types/market/request";
import { MarketAPI } from "./market.api";

export const MarketQuery = {
  all: queryOptions({
    queryKey: ["markets"],
    queryFn: () => [],
  }),

  levels: queryOptions({
    queryKey: ["markets", "levels"],
    queryFn: () => [],
  }),

  gateStaff: queryOptions({
    queryKey: ["markets", "gateStaff"],
    queryFn: () => [],
  }),

  list: (params?: MarketListFilter) =>
    queryOptions({
      queryKey: [...MarketQuery.all.queryKey, "list", params],
      queryFn: () => MarketAPI.list(params),
      select: (response) => response.data,
    }),

  details: (marketId: string) =>
    queryOptions({
      queryKey: [...MarketQuery.all.queryKey, "details", marketId],
      queryFn: () => MarketAPI.details(marketId),
      select: (response) => response.data.data,
    }),

  nameList: () =>
    queryOptions({
      queryKey: [...MarketQuery.all.queryKey, "nameList"],
      queryFn: () => MarketAPI.nameList(),
      select: (response) => response.data.data,
      staleTime: Infinity,
    }),

  cities: () =>
    queryOptions({
      queryKey: [...MarketQuery.all.queryKey, "cities"],
      queryFn: () => MarketAPI.cities(),
      select: (response) => response.data.data,
      staleTime: Infinity,
    }),

  levelList: (marketId: string) =>
    queryOptions({
      queryKey: [...MarketQuery.levels.queryKey, "list", marketId],
      queryFn: () => MarketAPI.levelList(marketId),
      select: (response) => response.data.data,
      enabled: !!marketId,
    }),

  gateStaffList: (params?: GateStaffListFilter) =>
    queryOptions({
      queryKey: [...MarketQuery.gateStaff.queryKey, "list", params],
      queryFn: () => MarketAPI.gateStaffList(params),
      select: (response) => response.data,
    }),

  getStaffStats: () =>
    queryOptions({
      queryKey: [...MarketQuery.gateStaff.queryKey, "stats"],
      queryFn: () => MarketAPI.gateStaffStats(),
      select: (response) => response.data.data,
    }),
};
