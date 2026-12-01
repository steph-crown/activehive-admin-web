import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type {
  LeaderboardPayload,
  LeaderboardRankings,
  PlatformLeaderboard,
} from "../types";

const basePath = "/api/admin/leaderboards";

export type LeaderboardsListParams = {
  page?: number;
  limit?: number;
  scope?: string;
  metric?: string;
  period?: string;
  status?: string;
  search?: string;
};

export const leaderboardsApi = {
  getLeaderboards: (
    params: LeaderboardsListParams = {},
  ): Promise<PaginatedResponse<PlatformLeaderboard>> =>
    apiClient.get(basePath, { params }),
  getRankings: (
    id: string,
    params: { page?: number; limit?: number },
  ): Promise<LeaderboardRankings> =>
    apiClient.get(`${basePath}/${id}/rankings`, { params }),
  createLeaderboard: (payload: LeaderboardPayload): Promise<PlatformLeaderboard> =>
    apiClient.post(basePath, payload),
  updateLeaderboard: (
    id: string,
    payload: Partial<LeaderboardPayload>,
  ): Promise<PlatformLeaderboard> => apiClient.patch(`${basePath}/${id}`, payload),
  /** Active leaderboards are archived by the API; others are deleted. */
  deleteLeaderboard: (id: string): Promise<{ message: string }> =>
    apiClient.delete(`${basePath}/${id}`),
};
