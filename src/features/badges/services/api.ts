import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type { BadgePayload, PlatformBadge } from "../types";

const basePath = "/api/admin/badges";

export type BadgesListParams = {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  search?: string;
};

export const badgesApi = {
  getBadges: (params: BadgesListParams = {}): Promise<PaginatedResponse<PlatformBadge>> =>
    apiClient.get(basePath, { params }),
  createBadge: (payload: BadgePayload): Promise<PlatformBadge> =>
    apiClient.post(basePath, payload),
  updateBadge: (id: string, payload: Partial<BadgePayload>): Promise<PlatformBadge> =>
    apiClient.patch(`${basePath}/${id}`, payload),
  /** Active badges are archived by the API; others are deleted. */
  deleteBadge: (id: string): Promise<{ message: string }> =>
    apiClient.delete(`${basePath}/${id}`),
};
