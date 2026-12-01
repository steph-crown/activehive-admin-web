import { apiClient } from "@/lib/api-client";
import type { OverriddenPayment, OverridePaymentPayload } from "../types";

export const paymentOverrideApi = {
  updateStatus: (
    paymentId: string,
    payload: OverridePaymentPayload,
  ): Promise<OverriddenPayment> =>
    apiClient.put(`/api/payments/${encodeURIComponent(paymentId)}/status`, payload),
};
