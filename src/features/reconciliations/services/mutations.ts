import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reconciliationsApi } from "./api";
import { reconciliationsQueryKeys } from "./queries";
import type { CreateReconciliationPayload } from "../types";

const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () =>
    void queryClient.invalidateQueries({ queryKey: reconciliationsQueryKeys.all });
};

export const useCreateReconciliationMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (payload: CreateReconciliationPayload) =>
      reconciliationsApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useRunReconciliationMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => reconciliationsApi.run(id),
    onSettled: invalidate,
  });
};

export const useIntegrityCheckMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (body: { lookbackDays?: number; tolerance?: number }) =>
      reconciliationsApi.runIntegrityCheck(body),
    // A found discrepancy is recorded as a new reconciliation row.
    onSuccess: invalidate,
  });
};
