import { apiClient } from "@/lib/api-client";
import type {
  CreatePaymentAccountPayload,
  PaymentAccount,
  UpdatePaymentAccountPayload,
} from "../types";

// Mounted on the payments controller.
const basePath = "/api/payments/accounts";

export const paymentAccountsApi = {
  getAll: (): Promise<PaymentAccount[]> => apiClient.get(basePath),
  getDefault: (): Promise<PaymentAccount | null> =>
    apiClient.get(`${basePath}/default`),
  create: (payload: CreatePaymentAccountPayload): Promise<PaymentAccount> =>
    apiClient.post(basePath, payload),
  update: (id: string, payload: UpdatePaymentAccountPayload): Promise<PaymentAccount> =>
    apiClient.patch(`${basePath}/${id}`, payload),
  setActive: (id: string, active: boolean): Promise<PaymentAccount> =>
    apiClient.post(`${basePath}/${id}/${active ? "activate" : "deactivate"}`),
  setDefault: (id: string): Promise<PaymentAccount> =>
    apiClient.post(`${basePath}/${id}/set-default`),
  remove: (id: string): Promise<{ message: string }> =>
    apiClient.delete(`${basePath}/${id}`),
};
