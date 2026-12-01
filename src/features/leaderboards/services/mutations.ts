import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { LeaderboardPayload } from "../types";
import { leaderboardsApi } from "./api";
import { leaderboardsQueryKeys } from "./queries";

const useInvalidateLeaderboards = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: leaderboardsQueryKeys.all });
};

export const useCreateLeaderboardMutation = () => {
  const invalidate = useInvalidateLeaderboards();
  return useMutation({
    mutationFn: (payload: LeaderboardPayload) => leaderboardsApi.createLeaderboard(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateLeaderboardMutation = () => {
  const invalidate = useInvalidateLeaderboards();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<LeaderboardPayload> }) =>
      leaderboardsApi.updateLeaderboard(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteLeaderboardMutation = () => {
  const invalidate = useInvalidateLeaderboards();
  return useMutation({
    mutationFn: (id: string) => leaderboardsApi.deleteLeaderboard(id),
    onSuccess: invalidate,
  });
};
