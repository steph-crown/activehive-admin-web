import { apiClient } from "@/lib/api-client";
import type {
  AdminPaymentsParams,
  AdminPaymentsResponse,
  OverriddenPayment,
  OverridePaymentPayload,
} from "../types";

export const paymentOverrideApi = {
  search: (params: AdminPaymentsParams): Promise<AdminPaymentsResponse> =>
    apiClient.get("/api/admin/payments", { params }),
  updateStatus: (
    paymentId: string,
    payload: OverridePaymentPayload,
  ): Promise<OverriddenPayment> =>
    apiClient.put(`/api/payments/${encodeURIComponent(paymentId)}/status`, payload),
};
