import { apiClient } from "@/lib/api-client";
import type { Withdrawal, WithdrawalsParams, WithdrawalsResponse } from "../types";

const basePath = "/api/admin/withdrawals";

export const withdrawalsApi = {
  list: (params: WithdrawalsParams): Promise<WithdrawalsResponse> =>
    apiClient.get(basePath, { params }),
  getById: (id: string): Promise<Withdrawal> => apiClient.get(`${basePath}/${id}`),
};
