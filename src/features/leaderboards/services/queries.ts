import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { PaginatedResponse } from "@/lib/types";
import type { PlatformLeaderboard } from "../types";
import { leaderboardsApi, type LeaderboardsListParams } from "./api";

export const leaderboardsQueryKeys = {
  all: ["leaderboards"] as const,
  list: (params: LeaderboardsListParams) =>
    [...leaderboardsQueryKeys.all, "list", params] as const,
};

export const useLeaderboardsQuery = (params: LeaderboardsListParams) =>
  useQuery<PaginatedResponse<PlatformLeaderboard>>({
    queryKey: leaderboardsQueryKeys.list(params),
    queryFn: () => leaderboardsApi.getLeaderboards(params),
    placeholderData: keepPreviousData,
  });
