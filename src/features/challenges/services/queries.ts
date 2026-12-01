import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { PaginatedResponse } from "@/lib/types";
import type { ChallengeParticipant, PlatformChallenge } from "../types";
import { challengesApi } from "./api";
import type { ChallengesListParams, ParticipantsListParams } from "./api";

export const challengesQueryKeys = {
  all: ["challenges"] as const,
  list: () => [...challengesQueryKeys.all, "list"] as const,
};

export const useChallengesQuery = (params: ChallengesListParams = {}) =>
  useQuery<PaginatedResponse<PlatformChallenge>>({
    queryKey: [...challengesQueryKeys.list(), params],
    queryFn: () => challengesApi.getChallenges(params),
    placeholderData: keepPreviousData,
  });

export const useChallengeParticipantsQuery = (
  challengeId: string | undefined,
  params: ParticipantsListParams = {},
) =>
  useQuery<PaginatedResponse<ChallengeParticipant>>({
    queryKey: [...challengesQueryKeys.all, "participants", challengeId, params],
    queryFn: () => challengesApi.getParticipants(challengeId!, params),
    enabled: Boolean(challengeId),
    placeholderData: keepPreviousData,
  });
