import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { reconciliationsApi } from "./api";
import type { PaginatedResponse } from "@/lib/types";
import type { Reconciliation, ReconciliationsListParams } from "../types";

export const reconciliationsQueryKeys = {
  all: ["reconciliations"] as const,
  list: () => [...reconciliationsQueryKeys.all, "list"] as const,
};

export const useReconciliationsQuery = (params: ReconciliationsListParams = {}) =>
  useQuery<PaginatedResponse<Reconciliation>>({
    queryKey: [...reconciliationsQueryKeys.list(), params],
    queryFn: () => reconciliationsApi.getAll(params),
    placeholderData: keepPreviousData,
  });
