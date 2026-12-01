import { useMutation, useQueryClient } from "@tanstack/react-query";
import { settlementsApi } from "./api";
import { settlementsQueryKeys } from "./queries";
import type { CreateSettlementPayload } from "../types";

export const useCreateSettlementMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSettlementPayload) => settlementsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settlementsQueryKeys.all });
    },
  });
};

export const useProcessSettlementMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => settlementsApi.process(id),
    // Refetch on failure too: the server flips the row to "processing" or
    // "failed" before the transfer outcome is known.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: settlementsQueryKeys.all });
    },
  });
};
