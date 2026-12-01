import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type {
  CreateReconciliationPayload,
  IntegrityReport,
  Reconciliation,
  ReconciliationsListParams,
} from "../types";

const basePath = "/api/finance/reconciliations";

type ListResponse = {
  data: Reconciliation[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export const reconciliationsApi = {
  getAll: async (
    params: ReconciliationsListParams = {},
  ): Promise<PaginatedResponse<Reconciliation>> => {
    const res = await apiClient.get<ListResponse>(basePath, { params });
    return {
      data: res.data,
      pagination: {
        page: res.page,
        limit: res.limit,
        total: res.total,
        totalPages: res.totalPages,
      },
    };
  },
  create: (payload: CreateReconciliationPayload): Promise<Reconciliation> =>
    apiClient.post(basePath, payload),
  run: (id: string): Promise<Reconciliation> =>
    apiClient.post(`${basePath}/${id}/run`),
  runIntegrityCheck: (body: {
    lookbackDays?: number;
    tolerance?: number;
  }): Promise<IntegrityReport> =>
    apiClient.post("/api/finance/integrity-check", body),
};
