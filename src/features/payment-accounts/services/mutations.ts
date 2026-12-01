import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentAccountsApi } from "./api";
import { paymentAccountsQueryKeys } from "./queries";
import type { CreatePaymentAccountPayload } from "../types";

export const useCreatePaymentAccountMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePaymentAccountPayload) =>
      paymentAccountsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: paymentAccountsQueryKeys.all,
      });
    },
  });
};
