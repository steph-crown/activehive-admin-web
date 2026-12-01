import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type {
  CreateSettlementPayload,
  Settlement,
  SettlementsListParams,
} from "../types";

const basePath = "/api/finance/settlements";

type SettlementsListResponse = {
  data: Settlement[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export const settlementsApi = {
  getSettlements: async (
    params: SettlementsListParams = {},
  ): Promise<PaginatedResponse<Settlement>> => {
    const res = await apiClient.get<SettlementsListResponse>(basePath, { params });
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
  create: (payload: CreateSettlementPayload): Promise<Settlement> =>
    apiClient.post(basePath, payload),
  process: (id: string): Promise<Settlement> =>
    apiClient.post(`${basePath}/${id}/process`),
};
