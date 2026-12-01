import { usersQueryKeys } from "@/features/users/services/queries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  gymOwnersApi,
  type ApproveStepPayload,
  type UpdateGymOwnerPayload,
} from "./api";
import { gymsQueryKeys } from "@/features/gyms/services/queries";
import { gymOwnersQueryKeys } from "./queries";

const invalidateGymOwners = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({
    queryKey: gymOwnersQueryKeys.list(),
  });
  queryClient.invalidateQueries({ queryKey: usersQueryKeys.all });
  queryClient.invalidateQueries({ queryKey: gymsQueryKeys.all });
};

export const useApproveStepMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: ApproveStepPayload;
    }) => gymOwnersApi.approveStep(userId, payload),
    onSuccess: () => {
      invalidateGymOwners(queryClient);
    },
  });
};

export const useUpdateGymOwnerMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateGymOwnerPayload;
    }) => gymOwnersApi.updateGymOwner(id, payload),
    onSuccess: () => {
      invalidateGymOwners(queryClient);
    },
  });
};

export const useDeactivateGymOwnerMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      gymOwnersApi.deactivateGymOwner(id, reason),
    onSuccess: () => {
      invalidateGymOwners(queryClient);
    },
  });
};

export const useActivateGymOwnerMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => gymOwnersApi.activateGymOwner(id),
    onSuccess: () => {
      invalidateGymOwners(queryClient);
    },
  });
};
