import { apiClient } from "@/lib/api-client";
import type { CreatePaymentAccountPayload, PaymentAccount } from "../types";

// Mounted on the payments controller; the API has no update, activate or
// delete route for system payment accounts.
const basePath = "/api/payments/accounts";

export const paymentAccountsApi = {
  getAll: (): Promise<PaymentAccount[]> => apiClient.get(basePath),
  getDefault: (): Promise<PaymentAccount | null> =>
    apiClient.get(`${basePath}/default`),
  create: (payload: CreatePaymentAccountPayload): Promise<PaymentAccount> =>
    apiClient.post(basePath, payload),
};
