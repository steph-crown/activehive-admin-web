import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import type {
  ChallengeStatus,
  ParticipantStatus,
  CreateChallengePayload, UpdateChallengePayload,
} from "../types";
import { challengesApi } from "./api";
import { challengesQueryKeys } from "./queries";

const invalidateChallenges = (
  queryClient: ReturnType<typeof useQueryClient>,
) => {
  queryClient.invalidateQueries({
    queryKey: challengesQueryKeys.list(),
  });
};

/** A 404 means the challenge was removed elsewhere, so refresh the list. */
const refreshOnNotFound = (
  queryClient: ReturnType<typeof useQueryClient>,
  error: unknown,
) => {
  if (isAxiosError(error) && error.response?.status === 404) {
    invalidateChallenges(queryClient);
  }
};

export const useCreateChallengeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateChallengePayload) =>
      challengesApi.createChallenge(payload),
    onSuccess: () => {
      invalidateChallenges(queryClient);
    },
  });
};

export const useUpdateChallengeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateChallengePayload) =>
      challengesApi.updateChallenge(payload),
    onError: (error) => refreshOnNotFound(queryClient, error),
    onSuccess: () => {
      invalidateChallenges(queryClient);
    },
  });
};

export const useDeleteChallengeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => challengesApi.deleteChallenge(id),
    onError: (error) => refreshOnNotFound(queryClient, error),
    onSuccess: () => {
      invalidateChallenges(queryClient);
    },
  });
};

export const useUpdateChallengeStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ChallengeStatus }) =>
      challengesApi.updateChallengeStatus(id, status),
    onError: (error) => refreshOnNotFound(queryClient, error),
    onSuccess: () => {
      invalidateChallenges(queryClient);
    },
  });
};

export const useUpdateParticipantStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      challengeId,
      participantId,
      status,
      reason,
    }: {
      challengeId: string;
      participantId: string;
      status: ParticipantStatus;
      reason?: string;
    }) =>
      challengesApi.updateParticipantStatus(
        challengeId,
        participantId,
        status,
        reason,
      ),
    onError: (error) => refreshOnNotFound(queryClient, error),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: challengesQueryKeys.all });
    },
  });
};
