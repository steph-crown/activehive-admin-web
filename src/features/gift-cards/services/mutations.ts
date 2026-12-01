import { useMutation, useQueryClient } from "@tanstack/react-query";
import { giftCardsApi } from "./api";
import { giftCardsQueryKeys } from "./queries";
import type { CreateGiftCardPayload } from "../types";

export const useCreateGiftCardMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGiftCardPayload) => giftCardsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: giftCardsQueryKeys.all });
    },
  });
};

export const useVoidGiftCardMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => giftCardsApi.void(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: giftCardsQueryKeys.all });
    },
  });
};
