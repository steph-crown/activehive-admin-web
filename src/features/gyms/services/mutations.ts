import { useMutation, useQueryClient } from "@tanstack/react-query";
import { gymsApi, type UpdateGymPayload } from "./api";
import { gymsQueryKeys } from "./queries";

const invalidateGyms = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({
    queryKey: gymsQueryKeys.all,
  });
};

export const useDeactivateGymMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => gymsApi.deactivateGym(id),
    onSuccess: () => {
      invalidateGyms(queryClient);
    },
  });
};

export const useActivateGymMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => gymsApi.activateGym(id),
    onSuccess: () => {
      invalidateGyms(queryClient);
    },
  });
};

export const useUpdateGymMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateGymPayload }) =>
      gymsApi.updateGym(id, payload),
    onSuccess: () => {
      invalidateGyms(queryClient);
    },
  });
};
