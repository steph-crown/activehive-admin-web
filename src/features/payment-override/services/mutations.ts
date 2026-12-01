import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentOverrideApi } from "./api";
import { adminPaymentsQueryKeys } from "./queries";
import type { OverridePaymentPayload } from "../types";

export const useOverridePaymentStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      paymentId,
      payload,
    }: {
      paymentId: string;
      payload: OverridePaymentPayload;
    }) => paymentOverrideApi.updateStatus(paymentId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminPaymentsQueryKeys.all });
    },
  });
};
