import { useMutation, useQueryClient } from "@tanstack/react-query";
import { trainerVerificationApi } from "./api";
import { trainerVerificationQueryKeys } from "./queries";
import type { ReviewVerificationPayload } from "../types";

export const useReviewVerificationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewVerificationPayload;
    }) => trainerVerificationApi.review(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: trainerVerificationQueryKeys.all,
      });
    },
  });
};
