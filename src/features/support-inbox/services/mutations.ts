import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supportInboxApi } from "./api";
import { supportInboxQueryKeys } from "./queries";
import type { ReplySupportPayload, SupportMessageStatus } from "../types";

export const useSupportStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: SupportMessageStatus }) =>
      supportInboxApi.setStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: supportInboxQueryKeys.all });
    },
  });
};

export const useSupportReplyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ReplySupportPayload }) =>
      supportInboxApi.reply(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: supportInboxQueryKeys.all });
    },
  });
};
