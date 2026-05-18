import { mutationOptions } from "@tanstack/react-query";
import { MarketAPI } from "./market.api";

export const MarketMutation = {
  create: mutationOptions({
    mutationFn: MarketAPI.create,
  }),

  update: mutationOptions({
    mutationFn: MarketAPI.update,
  }),

  delete: mutationOptions({
    mutationFn: MarketAPI.delete,
  }),

  createLevel: mutationOptions({
    mutationFn: MarketAPI.createLevel,
  }),

  updateLevel: mutationOptions({
    mutationFn: MarketAPI.updateLevel,
  }),

  deleteLevel: mutationOptions({
    mutationFn: MarketAPI.deleteLevel,
  }),

  createGateStaff: mutationOptions({
    mutationFn: MarketAPI.createGateStaff,
  }),

  updateGateStaff: mutationOptions({
    mutationFn: MarketAPI.updateGateStaff,
  }),

  deleteGateStaff: mutationOptions({
    mutationFn: MarketAPI.deleteGateStaff,
  }),
};
