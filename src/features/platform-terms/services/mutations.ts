import { useMutation, useQueryClient } from "@tanstack/react-query";
import { platformTermsApi } from "./api";
import { platformTermsQueryKeys } from "./queries";
import type { PlatformTermsPayload } from "../types";

const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () =>
    void queryClient.invalidateQueries({ queryKey: platformTermsQueryKeys.all });
};

export const useCreatePlatformTermsMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (payload: PlatformTermsPayload) => platformTermsApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdatePlatformTermsMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<PlatformTermsPayload> }) =>
      platformTermsApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const usePublishPlatformTermsMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => platformTermsApi.publish(id),
    onSuccess: invalidate,
  });
};

export const useDeletePlatformTermsMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => platformTermsApi.remove(id),
    onSuccess: invalidate,
  });
};
