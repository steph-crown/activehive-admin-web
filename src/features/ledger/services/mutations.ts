import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ledgerApi } from "./api";
import { ledgerQueryKeys } from "./queries";
import type { LedgerAdjustmentPayload } from "../types";

export const useCreateLedgerAdjustmentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LedgerAdjustmentPayload) => ledgerApi.createAdjustment(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ledgerQueryKeys.all });
    },
  });
};
