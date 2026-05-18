import { queryOptions } from "@tanstack/react-query";
import { AuthAPI } from "./auth.api";

export const AuthQuery = {
  all: queryOptions({
    queryKey: ["auth"],
    queryFn: () => [],
  }),

  me: () =>
    queryOptions({
      queryKey: [...AuthQuery.all.queryKey, "me"],
      queryFn: AuthAPI.me,
      staleTime: Infinity,
      select: (res) => res.data.data,
    }),
};
