import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "./api";
import { applicationsQueryKeys } from "./queries";
import type { ApproveStepPayload, FinalizePayload } from "../types";

const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () =>
    void queryClient.invalidateQueries({ queryKey: applicationsQueryKeys.all });
};

export const useApproveApplicationStepMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ApproveStepPayload }) =>
      applicationsApi.approveStep(id, payload),
    onSettled: invalidate,
  });
};

export const useFinalizeApplicationMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: FinalizePayload }) =>
      applicationsApi.finalize(id, payload),
    onSettled: invalidate,
  });
};
