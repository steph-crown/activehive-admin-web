import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { PaginatedResponse } from "@/lib/types";
import type { LeaderboardRankings, PlatformLeaderboard } from "../types";
import { leaderboardsApi, type LeaderboardsListParams } from "./api";

export const leaderboardsQueryKeys = {
  all: ["leaderboards"] as const,
  list: (params: LeaderboardsListParams) =>
    [...leaderboardsQueryKeys.all, "list", params] as const,
  rankings: (id: string, page: number) =>
    [...leaderboardsQueryKeys.all, "rankings", id, page] as const,
};

export const useLeaderboardsQuery = (params: LeaderboardsListParams) =>
  useQuery<PaginatedResponse<PlatformLeaderboard>>({
    queryKey: leaderboardsQueryKeys.list(params),
    queryFn: () => leaderboardsApi.getLeaderboards(params),
    placeholderData: keepPreviousData,
  });

export const useLeaderboardRankingsQuery = (id: string | null, page: number) =>
  useQuery<LeaderboardRankings>({
    queryKey: leaderboardsQueryKeys.rankings(id ?? "", page),
    queryFn: () => leaderboardsApi.getRankings(id!, { page, limit: 20 }),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
