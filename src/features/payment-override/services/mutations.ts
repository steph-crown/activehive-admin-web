import { useMutation } from "@tanstack/react-query";
import { paymentOverrideApi } from "./api";
import type { OverridePaymentPayload } from "../types";

export const useOverridePaymentStatusMutation = () =>
  useMutation({
    mutationFn: ({
      paymentId,
      payload,
    }: {
      paymentId: string;
      payload: OverridePaymentPayload;
    }) => paymentOverrideApi.updateStatus(paymentId, payload),
  });
