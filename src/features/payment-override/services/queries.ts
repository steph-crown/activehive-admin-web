import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { paymentOverrideApi } from "./api";
import type { AdminPaymentsParams, AdminPaymentsResponse } from "../types";

export const adminPaymentsQueryKeys = {
  all: ["admin-payments"] as const,
  list: (params: AdminPaymentsParams) =>
    [...adminPaymentsQueryKeys.all, "list", params] as const,
};

export const useAdminPaymentsQuery = (params: AdminPaymentsParams) =>
  useQuery<AdminPaymentsResponse>({
    queryKey: adminPaymentsQueryKeys.list(params),
    queryFn: () => paymentOverrideApi.search(params),
    placeholderData: keepPreviousData,
  });
