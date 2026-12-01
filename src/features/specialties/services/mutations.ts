import { useMutation, useQueryClient } from "@tanstack/react-query";
import { specialtiesApi } from "./api";
import { specialtiesQueryKeys } from "./queries";
import type { SpecialtyPayload } from "../types";

const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () =>
    void queryClient.invalidateQueries({ queryKey: specialtiesQueryKeys.all });
};

export const useCreateSpecialtyMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (payload: SpecialtyPayload) => specialtiesApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateSpecialtyMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SpecialtyPayload }) =>
      specialtiesApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteSpecialtyMutation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => specialtiesApi.remove(id),
    onSuccess: invalidate,
  });
};
