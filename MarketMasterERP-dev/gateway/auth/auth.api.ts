import { Me } from "@/types/user/dto";
import { Response } from "@/types/base";
import { api } from "../api";

export const AuthAPI = {
  me: () => api.get<Response<Me>>("/auth/me"),
};
