import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import {
  normalizeChallengeApi,
  toApiCreateBody,
  toApiUpdateBody,
  toPlatformChallenge,
} from "../lib/challenge-api-mapper";
import type {
  ChallengeApi,
  ChallengeParticipant,
  ParticipantStatus,
  ChallengeStatus,
  CreateChallengePayload,
  PlatformChallenge,
  UpdateChallengePayload,
} from "../types";

const basePath = "/api/admin/challenges";

export type ChallengesListParams = {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
};

export type ParticipantsListParams = {
  page?: number;
  limit?: number;
  status?: string;
};

export const challengesApi = {
  getParticipants: async (
    challengeId: string,
    params: ParticipantsListParams = {},
  ): Promise<PaginatedResponse<ChallengeParticipant>> =>
    apiClient.get<PaginatedResponse<ChallengeParticipant>>(
      `${basePath}/${challengeId}/participants`,
      { params },
    ),
  updateParticipantStatus: async (
    challengeId: string,
    participantId: string,
    status: ParticipantStatus,
    reason?: string,
  ): Promise<ChallengeParticipant> =>
    apiClient.patch<ChallengeParticipant>(
      `${basePath}/${challengeId}/participants/${participantId}/status`,
      reason ? { status, reason } : { status },
    ),
  getChallenges: async (
    params: ChallengesListParams = {},
  ): Promise<PaginatedResponse<PlatformChallenge>> => {
    const response = await apiClient.get<PaginatedResponse<ChallengeApi>>(
      basePath,
      { params },
    );

    return {
      data: (response.data ?? []).map((item) =>
        toPlatformChallenge(normalizeChallengeApi(item)),
      ),
      pagination: response.pagination,
    };
  },
  createChallenge: async (
    payload: CreateChallengePayload,
  ): Promise<PlatformChallenge> => {
    const body = toApiCreateBody(payload);
    const created = await apiClient.post<ChallengeApi>(basePath, body);
    return toPlatformChallenge(normalizeChallengeApi(created));
  },
  updateChallenge: async (
    payload: UpdateChallengePayload,
  ): Promise<PlatformChallenge> => {
    const body = toApiUpdateBody(payload);
    const updated = await apiClient.patch<ChallengeApi>(
      `${basePath}/${payload.id}`,
      body,
    );
    return toPlatformChallenge(normalizeChallengeApi(updated));
  },
  updateChallengeStatus: async (
    id: string,
    status: ChallengeStatus,
  ): Promise<PlatformChallenge> => {
    const updated = await apiClient.patch<ChallengeApi>(`${basePath}/${id}`, {
      status,
    });
    return toPlatformChallenge(normalizeChallengeApi(updated));
  },
  /** The API archives a live challenge or one with participants instead of deleting it. */
  deleteChallenge: async (id: string): Promise<{ message: string }> =>
    apiClient.delete<{ message: string }>(`${basePath}/${id}`),
};
