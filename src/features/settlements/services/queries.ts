import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { settlementsApi } from "./api";
import type { PaginatedResponse } from "@/lib/types";
import type { Settlement, SettlementsListParams } from "../types";

export const settlementsQueryKeys = {
  all: ["settlements"] as const,
  list: () => [...settlementsQueryKeys.all, "list"] as const,
};

export const useSettlementsQuery = (params: SettlementsListParams = {}) =>
  useQuery<PaginatedResponse<Settlement>>({
    queryKey: [...settlementsQueryKeys.list(), params],
    queryFn: () => settlementsApi.getSettlements(params),
    placeholderData: keepPreviousData,
  });
