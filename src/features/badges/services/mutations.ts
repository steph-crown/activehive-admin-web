import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { BadgePayload } from "../types";
import { badgesApi } from "./api";
import { badgesQueryKeys } from "./queries";

const useInvalidateBadges = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: badgesQueryKeys.all });
};

export const useCreateBadgeMutation = () => {
  const invalidate = useInvalidateBadges();
  return useMutation({
    mutationFn: (payload: BadgePayload) => badgesApi.createBadge(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateBadgeMutation = () => {
  const invalidate = useInvalidateBadges();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<BadgePayload> }) =>
      badgesApi.updateBadge(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteBadgeMutation = () => {
  const invalidate = useInvalidateBadges();
  return useMutation({
    mutationFn: (id: string) => badgesApi.deleteBadge(id),
    onSuccess: invalidate,
  });
};
