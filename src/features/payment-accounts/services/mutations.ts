import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentAccountsApi } from "./api";
import { paymentAccountsQueryKeys } from "./queries";
import type { CreatePaymentAccountPayload, UpdatePaymentAccountPayload } from "../types";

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

const useInvalidateAccounts = () => {
  const queryClient = useQueryClient();
  return () =>
    void queryClient.invalidateQueries({ queryKey: paymentAccountsQueryKeys.all });
};

export const useUpdatePaymentAccountMutation = () => {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePaymentAccountPayload }) =>
      paymentAccountsApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useSetPaymentAccountActiveMutation = () => {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      paymentAccountsApi.setActive(id, active),
    onSuccess: invalidate,
  });
};

export const useSetDefaultPaymentAccountMutation = () => {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: (id: string) => paymentAccountsApi.setDefault(id),
    onSuccess: invalidate,
  });
};

export const useDeletePaymentAccountMutation = () => {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: (id: string) => paymentAccountsApi.remove(id),
    onSuccess: invalidate,
  });
};
