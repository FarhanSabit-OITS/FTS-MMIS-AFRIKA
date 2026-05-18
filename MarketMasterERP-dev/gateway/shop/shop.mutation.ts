import { mutationOptions } from "@tanstack/react-query";
import { ShopAPI } from "./shop.api";

export const ShopMutation = {
  create: mutationOptions({
    mutationFn: ShopAPI.create,
  }),

  update: mutationOptions({
    mutationFn: ShopAPI.update,
  }),

  delete: mutationOptions({
    mutationFn: ShopAPI.delete,
  }),
};
